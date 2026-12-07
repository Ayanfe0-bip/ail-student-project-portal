
const { list, put, get } = require("@vercel/blob");

function safePath(path) {
  const value = String(path || "").replace(/^\/+/, "");

  if (
    !value ||
    value.includes("..") ||
    value.includes("\\") ||
    value.includes("\0")
  ) {
    throw new Error("Invalid storage path");
  }

  return value;
}

async function readJSON(path, fallback = null) {
  const pathname = safePath(path);

  try {
    const result = await list({
      prefix: pathname,
      limit: 1000
    });

    const file = result.blobs.find(
      blob => blob.pathname === pathname
    );

    if (!file) return fallback;

    const resultData = await get(file.url, {
      access: "private"
    });

    if (!resultData || !resultData.stream) {
      return fallback;
    }

    const text = await new Response(resultData.stream).text();

    return JSON.parse(text);
  } catch (error) {
    console.error("Blob read failed:", error.message);
    return fallback;
  }
}

async function writeJSON(path, data) {
  const pathname = safePath(path);

  return await put(
    pathname,
    JSON.stringify(data),
    {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true
    }
  );
}

async function listJSON(prefix) {
  const pathname = safePath(prefix);

  const result = await list({
    prefix: pathname,
    limit: 1000
  });

  return result.blobs;
}

module.exports = {
  readJSON,
  writeJSON,
  listJSON
};
