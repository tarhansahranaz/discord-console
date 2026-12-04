const crypto = require("crypto");
const { setCookie, STATE_COOKIE, getRedirectUri } = require("../../_lib/auth");

module.exports = function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).send("Method Not Allowed");
  }

  try {
    if (!process.env.DISCORD_CLIENT_ID || !process.env.DISCORD_CLIENT_SECRET) {
      return res.status(500).send("Discord Client ID veya Client Secret Vercel ayarlarında eksik.");
    }

    const state = crypto.randomBytes(24).toString("hex");
    setCookie(res, STATE_COOKIE, state, 600);

    const params = new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID,
      response_type: "code",
      redirect_uri: getRedirectUri(),
      scope: "identify guilds",
      state,
      prompt: "consent"
    });

    return res.redirect(302, `https://discord.com/oauth2/authorize?${params.toString()}`);
  } catch (error) {
    return res.status(500).send(error.message || "Discord giriş yönlendirmesi başlatılamadı.");
  }
};
