const crypto = require("crypto");

const SESSION_COOKIE = "dc_session";
const STATE_COOKIE = "dc_oauth_state";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET eksik veya çok kısa. Vercel Environment Variables ayarını kontrol edin.");
  }
  return crypto.createHash("sha256").update(secret, "utf8").digest();
}

function cookieOptions(maxAge) {
  return [
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
    `Max-Age=${maxAge}`
  ].join("; ");
}

function appendSetCookie(res, value) {
  const existing = res.getHeader("Set-Cookie");
  if (!existing) res.setHeader("Set-Cookie", [value]);
  else res.setHeader("Set-Cookie", Array.isArray(existing) ? [...existing, value] : [existing, value]);
}

function setCookie(res, name, value, maxAge) {
  appendSetCookie(res, `${name}=${encodeURIComponent(value)}; ${cookieOptions(maxAge)}`);
}

function clearCookie(res, name) {
  appendSetCookie(res, `${name}=; ${cookieOptions(0)}`);
}

function parseCookies(req) {
  const raw = req.headers.cookie || "";
  return Object.fromEntries(raw.split(";").map(part => {
    const index = part.indexOf("=");
    if (index < 0) return ["", ""];
    return [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1).trim())];
  }).filter(([key]) => key));
}

function encryptSession(session) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", secretKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64url");
}

function decryptSession(value) {
  try {
    const input = Buffer.from(value, "base64url");
    if (input.length < 29) return null;
    const iv = input.subarray(0, 12);
    const tag = input.subarray(12, 28);
    const encrypted = input.subarray(28);
    const decipher = crypto.createDecipheriv("aes-256-gcm", secretKey(), iv);
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
    const session = JSON.parse(plain);
    if (!session.expires_at || session.expires_at < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

function getSession(req) {
  const cookies = parseCookies(req);
  return cookies[SESSION_COOKIE] ? decryptSession(cookies[SESSION_COOKIE]) : null;
}

function saveSession(res, session) {
  setCookie(res, SESSION_COOKIE, encryptSession(session), SESSION_MAX_AGE);
}

function getRedirectUri() {
  if (!process.env.DISCORD_REDIRECT_URI) throw new Error("DISCORD_REDIRECT_URI ayarlanmamış.");
  return process.env.DISCORD_REDIRECT_URI;
}

async function refreshSessionIfNeeded(session, res) {
  if (session.expires_at > Date.now() + 60_000) return session;
  if (!session.refresh_token) return null;

  const body = new URLSearchParams({
    client_id: process.env.DISCORD_CLIENT_ID || "",
    client_secret: process.env.DISCORD_CLIENT_SECRET || "",
    grant_type: "refresh_token",
    refresh_token: session.refresh_token
  });

  const response = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });
  if (!response.ok) return null;

  const tokens = await response.json();
  const updated = {
    ...session,
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token || session.refresh_token,
    expires_at: Date.now() + (tokens.expires_in || 604800) * 1000
  };
  saveSession(res, updated);
  return updated;
}

module.exports = {
  SESSION_COOKIE, STATE_COOKIE, SESSION_MAX_AGE,
  setCookie, clearCookie, parseCookies, getSession, saveSession,
  getRedirectUri, refreshSessionIfNeeded
};
