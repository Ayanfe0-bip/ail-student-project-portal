
window.AILUpload = async function (
  file,
  student,
  onProgress
) {
  if (!file) {
    throw new Error("Please select a file.");
  }

  if (!student) {
    throw new Error("Student information is missing.");
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "video/mp4",
    "video/webm",
    "video/quicktime"
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("This file type is not supported.");
  }

  const isVideo = file.type.startsWith("video/");

  const maximumSize = isVideo
    ? 100 * 1024 * 1024
    : 15 * 1024 * 1024;

  if (file.size > maximumSize) {
    throw new Error(
      isVideo
        ? "Video must not exceed 100MB."
        : "Image must not exceed 15MB."
    );
  }

  const identifier = String(
    student.id ||
    student.studentId ||
    student.student_id ||
    student.email ||
    ""
  ).trim();

  if (!identifier) {
    throw new Error("Student identification is missing.");
  }

  const safeIdentifier = identifier.replace(
    /[^a-zA-Z0-9_-]/g,
    "_"
  );

  const safeFilename = file.name
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(-120);

  const pathname =
    `projects/${safeIdentifier}/${Date.now()}-${safeFilename}`;

  try {
    const { upload } = await import(
      "https://esm.sh/@vercel/blob@2.0.0/client"
    );

    const result = await upload(pathname, file, {
      access: "private",
      handleUploadUrl: "/api/student-upload-url",
      contentType: file.type,

      onUploadProgress(progress) {
        if (typeof onProgress === "function") {
          onProgress({
            loaded: progress.loaded,
            total: progress.total,
            percentage: progress.percentage
          });
        }
      }
    });

    return {
      url: result.url,
      pathname: result.pathname,
      contentType: result.contentType,
      isVideo
    };
  } catch (error) {
    console.error("Project file upload failed:", error);
    throw new Error(
      error.message || "Unable to upload your project file."
    );
  }
};
