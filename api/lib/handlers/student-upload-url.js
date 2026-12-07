
const { handleUpload } = require("@vercel/blob/client");

const {
  getSession
} = require("../../../lib/auth");

function getStudentFolder(session) {
  const identifier = String(
    session.id ||
    session.studentId ||
    session.student_id ||
    session.email ||
    ""
  ).trim();

  if (!identifier) {
    throw new Error("Student identification is missing.");
  }

  const safeIdentifier = identifier.replace(
    /[^a-zA-Z0-9_-]/g,
    "_"
  );

  return `projects/${safeIdentifier}/`;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  try {
    const body = typeof req.body === "string"
      ? JSON.parse(req.body)
      : req.body || {};

    const isUploadCompleted =
      body.type === "blob.upload-completed";

    let session = null;
    let studentFolder = "";

    if (!isUploadCompleted) {
      session = getSession(req);

      if (!session || session.role !== "student") {
        return res.status(401).json({
          error: "Approved student authentication required."
        });
      }

      studentFolder = getStudentFolder(session);
    }

    const result = await handleUpload({
      body,
      request: req,

      onBeforeGenerateToken: async (pathname) => {
        if (!session || session.role !== "student") {
          throw new Error("Student authentication required.");
        }

        if (
          typeof pathname !== "string" ||
          !pathname.startsWith(studentFolder)
        ) {
          throw new Error("Invalid student upload folder.");
        }

        const filename = pathname.slice(studentFolder.length);

        if (
          !filename ||
          filename.includes("/") ||
          filename.includes("\\") ||
          filename.includes("..")
        ) {
          throw new Error("Invalid upload filename.");
        }

        return {
          access: "private",

          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "video/mp4",
            "video/webm",
            "video/quicktime"
          ],

          addRandomSuffix: true,

          tokenPayload: JSON.stringify({
            studentId: String(
              session.id ||
              session.studentId ||
              session.student_id ||
              ""
            ),
            studentEmail: String(session.email || "")
          })
        };
      },

      onUploadCompleted: async ({ blob, tokenPayload }) => {
        console.log("Student project upload completed:", {
          pathname: blob.pathname,
          contentType: blob.contentType,
          student: tokenPayload
            ? "Associated with student"
            : "Unknown"
        });
      }
    });

    return res.status(200).json(result);

  } catch (error) {
    console.error("Student upload error:", error);

    return res.status(400).json({
      error: error.message || "Unable to process file upload."
    });
  }
};
