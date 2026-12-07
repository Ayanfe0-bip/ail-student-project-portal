
const {
  requireAuth
} = require("../../../lib/auth");

const {
  listJSON
} = require("../../../lib/storage");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  const admin = requireAuth(req, res, ["admin"]);

  if (!admin) return;

  try {
    const [
      students,
      submissions,
      conversations,
      announcements
    ] = await Promise.all([
      listJSON("students/"),
      listJSON("submissions/"),
      listJSON("conversations/"),
      listJSON("announcements/")
    ]);

    return res.status(200).json({
      success: true,
      storage: "connected",
      records: {
        students: students.length,
        submissions: submissions.length,
        conversations: conversations.length,
        announcements: announcements.length
      },
      checkedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error("Health check failed:", error);

    return res.status(503).json({
      success: false,
      storage: "unavailable",
      error: "The storage service could not be reached."
    });
  }
};
