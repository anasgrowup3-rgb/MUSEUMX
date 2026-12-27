# Museum X — Telegram Mini App

Museum X is a mobile-first Telegram Mini App for personal and shared 3D museums.

## Current implementation

- Cloudflare Worker API: `museumx-api`
- D1 database: `museumx-db`
- R2 bucket: `museumx-media`
- Telegram bot: `@museumx_bot`
- Telegram Mini App authentication uses server-side validation of `initData`.

## Local development

Requirements: Node.js 20+ and Wrangler.

```bash
npm install
npx wrangler dev
```

Set secrets locally with `wrangler secret put BOT_TOKEN` and `wrangler secret put ADMIN_IDS`.

## Cloudflare resources

The deployed Worker uses D1 binding `DB` and R2 binding `MEDIA`. Configure the same bindings in `wrangler.toml`.

## Telegram setup (after adding the bot token)

1. Add `BOT_TOKEN` as a Worker secret. Never commit it.
2. Set `ADMIN_IDS` to the Telegram numeric user ID(s) of trusted administrators.
3. Set `MINI_APP_URL` to the deployed HTTPS URL.
4. Register the webhook at `POST /telegram/setup` or call Telegram's setWebhook API with `https://<worker-host>/telegram/webhook`.
5. Set the bot's menu button to open the Mini App URL.

## Important

The current stage is the server/authentication and museum persistence foundation. Media moderation, real-time multiplayer, full game progression, and the final production 3D client are separate implementation stages. Do not treat pending uploads as approved content.
