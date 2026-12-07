
const { list, put, get } = require("@vercel/blob");

const PRIVATE_OPTIONS = {
  access: "private"
};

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

    const file = result.blobs.find(blob => blob.pathname === pathname);

    if (!file) return fallback;

    const response = await get(file.url, {
      access: "private"
    });

    if (!response || response.statusCode !== 200) {
      return fallback;
    }

    return await response.json();
  } catch (error) {
    console.error("Blob read failed:", error.message);
    return fallback;
  }
}

async function writeJSON(path, data) {
  const pathname = safePath(path);

  const result = await put(
    pathname,
    JSON.stringify(data),
    {
      ...PRIVATE_OPTIONS,
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true
    }
  );

  return result;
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
