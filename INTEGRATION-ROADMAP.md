# Canlı entegrasyon yol haritası

- Frontend: Vercel (bu paket).
- API backend: OAuth2 callback, secure session cookie, guild/member/channel/role endpoints, permission checks, audit logs.
- Bot worker: Discord Gateway, slash commands, interaction handlers, moderation automations.
- Melody worker: Discord voice connection, queue state shared through database/pub-sub, provider adapters. Spotify URL metadata/lookup is not equivalent to Spotify audio playback; playback source must be separately licensed and supported.
- Voice Insight: visible bot identity, explicit participant notice/consent, no covert capture, configurable retention/deletion.
- Persistence: PostgreSQL; secrets in hosting environment variables.

Vercel serverless functions are not a replacement for a persistent Discord Gateway/voice worker. Keep the web frontend and long-running bot processes separately deployed.
