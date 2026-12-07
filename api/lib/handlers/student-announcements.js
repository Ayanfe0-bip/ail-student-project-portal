
const {
  requireAuth
} = require("../../../lib/auth");

const {
  listJSON,
  readJSON
} = require("../../../lib/storage");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  const student = requireAuth(req, res, ["student"]);

  if (!student) return;

  try {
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

  } catch (error) {
    console.error("Student announcements error:", error);

    return res.status(500).json({
      error: "Unable to load announcements."
    });
  }
};
