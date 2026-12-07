
const {
  requireAuth
} = require("../../../lib/auth");

const {
  listJSON,
  readJSON,
  writeJSON
} = require("../../../lib/storage");

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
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

    const studentId = String(body.studentId || "").trim();
    const action = String(body.action || "").trim().toLowerCase();

    if (!studentId || !["approve", "reject"].includes(action)) {
      return res.status(400).json({
        error: "Provide a valid student ID and action."
      });
    }

    const files = await listJSON("students/");
    let student = null;
    let studentPath = "";

    for (const file of files) {
      if (!file.pathname || !file.pathname.endsWith(".json")) {
        continue;
      }

      const record = await readJSON(file.pathname, null);

      if (!record || typeof record !== "object") {
        continue;
      }

      const sameId = getStudentId(record) === studentId;

      const sameEmail =
        normalizeEmail(record.email) === normalizeEmail(studentId);

      if (sameId || sameEmail) {
        student = record;
        studentPath = file.pathname;
        break;
      }
    }

    if (!student || !studentPath) {
      return res.status(404).json({
        error: "Student record not found."
      });
    }

    const now = new Date().toISOString();

    const updatedStudent = {
      ...student,
      status: action === "approve" ? "approved" : "rejected",
      approved: action === "approve",
      updatedAt: now,
      reviewedAt: now,
      reviewedBy: String(admin.email || "Administrator")
    };

    await writeJSON(studentPath, updatedStudent);

    return res.status(200).json({
      success: true,
      message: action === "approve"
        ? "Student account approved successfully."
        : "Student account rejected successfully.",
      student: {
        id: getStudentId(updatedStudent),
        name: String(
          updatedStudent.name ||
          updatedStudent.fullName ||
          "Student"
        ),
        email: normalizeEmail(updatedStudent.email),
        status: updatedStudent.status
      }
    });

  } catch (error) {
    console.error("Student approval error:", error);

    return res.status(500).json({
      error: "Unable to update student approval."
    });
  }
};
