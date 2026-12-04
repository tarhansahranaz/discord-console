const { parseCookies, clearCookie, saveSession, STATE_COOKIE, getRedirectUri } = require("../../_lib/auth");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).send("Method Not Allowed");
  }

  const { code, state, error } = req.query || {};
  const cookies = parseCookies(req);

  if (error) return res.redirect(302, `/?discord_error=${encodeURIComponent(String(error))}`);
  if (!code || !state || !cookies[STATE_COOKIE] || state !== cookies[STATE_COOKIE]) {
    clearCookie(res, STATE_COOKIE);
    return res.redirect(302, "/?discord_error=invalid_state");
  }

  clearCookie(res, STATE_COOKIE);

  try {
    const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID || "",
        client_secret: process.env.DISCORD_CLIENT_SECRET || "",
        grant_type: "authorization_code",
        code: String(code),
        redirect_uri: getRedirectUri()
      })
    });

    const tokens = await tokenResponse.json();
    if (!tokenResponse.ok || !tokens.access_token) {
      return res.redirect(302, "/?discord_error=token_exchange_failed");
    }

    const userResponse = await fetch("https://discord.com/api/users/@me", {
      headers: { Authorization: `Bearer ${tokens.access_token}` }
    });
    const user = await userResponse.json();
    if (!userResponse.ok || !user.id) {
      return res.redirect(302, "/?discord_error=user_lookup_failed");
    }

    saveSession(res, {
      user: {
        id: user.id,
        username: user.username,
        global_name: user.global_name || null,
        avatar: user.avatar || null
      },
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: Date.now() + (tokens.expires_in || 604800) * 1000
    });

    return res.redirect(302, "/?discord_connected=1");
  } catch {
    return res.redirect(302, "/?discord_error=callback_failed");
  }
};
