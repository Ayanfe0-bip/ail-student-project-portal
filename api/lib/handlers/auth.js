
const crypto = require("crypto");

const {
  setSessionCookie,
  verifyPassword
} = require("../../../lib/auth");

const {
  listJSON,
  readJSON
} = require("../../../lib/storage");

function send(res, status, data) {
  return res.status(status).json(data);
}

function safeCompare(first, second) {
  const a = Buffer.from(String(first || ""));
  const b = Buffer.from(String(second || ""));

  if (a.length !== b.length) {
    return false;
  }

  return crypto.timingSafeEqual(a, b);
}

function getStudentEmail(student) {
  return String(
    student.email ||
    student.emailAddress ||
    student.email_address ||
    ""
  ).trim().toLowerCase();
}

function getStudentPasswordHash(student) {
  return (
    student.passwordHash ||
    student.password_hash ||
    student.hashedPassword ||
    student.hashed_password ||
    student.password
  );
}

function isApproved(student) {
  const status = String(
    student.status ||
    student.approvalStatus ||
    student.approval_status ||
    ""
  ).trim().toLowerCase();

  return (
    student.approved === true ||
    student.isApproved === true ||
    student.is_approved === true ||
    status === "approved" ||
    status === "active"
  );
}

async function findStudent(email) {
  const files = await listJSON("students/");

  for (const file of files) {
    if (!file.pathname || !file.pathname.endsWith(".json")) {
      continue;
    }

    const student = await readJSON(file.pathname, null);

    if (!student || typeof student !== "object") {
      continue;
    }

    if (getStudentEmail(student) === email) {
      return student;
    }
  }

  return null;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return send(res, 405, {
      error: "Method not allowed."
    });
  }

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : req.body || {};

    const email = String(body.email || "")
      .trim()
      .toLowerCase();

    const password = String(body.password || "");

    if (!email || !password) {
      return send(res, 400, {
        error: "Enter your email address and password."
      });
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      password.length > 200
    ) {
      return send(res, 400, {
        error: "Invalid login details."
      });
    }

    const adminEmail = String(
      process.env.AIL_ADMIN_EMAIL || ""
    ).trim().toLowerCase();

    const adminPassword = String(
      process.env.AIL_ADMIN_PASSWORD || ""
    );

    if (!adminEmail || !adminPassword) {
      console.error("Administrator environment variables are missing.");

      return send(res, 500, {
        error: "Login is temporarily unavailable."
      });
    }

    if (
      safeCompare(email, adminEmail) &&
      safeCompare(password, adminPassword)
    ) {
      setSessionCookie(res, "admin", {
        email: adminEmail,
        name: "Administrator",
        id: "admin"
      });

      return send(res, 200, {
        success: true,
        user: {
          id: "admin",
          name: "Administrator",
          email: adminEmail,
          role: "admin"
        }
      });
    }

    const student = await findStudent(email);

    if (!student) {
      return send(res, 401, {
        error: "Incorrect email address or password."
      });
    }

    const storedPassword = getStudentPasswordHash(student);

    let passwordMatches = false;

    if (
      typeof storedPassword === "string" &&
      storedPassword.startsWith("scrypt:")
    ) {
      passwordMatches = await verifyPassword(
        password,
        storedPassword
      );
    }

    if (!passwordMatches) {
      return send(res, 401, {
        error: "Incorrect email address or password."
      });
    }

    if (!isApproved(student)) {
      return send(res, 403, {
        error: "Your account is awaiting administrator approval."
      });
    }

    const studentId = String(
      student.id ||
      student.studentId ||
      student.student_id ||
      email
    );

    const studentName = String(
      student.name ||
      student.fullName ||
      student.full_name ||
      "Student"
    );

    setSessionCookie(res, "student", {
      id: studentId,
      name: studentName,
      email
    });

    return send(res, 200, {
      success: true,
      user: {
        id: studentId,
        name: studentName,
        email,
        role: "student"
      }
    });

  } catch (error) {
    console.error("Authentication error:", error);

    return send(res, 500, {
      error: "Unable to complete login. Please try again."
    });
  }
};
        
