
const crypto = require("crypto");

const {
  requireAuth
} = require("../../../lib/auth");

const {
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

  const student = requireAuth(req, res, ["student"]);

  if (!student) return;

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : req.body || {};

    const title = String(body.title || "").trim();
    const description = String(body.description || "").trim();
    const category = String(body.category || "").trim();
    const projectType = String(body.projectType || "individual")
      .trim()
      .toLowerCase();

    const allowedCategories = [
      "AI Video Generation",
      "Web Development"
    ];

    if (!title || !description || !category) {
      return res.status(400).json({
        error: "Project title, description and category are required."
      });
    }

    if (
      title.length > 150 ||
      description.length > 5000
    ) {
      return res.status(400).json({
        error: "Project details exceed the allowed length."
      });
    }

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        error: "Invalid project category."
      });
    }

    if (!["individual", "team"].includes(projectType)) {
      return res.status(400).json({
        error: "Project type must be individual or team."
      });
    }

    const teamName = String(body.teamName || "").trim();

    const teamMembers = Array.isArray(body.teamMembers)
      ? body.teamMembers
          .map(member => String(member).trim())
          .filter(Boolean)
          .slice(0, 20)
      : [];

    if (
      projectType === "team" &&
      !teamName
    ) {
      return res.status(400).json({
        error: "Team projects require a team name."
      });
    }

    if (
      projectType === "team" &&
      teamMembers.length === 0
    ) {
      return res.status(400).json({
        error: "Add at least one team member."
      });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const previewUrl = String(body.previewUrl || "").trim();
    const videoUrl = String(body.videoUrl || "").trim();
    const projectUrl = String(body.projectUrl || "").trim();

    const submission = {
      id,
      submissionId: id,
      studentId: String(
        student.id ||
        student.studentId ||
        student.student_id ||
        ""
      ),
      studentEmail: String(student.email || ""),
      studentName: String(student.name || "Student"),
      title,
      description,
      category,
      projectType,
      teamName: projectType === "team" ? teamName : "",
      teamMembers: projectType === "team" ? teamMembers : [],
      previewUrl,
      videoUrl,
      projectUrl,
      status: "pending",
      score: null,
      grade: null,
      feedback: "",
      createdAt: now,
      updatedAt: now
    };

    await writeJSON(
      `submissions/${id}.json`,
      submission
    );

    return res.status(201).json({
      success: true,
      message: "Project submitted successfully.",
      submission
    });

  } catch (error) {
    console.error("Project submission error:", error);

    return res.status(500).json({
      error: "Unable to submit your project."
    });
  }
};
