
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

  const admin = requireAuth(req, res, ["admin"]);

  if (!admin) return;

  try {
    if (req.method === "GET") {
      const files = await listJSON("announcements/");
      const announcements = [];

      for (const file of files) {
        if (
          !file.pathname ||
          !file.pathname.endsWith(".json")
        ) {
          continue;
        }

        const record = await readJSON(file.pathname, null);

        if (!record || typeof record !== "object") {
          continue;
        }

        if (Array.isArray(record.announcements)) {
          announcements.push(...record.announcements);
        } else {
          announcements.push(record);
        }
      }

      announcements.sort((a, b) => {
        return new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0);
      });

      return res.status(200).json({
        success: true,
        total: announcements.length,
        announcements
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body || {};

      const title = String(body.title || "").trim();
      const message = String(body.message || "").trim();

      if (!title || !message) {
        return res.status(400).json({
          error: "Announcement title and message are required."
        });
      }

      if (title.length > 150 || message.length > 5000) {
        return res.status(400).json({
          error: "Title or message exceeds the allowed length."
        });
      }

      const id = crypto.randomUUID();
      const now = new Date().toISOString();

      const announcement = {
        id,
        title,
        message,
        audience: "all",
        author: String(admin.email || "Administrator"),
        createdAt: now,
        updatedAt: now
      };

      await writeJSON(
        `announcements/${id}.json`,
        announcement
      );

      return res.status(201).json({
        success: true,
        message: "Announcement published successfully.",
        announcement
      });
    }

    res.setHeader("Allow", "GET, POST");

    return res.status(405).json({
      error: "Method not allowed."
    });

  } catch (error) {
    console.error("Announcement error:", error);

    return res.status(500).json({
      error: "Unable to process announcement."
    });
  }
};
