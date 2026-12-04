const { clearCookie, SESSION_COOKIE, STATE_COOKIE } = require("../_lib/auth");

module.exports = function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  clearCookie(res, SESSION_COOKIE);
  clearCookie(res, STATE_COOKIE);
  return res.status(200).json({ ok: true });
};
