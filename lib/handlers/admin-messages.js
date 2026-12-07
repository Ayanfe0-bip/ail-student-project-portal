
const crypto = require("crypto");

const {
  requireAuth
} = require("../auth");

const {
  listJSON,
  readJSON,
  writeJSON
} = require("../storage");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const admin = requireAuth(req, res, ["admin"]);

  if (!admin) return;

  try {
    if (req.method === "GET") {
      const files = await listJSON("conversations/");
      const messages = [];

      for (const file of files) {
        if (
          !file.pathname ||
          !file.pathname.endsWith(".json") ||
          !file.pathname.startsWith("conversations/messages/")
        ) {
          continue;
        }

        const record = await readJSON(file.pathname, null);

        if (record && typeof record === "object") {
          messages.push(record);
        }
      }

      messages.sort((a, b) => {
        return new Date(a.createdAt || 0) -
          new Date(b.createdAt || 0);
      });

      return res.status(200).json({
        success: true,
        total: messages.length,
        unread: messages.filter(
          item => item.senderRole === "student" && !item.read
        ).length,
        messages
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body || {};

      const action = String(body.action || "reply")
        .trim()
        .toLowerCase();

      if (action === "mark-read") {
        const messageId = String(body.messageId || "").trim();

        if (!messageId || !/^[a-f0-9-]{36}$/i.test(messageId)) {
          return res.status(400).json({
            error: "A valid message ID is required."
          });
        }

        const path = `conversations/messages/${messageId}.json`;
        const record = await readJSON(path, null);

        if (!record || typeof record !== "object") {
          return res.status(404).json({
            error: "Message not found."
          });
        }

        await writeJSON(path, {
          ...record,
          read: true,
          readAt: new Date().toISOString()
        });

        return res.status(200).json({
          success: true,
          message: "Message marked as read."
        });
      }

      if (action !== "reply") {
        return res.status(400).json({
          error: "Invalid messaging action."
        });
      }

      const studentId = String(body.studentId || "").trim();
      const studentEmail = String(body.studentEmail || "")
        .trim()
        .toLowerCase();
      const message = String(body.message || "").trim();

      if ((!studentId && !studentEmail) || !message) {
        return res.status(400).json({
          error: "Student information and reply message are required."
        });
      }

      if (message.length > 5000) {
        return res.status(400).json({
          error: "Message must not exceed 5000 characters."
        });
      }

      const id = crypto.randomUUID();
      const now = new Date().toISOString();

      const record = {
        id,
        senderId: String(admin.id || "admin"),
        senderEmail: String(admin.email || ""),
        senderName: "Administrator",
        senderRole: "admin",
        recipientRole: "student",
        recipientId: studentId,
        recipientEmail: studentEmail,
        message,
        read: false,
        createdAt: now
      };

      await writeJSON(
        `conversations/messages/${id}.json`,
        record
      );

      return res.status(201).json({
        success: true,
        message: "Reply sent successfully.",
        record
      });
    }

    res.setHeader("Allow", "GET, POST");

    return res.status(405).json({
      error: "Method not allowed."
    });
  } catch (error) {
    console.error("Admin messaging error:", error);

    return res.status(500).json({
      error: "Unable to process administrator message."
    });
  }
};
