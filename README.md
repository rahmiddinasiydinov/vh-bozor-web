# vh-bozor-front

Website for Vodiy Hayvon Bozor (vhb.uz): listings catalog, listing pages, posting from the web, "my listings".
Next.js 16 (App Router, Cache Components) + Tailwind 4, deployed to Cloudflare Workers with OpenNext.
All data comes from the `vh-bozor-back` Worker's `/api` (see its README, "Website API").

## Pages

- `/` — hero search, animal types with live counts, latest listings, how it works
- `/elonlar` — catalog: type chips, region/district, price range, sort, sold toggle; filters live in the URL
- `/elon/[id]` — gallery (photos + videos), price, details, call button, channel post link
- `/elon-berish` — posting form (Telegram login; registration in the bot is required, as in the bot)
- `/kabinet` — own listings with status; mark sold, withdraw a pending one
- `/kirish` — "Telegram orqali kirish": opens the bot with a one-time code, the user confirms there,
  the page logs in by polling. Or `/login` in the bot sends a one-time `/kirish?code=…` link.

## Local development

```bash
cp .env.example .env.development.local   # NEXT_PUBLIC_BOT_USERNAME = your test bot
# terminal 1, in ../vh-bozor-back (WEB_ORIGINS and WEB_DEV_LOGIN in its .dev.vars):
npm run dev                       # API on http://localhost:8787
npm run dev:poll                  # test bot updates -> local API (needed for login)
# terminal 2, here:
npm run dev                       # http://localhost:3000
```

With `NEXT_PUBLIC_DEV_LOGIN=true` here and `WEB_DEV_LOGIN=true` in the backend, the login page also
shows a "log in by Telegram ID" box. Never enable either in production.

## Deploy

Production values live in `.env.production` (committed; public, baked in at build time).
`.env.development.local` is only read by `next dev`, so it can't leak into a deploy.

1. Backend first if the API changed: `npm run deploy` in `../vh-bozor-back` (and
   `npx wrangler d1 migrations apply vh-bozor --remote` for new migrations).
2. Here: `npm run deploy`. The `routes` in `wrangler.jsonc` attach vhb.uz and www.vhb.uz
   (custom domains: DNS records and certificates are created by Cloudflare).

`npm run preview` runs the Cloudflare build locally.

## Notes

- Photos/videos are `<img>`/`<video>` straight from the API proxy (no next/image: Telegram already sizes them).
- Login token is in localStorage and sent as `Authorization: Bearer`; the API is on another origin.
- Colours come from the logo (`globals.css` `@theme`): grass green, wood brown, sun yellow, cream.
# vh-bozor-web
