const { getSession, refreshSessionIfNeeded } = require("../_lib/auth");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  try {
    let session = getSession(req);
    if (!session) return res.status(401).json({ error: "not_authenticated" });

    session = await refreshSessionIfNeeded(session, res);
    if (!session) return res.status(401).json({ error: "session_expired" });

    const response = await fetch("https://discord.com/api/users/@me/guilds", {
      headers: { Authorization: `Bearer ${session.access_token}` }
    });
    if (!response.ok) return res.status(response.status).json({ error: "discord_guild_fetch_failed" });

    const guilds = await response.json();
    const manageable = guilds.filter(guild => {
      if (guild.owner) return true;
      try {
        const permissions = BigInt(guild.permissions || "0");
        const ADMINISTRATOR = 8n;
        const MANAGE_GUILD = 32n;
        return (permissions & ADMINISTRATOR) === ADMINISTRATOR ||
               (permissions & MANAGE_GUILD) === MANAGE_GUILD;
      } catch {
        return false;
      }
    }).map(guild => ({
      id: guild.id,
      name: guild.name,
      owner: Boolean(guild.owner),
      icon: guild.icon || null
    }));

    return res.status(200).json({ guilds: manageable });
  } catch (error) {
    return res.status(500).json({ error: "server_error", message: error.message });
  }
};
