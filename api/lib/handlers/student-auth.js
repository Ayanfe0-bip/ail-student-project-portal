const crypto = require("crypto");

const {
  hashPassword
} = require("../../../lib/auth");

const {
  listJSON,
  readJSON,
  writeJSON
} = require("../../../lib/storage");

function send(res, status, data) {
  return res.status(status).json(data);
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function getEmail(student) {
  return normalizeEmail(
    student.email ||
    student.emailAddress ||
    student.email_address
  );
}

async function emailAlreadyRegistered(email) {
  const files = await listJSON("students/");

  for (const file of files) {
    if (!file.pathname || !file.pathname.endsWith(".json")) {
      continue;
    }

    const student = await readJSON(file.pathname, null);

    if (student && getEmail(student) === email) {
      return true;
    }
  }

  return false;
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

    const name = String(body.name || "").trim();
    const email = normalizeEmail(body.email);
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (!name || !email || !phone || !password) {
      return send(res, 400, {
        error: "Please complete all registration fields."
      });
    }

    if (name.length < 2 || name.length > 100) {
      return send(res, 400, {
        error: "Enter a valid full name."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return send(res, 400, {
        error: "Enter a valid email address."
      });
    }

    if (email.length > 254) {
      return send(res, 400, {
        error: "Email address is too long."
      });
    }

    if (phone.length < 7 || phone.length > 25) {
      return send(res, 400, {
        error: "Enter a valid phone number."
      });
    }

    if (password.length < 8 || password.length > 200) {
      return send(res, 400, {
        error: "Password must contain between 8 and 200 characters."
      });
    }

    const duplicate = await emailAlreadyRegistered(email);

    if (duplicate) {
      return send(res, 409, {
        error: "An account with this email address already exists."
      });
    }

    const id = crypto.randomUUID();
    const passwordHash = await hashPassword(password);

    const student = {
      id,
      studentId: id,
      name,
      email,
      phone,
      passwordHash,
      status: "pending",
      approved: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await writeJSON(`students/${id}.json`, student);

    return send(res, 201, {
      success: true,
      message: "Registration received. Your account is awaiting administrator approval."
    });

  } catch (error) {
    console.error("Student registration error:", error);

    return send(res, 500, {
      error: "Unable to complete registration. Please try again."
    });
  }
};
