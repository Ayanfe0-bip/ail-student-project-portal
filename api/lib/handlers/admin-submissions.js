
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

  const admin = requireAuth(req, res, ["admin"]);

  if (!admin) return;

  try {
    const files = await listJSON("submissions/");
    const submissions = [];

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

      if (Array.isArray(record.submissions)) {
        for (const item of record.submissions) {
          if (item && typeof item === "object") {
            submissions.push({
              ...item,
              storagePath: file.pathname
            });
          }
        }
      } else {
        submissions.push({
          ...record,
          storagePath: file.pathname
        });
      }
    }

    submissions.sort((a, b) => {
      const dateA = new Date(
        a.createdAt || a.submittedAt || 0
      ).getTime();

      const dateB = new Date(
        b.createdAt || b.submittedAt || 0
      ).getTime();

      return dateB - dateA;
    });

    return res.status(200).json({
      success: true,
      total: submissions.length,
      submissions
    });

  } catch (error) {
    console.error("Admin submissions error:", error);

    return res.status(500).json({
      error: "Unable to load project submissions."
    });
  }
};
