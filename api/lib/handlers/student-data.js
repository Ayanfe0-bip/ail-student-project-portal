
const {
  requireAuth
} = require("../../../lib/auth");

const {
  listJSON,
  readJSON
} = require("../../../lib/storage");

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function getStudentEmail(student) {
  return normalizeEmail(
    student.email ||
    student.emailAddress ||
    student.email_address
  );
}

function getStudentId(student) {
  return String(
    student.id ||
    student.studentId ||
    student.student_id ||
    ""
  );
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
    const files = await listJSON("students/");
    let studentRecord = null;

    for (const file of files) {
      if (!file.pathname || !file.pathname.endsWith(".json")) {
        continue;
      }

      const record = await readJSON(file.pathname, null);

      if (!record || typeof record !== "object") {
        continue;
      }

      const sameId =
        getStudentId(record) &&
        getStudentId(record) === String(session.id);

      const sameEmail =
        getStudentEmail(record) &&
        getStudentEmail(record) === normalizeEmail(session.email);

      if (sameId || sameEmail) {
        studentRecord = record;
        break;
      }
    }

    if (!studentRecord) {
      return res.status(404).json({
        error: "Student record not found."
      });
    }

    const {
      password,
      passwordHash,
      password_hash,
      hashedPassword,
      hashed_password,
      ...safeStudent
    } = studentRecord;

    return res.status(200).json({
      success: true,
      student: safeStudent
    });

  } catch (error) {
    console.error("Student data error:", error);

    return res.status(500).json({
      error: "Unable to load your student information."
    });
  }
};
