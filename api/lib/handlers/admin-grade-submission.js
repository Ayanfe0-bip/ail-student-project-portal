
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

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  const admin = requireAuth(req, res, ["admin"]);

  if (!admin) return;

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : req.body || {};

    const submissionId = String(
      body.submissionId || body.id || ""
    ).trim();

    const score = Number(body.score);

    const feedback = String(
      body.feedback || ""
    ).trim();

    if (!submissionId) {
      return res.status(400).json({
        error: "Submission ID is required."
      });
    }

    if (
      !Number.isInteger(score) ||
      score < 0 ||
      score > 100
    ) {
      return res.status(400).json({
        error: "Score must be a whole number between 0 and 100."
      });
    }

    if (feedback.length > 3000) {
      return res.status(400).json({
        error: "Feedback must not exceed 3000 characters."
      });
    }

    const files = await listJSON("submissions/");

    let matchedRecord = null;
    let matchedPath = "";
    let nestedIndex = -1;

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

      const directId = String(
        record.id ||
        record.submissionId ||
        record.submission_id ||
        ""
      ).trim();

      if (
        !Array.isArray(record.submissions) &&
        directId === submissionId
      ) {
        matchedRecord = record;
        matchedPath = file.pathname;
        break;
      }

      if (Array.isArray(record.submissions)) {
        const index = record.submissions.findIndex(item => {
          if (!item || typeof item !== "object") {
            return false;
          }

          return String(
            item.id ||
            item.submissionId ||
            item.submission_id ||
            ""
          ).trim() === submissionId;
        });

        if (index !== -1) {
          matchedRecord = record;
          matchedPath = file.pathname;
          nestedIndex = index;
          break;
        }
      }
    }

    if (!matchedRecord || !matchedPath) {
      return res.status(404).json({
        error: "Project submission not found."
      });
    }

    const now = new Date().toISOString();

    const updatedSubmission = {
      ...(nestedIndex === -1
        ? matchedRecord
        : matchedRecord.submissions[nestedIndex]),

      score,
      grade: score >= 70 ? "Pass" : "Fail",
      status: score >= 70 ? "approved" : "rejected",
      feedback,
      reviewedAt: now,
      reviewedBy: String(admin.email || "Administrator"),
      updatedAt: now
    };

    let updatedRecord;

    if (nestedIndex === -1) {
      updatedRecord = updatedSubmission;
    } else {
      const updatedItems = [
        ...matchedRecord.submissions
      ];

      updatedItems[nestedIndex] = updatedSubmission;

      updatedRecord = {
        ...matchedRecord,
        submissions: updatedItems,
        updatedAt: now
      };
    }

    await writeJSON(matchedPath, updatedRecord);

    return res.status(200).json({
      success: true,
      message: "Project graded successfully.",
      submission: {
        id: submissionId,
        score,
        grade: updatedSubmission.grade,
        status: updatedSubmission.status,
        feedback
      }
    });

  } catch (error) {
    console.error("Project grading error:", error);

    return res.status(500).json({
      error: "Unable to grade this project."
    });
  }
};
