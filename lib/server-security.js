const crypto = require("node:crypto");

const windows = new Map();

function setCors(req, res) {
  const allowed = (process.env.SHARBIS_ALLOWED_ORIGIN || "https://eliasmartinezcultural-glitch.github.io").replace(/\/$/, "");
  const origin = String(req.headers.origin || "").replace(/\/$/, "");
  res.setHeader("Vary", "Origin");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (!origin || origin !== allowed) return false;
  res.setHeader("Access-Control-Allow-Origin", allowed);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Max-Age", "600");
  return true;
}

function authorized(req) {
  const expected = process.env.SHARBIS_ACCESS_TOKEN || "";
  const supplied = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!expected || !supplied) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function allowRequest(req, res, key, limit = 12, intervalMs = 60_000) {
  const now = Date.now();
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const id = key + ":" + ip;
  const current = windows.get(id);
  if (!current || now - current.start >= intervalMs) {
    windows.set(id, { start: now, count: 1 });
    return true;
  }
  if (windows.size > 5000) {
    for (const [entry, value] of windows) { if (now - value.start >= intervalMs) windows.delete(entry); }
  }
  if (current.count >= limit) {
    res.setHeader("Retry-After", String(Math.ceil((intervalMs - (now - current.start)) / 1000)));
    return false;
  }
  current.count += 1;
  return true;
}

function reject(res, status, message) {
  return res.status(status).json({ error: message });
}

module.exports = { setCors, authorized, allowRequest, reject };
