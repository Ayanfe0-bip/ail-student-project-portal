
const crypto = require("crypto");

const {
  requireAuth
} = require("../../../lib/auth");

const {
  listJSON,
  readJSON,
  writeJSON
} = require("../../../lib/storage");

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function getStudentIdentifiers(student) {
  return [
    student.id,
    student.studentId,
    student.student_id,
    student.email
  ].map(normalize).filter(Boolean);
}

function belongsToStudent(message, identifiers) {
  const senderValues = [
    message.senderId,
    message.sender_id,
    message.studentId,
    message.student_id,
    message.senderEmail,
    message.sender_email,
    message.studentEmail,
    message.student_email
  ];

  const recipientValues = [
    message.recipientId,
    message.recipient_id,
    message.recipientEmail,
    message.recipient_email
  ];

  const senderMatches = senderValues.some(value => {
    const normalized = normalize(value);
    return normalized && identifiers.includes(normalized);
  });

  const recipientMatches = recipientValues.some(value => {
    const normalized = normalize(value);
    return normalized && identifiers.includes(normalized);
  });

  const senderRole = normalize(message.senderRole);

  return (
    (senderMatches && (!senderRole || senderRole === "student")) ||
    (recipientMatches && senderRole === "admin")
  );
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const student = requireAuth(req, res, ["student"]);

  if (!student) return;

  try {
    const identifiers = getStudentIdentifiers(student);

    if (!identifiers.length) {
      return res.status(400).json({
        error: "Student account information is incomplete."
      });
    }

    if (req.method === "GET") {
      const files = await listJSON("conversations/");
      const messages = [];

      for (const file of files) {
        if (
          !file.pathname ||
          !file.pathname.endsWith(".json") ||
          !file.pathname.startsWith("conversations/messages/")
        ) {
          continue;
        }

        const record = await readJSON(file.pathname, null);

        if (
          record &&
          typeof record === "object" &&
          belongsToStudent(record, identifiers)
        ) {
          messages.push(record);
        }
      }

      messages.sort((a, b) => {
        return new Date(a.createdAt || 0) -
          new Date(b.createdAt || 0);
      });

      return res.status(200).json({
        success: true,
        total: messages.length,
        messages
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body || {};

      const message = String(body.message || "").trim();

      if (!message) {
        return res.status(400).json({
          error: "Message cannot be empty."
        });
      }

      if (message.length > 5000) {
        return res.status(400).json({
          error: "Message must not exceed 5000 characters."
        });
      }

      const id = crypto.randomUUID();
      const now = new Date().toISOString();

      const record = {
        id,
        senderId: String(
          student.id ||
          student.studentId ||
          student.student_id ||
          ""
        ),
        senderEmail: String(student.email || ""),
        senderName: String(student.name || "Student"),
        senderRole: "student",
        recipientRole: "admin",
        message,
        read: false,
        createdAt: now
      };

      await writeJSON(
        `conversations/messages/${id}.json`,
        record
      );

      return res.status(201).json({
        success: true,
        message: "Your message has been sent.",
        record
      });
    }

    res.setHeader("Allow", "GET, POST");

    return res.status(405).json({
      error: "Method not allowed."
    });

  } catch (error) {
    console.error("Student messaging error:", error);

    return res.status(500).json({
      error: "Unable to process your message."
    });
  }
};
