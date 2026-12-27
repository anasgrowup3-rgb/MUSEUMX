# Telegram bot setup — Museum X

Bot: @museumx_bot  
Worker: https://museumx-api.anas-grow-up-3.workers.dev  
Webhook URL: https://museumx-api.anas-grow-up-3.workers.dev/telegram/webhook

## Before adding the bot token

1. Open Cloudflare Dashboard → Workers & Pages → `museumx-api`.
2. Open Settings → Variables and Secrets.
3. Add a **Secret** named `BOT_TOKEN`. Paste the token from @BotFather.
4. Add a **Text variable** named `ADMIN_IDS` containing the numeric Telegram user ID of the owner/admin (comma-separated for multiple admins).
5. Save and redeploy the Worker.

Do not put the bot token in GitHub files, HTML, chat messages, or client-side JavaScript.

## Telegram webhook

After the secret is saved, set the webhook with Telegram Bot API:

```text
https://api.telegram.org/bot<BOT_TOKEN>/setWebhook?url=https://museumx-api.anas-grow-up-3.workers.dev/telegram/webhook&allowed_updates=%5B%22message%22%2C%22my_chat_member%22%5D
```

Replace `<BOT_TOKEN>` locally in your browser address bar. Do not share the resulting URL or screenshot.

## Commands to register in BotFather

Player:
- start — Start Museum X
- app — Open the museum
- museum — My museum
- friends — Friends and invitations
- visit — Visit a museum
- tasks — Daily tasks
- stars — Find hidden stars
- streak — Daily streak
- leaderboard — Public museum leaderboard
- help — Help

Admin:
- admin — Admin panel
- channels — Required subscription channels
- channel_add — Add a required channel link
- channel_edit — Change a channel link
- channel_toggle — Enable or disable a channel
- channel_del — Delete a channel
- reports — View reports
- users — User summary
- cancel — Cancel current operation

Admin commands are protected by `ADMIN_IDS` on the server.

## Required-channel behavior

Admins enter an invite link, not a numeric channel ID. The bot must be added to each sponsor channel as an administrator with permission to view members. Telegram then provides the internal chat ID through `my_chat_member`; the server stores it privately and uses it for `getChatMember`. A link alone cannot verify membership.
