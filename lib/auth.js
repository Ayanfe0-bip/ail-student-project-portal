
const crypto = require("crypto");

const SESSION_COOKIE = "ail_student_session";
const ADMIN_COOKIE = "ail_student_admin";

function getSecret() {
  const secret = process.env.AIL_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("AIL_SESSION_SECRET is missing or too short.");
  }

  return secret;
}

function sign(value) {
  return crypto
    .createHmac("sha256", getSecret())
    .update(value)
    .digest("hex");
}

function createSession(payload) {
  const encoded = Buffer
    .from(JSON.stringify({
      ...payload,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7
    }))
    .toString("base64url");

  return `${encoded}.${sign(encoded)}`;
}

function verifySession(token) {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;

  const expected = sign(encoded);

  const suppliedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (
    suppliedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(suppliedBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    );

    if (!payload.exp || payload.exp < Date.now()) return null;

    return payload;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const cookies = {};

  for (const item of header.split(";")) {
    const index = item.indexOf("=");

    if (index === -1) continue;

    const key = item.slice(0, index).trim();
    const value = item.slice(index + 1).trim();

    cookies[key] = decodeURIComponent(value);
  }

  return cookies;
}

function cookieOptions() {
  return [
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
    "Max-Age=604800"
  ].join("; ");
}

function setSessionCookie(res, role, payload) {
  const cookieName = role === "admin"
    ? ADMIN_COOKIE
    : SESSION_COOKIE;

  const token = createSession({
    ...payload,
    role
  });

  res.setHeader(
    "Set-Cookie",
    `${cookieName}=${encodeURIComponent(token)}; ${cookieOptions()}`
  );
}

function clearSessionCookies(res) {
  res.setHeader("Set-Cookie", [
    `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    `${ADMIN_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    "ail_student_admin=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
  ]);
}

function getSession(req) {
  const cookies = parseCookies(req);

  const admin = verifySession(
    cookies[ADMIN_COOKIE] || cookies.ail_student_admin
  );

  if (admin && admin.role === "admin") {
    return admin;
  }

  const student = verifySession(
    cookies[SESSION_COOKIE]
  );

  if (student && student.role === "student") {
    return student;
  }

  return null;
}

function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");

    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) return reject(error);

      resolve(
        `scrypt:${salt}:${derivedKey.toString("hex")}`
      );
    });
  });
}

function verifyPassword(password, stored) {
  return new Promise((resolve, reject) => {
    if (!stored || typeof stored !== "string") {
      return resolve(false);
    }

    const parts = stored.split(":");

    if (parts.length !== 3 || parts[0] !== "scrypt") {
      return resolve(false);
    }

    const [, salt, hash] = parts;

    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) return reject(error);

      const expected = Buffer.from(hash, "hex");
      const supplied = derivedKey;

      if (expected.length !== supplied.length) {
        return resolve(false);
      }

      resolve(crypto.timingSafeEqual(expected, supplied));
    });
  });
}

function requireAuth(req, res, allowedRoles = ["student", "admin"]) {
  const session = getSession(req);

  if (!session || !allowedRoles.includes(session.role)) {
    res.status(401).json({
      error: "Authentication required."
    });

    return null;
  }

  return session;
}

module.exports = {
  SESSION_COOKIE,
  ADMIN_COOKIE,
  createSession,
  verifySession,
  parseCookies,
  setSessionCookie,
  clearSessionCookies,
  getSession,
  hashPassword,
  verifyPassword,
  requireAuth
};
      
