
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

function getStatus(student) {
  const status = String(
    student.status ||
    student.approvalStatus ||
    student.approval_status ||
    ""
  ).trim().toLowerCase();

  if (
    student.approved === true ||
    student.isApproved === true ||
    student.is_approved === true ||
    status === "approved" ||
    status === "active"
  ) {
    return "approved";
  }

  if (
    status === "rejected" ||
    status === "declined"
  ) {
    return "rejected";
  }

  return "pending";
}

function safeStudent(student) {
  return {
    id: String(
      student.id ||
      student.studentId ||
      student.student_id ||
      ""
    ),
    name: String(
      student.name ||
      student.fullName ||
      student.full_name ||
      "Student"
    ),
    email: normalizeEmail(
      student.email ||
      student.emailAddress ||
      student.email_address
    ),
    phone: String(
      student.phone ||
      student.phoneNumber ||
      student.phone_number ||
      ""
    ),
    status: getStatus(student),
    createdAt: String(
      student.createdAt ||
      student.created_at ||
      student.dateCreated ||
      ""
    )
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

  const admin = requireAuth(req, res, ["admin"]);

  if (!admin) return;

  try {
    const files = await listJSON("students/");

    const records = await Promise.all(
      files
        .filter(file =>
          file.pathname &&
          file.pathname.endsWith(".json")
        )
        .map(file => readJSON(file.pathname, null))
    );

    const students = records
      .filter(record =>
        record &&
        typeof record === "object" &&
        !Array.isArray(record)
      )
      .map(safeStudent)
      .filter(student => student.id || student.email);

    students.sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );

    return res.status(200).json({
      success: true,
      total: students.length,
      pending: students.filter(
        student => student.status === "pending"
      ).length,
      approved: students.filter(
        student => student.status === "approved"
      ).length,
      rejected: students.filter(
        student => student.status === "rejected"
      ).length,
      students
    });

  } catch (error) {
    console.error("Admin student list error:", error);

    return res.status(500).json({
      error: "Unable to load student records."
    });
  }
};
