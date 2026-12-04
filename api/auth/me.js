const { getSession, refreshSessionIfNeeded } = require("../_lib/auth");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  try {
    let session = getSession(req);
    if (!session) return res.status(200).json({ authenticated: false });

    session = await refreshSessionIfNeeded(session, res);
    if (!session) return res.status(200).json({ authenticated: false });

    return res.status(200).json({ authenticated: true, user: session.user });
  } catch {
    return res.status(200).json({ authenticated: false });
  }
};
