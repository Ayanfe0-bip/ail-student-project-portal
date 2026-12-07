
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

function getStudentIdentifiers(session) {
  return [
    session.id,
    session.studentId,
    session.student_id,
    session.email
  ]
    .map(normalize)
    .filter(Boolean);
}

function belongsToStudent(record, identifiers) {
  if (!record || typeof record !== "object") {
    return false;
  }

  const student = record.student &&
    typeof record.student === "object"
      ? record.student
      : {};

  const ownerValues = [
    record.studentId,
    record.student_id,
    record.userId,
    record.user_id,
    record.ownerId,
    record.owner_id,
    record.studentEmail,
    record.student_email,
    record.email,
    student.id,
    student.studentId,
    student.student_id,
    student.email
  ];

  return ownerValues.some(value => {
    const normalized = normalize(value);

    return normalized && identifiers.includes(normalized);
  });
}

function safeSubmission(record, pathname) {
  const {
    password,
    passwordHash,
    password_hash,
    hashedPassword,
    hashed_password,
    ...safeRecord
  } = record;

  return {
    ...safeRecord,
    storagePath: pathname
  };
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  const session = requireAuth(req, res, ["student"]);

  if (!session) return;

  try {
    const identifiers = getStudentIdentifiers(session);

    if (!identifiers.length) {
      return res.status(400).json({
        error: "Student account information is incomplete."
      });
    }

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

      if (belongsToStudent(record, identifiers)) {
        submissions.push(
          safeSubmission(record, file.pathname)
        );

        continue;
      }

      if (Array.isArray(record.submissions)) {
        for (const submission of record.submissions) {
          if (belongsToStudent(submission, identifiers)) {
            submissions.push(
              safeSubmission(submission, file.pathname)
            );
          }
        }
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
    console.error("Student submissions error:", error);

    return res.status(500).json({
      error: "Unable to load your project submissions."
    });
  }
};
    
