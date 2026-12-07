
const {
  requireAuth
} = require("../../../lib/auth");

const {
  listJSON,
  readJSON
} = require("../../../lib/storage");

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function getIdentifiers(student) {
  return [
    student.id,
    student.studentId,
    student.student_id,
    student.email
  ].map(normalize).filter(Boolean);
}

function belongsToStudent(record, identifiers) {
  const values = [
    record.studentId,
    record.student_id,
    record.recipientId,
    record.recipient_id,
    record.studentEmail,
    record.student_email,
    record.recipientEmail,
    record.recipient_email
  ];

  return values.some(value => {
    const normalized = normalize(value);
    return normalized && identifiers.includes(normalized);
  });
}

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
    const identifiers = getIdentifiers(student);

    if (!identifiers.length) {
      return res.status(400).json({
        error: "Student account information is incomplete."
      });
    }

    const notifications = [];

    // Administrator replies.
    const messageFiles = await listJSON("conversations/messages/");

    for (const file of messageFiles) {
      if (!file.pathname || !file.pathname.endsWith(".json")) continue;

      const record = await readJSON(file.pathname, null);

      if (
        record &&
        record.senderRole === "admin" &&
        belongsToStudent(record, identifiers)
      ) {
        notifications.push({
          id: record.id,
          type: "message",
          title: "New administrator message",
          message: record.message,
          createdAt: record.createdAt,
          read: Boolean(record.read)
        });
      }
    }

    // Published announcements.
    const announcementFiles = await listJSON("announcements/");

    for (const file of announcementFiles) {
      if (!file.pathname || !file.pathname.endsWith(".json")) continue;

      const record = await readJSON(file.pathname, null);

      if (!record || typeof record !== "object") continue;

      const items = Array.isArray(record.announcements)
        ? record.announcements
        : [record];

      for (const item of items) {
        if (
          item &&
          typeof item === "object" &&
          (!item.audience || item.audience === "all")
        ) {
          notifications.push({
            id: item.id,
            type: "announcement",
            title: item.title || "New announcement",
            message: item.message || "",
            createdAt: item.createdAt,
            read: false
          });
        }
      }
    }

    // Project grading and approval updates.
    const submissionFiles = await listJSON("submissions/");

    for (const file of submissionFiles) {
      if (!file.pathname || !file.pathname.endsWith(".json")) continue;

      const record = await readJSON(file.pathname, null);

      if (!record || typeof record !== "object") continue;

      const items = Array.isArray(record.submissions)
        ? record.submissions
        : [record];

      for (const item of items) {
        if (
          !item ||
          typeof item !== "object" ||
          !belongsToStudent(item, identifiers)
        ) {
          continue;
        }

        if (
          item.score !== undefined ||
          item.grade ||
          item.reviewedAt
        ) {
          notifications.push({
            id: `grade-${item.id || item.submissionId || file.pathname}`,
            type: "project",
            title: "Project review update",
            message: `Your project has been reviewed. Score: ${item.score ?? "Not available"}/100. Result: ${item.grade || item.status || "Updated"}.`,
            createdAt: item.reviewedAt || item.updatedAt,
            read: false
          });
        }
      }
    }

    notifications.sort((a, b) => {
      return new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0);
    });

    return res.status(200).json({
      success: true,
      total: notifications.length,
      unread: notifications.filter(item => !item.read).length,
      notifications
    });

  } catch (error) {
    console.error("Student notifications error:", error);

    return res.status(500).json({
      error: "Unable to load notifications."
    });
  }
};
