
const crypto = require("crypto");

const {
  requireAuth
} = require("../../../lib/auth");

const {
  listJSON,
  readJSON,
  writeJSON
} = require("../../../lib/storage");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const user = requireAuth(req, res, ["student", "admin"]);

  if (!user) return;

  try {
    if (req.method === "GET") {
      const files = await listJSON("masterclass/messages/");
      const messages = [];

      for (const file of files) {
        if (
          !file.pathname ||
          !file.pathname.startsWith("masterclass/messages/") ||
          !file.pathname.endsWith(".json")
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
        messages
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body || {};

      const message = String(body.message || "").trim();

      if (!message) {
        return res.status(400).json({
          error: "Please enter a class message."
        });
      }

      if (message.length > 5000) {
        return res.status(400).json({
          error: "Class messages cannot exceed 5000 characters."
        });
      }

      const id = crypto.randomUUID();

      const record = {
        id,
        senderId: String(
          user.id ||
          user.studentId ||
          user.student_id ||
          user.email ||
          user.role
        ),
        senderName: String(
          user.name ||
          (user.role === "admin" ? "AiL Administrator" : "Student")
        ),
        senderEmail: String(user.email || ""),
        senderRole: user.role,
        message,
        type: "text",
        createdAt: new Date().toISOString()
      };

      await writeJSON(
        `masterclass/messages/${id}.json`,
        record
      );

      return res.status(201).json({
        success: true,
        message: "Your class message has been posted.",
        record
      });
    }

    res.setHeader("Allow", "GET, POST");

    return res.status(405).json({
      error: "Method not allowed."
    });

  } catch (error) {
    console.error("Masterclass error:", error);

    return res.status(500).json({
      error: "Unable to process the Masterclass request."
    });
  }
};
