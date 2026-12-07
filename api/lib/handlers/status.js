
const {
  getSession
} = require("../../../lib/auth");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  try {
    const session = getSession(req);

    if (!session) {
      return res.status(200).json({
        authenticated: false,
        user: null
      });
    }

    if (
      session.role !== "admin" &&
      session.role !== "student"
    ) {
      return res.status(200).json({
        authenticated: false,
        user: null
      });
    }

    return res.status(200).json({
      authenticated: true,
      user: {
        id: String(session.id || ""),
        name: String(session.name || ""),
        email: String(session.email || ""),
        role: session.role
      }
    });

  } catch (error) {
    console.error("Session status error:", error);

    return res.status(500).json({
      error: "Unable to check your session."
    });
  }
};
