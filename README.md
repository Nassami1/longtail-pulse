# LongTail Pulse

Daily media digest of Solana long-tail movers: top 10 by `|24h change| × volume`, each with a cited why-it-moved line and ready-to-post X/Telegram copy.

Live URL: _TBD_ · Demo video: _TBD_ · X post: _TBD_ · Team: _TBD_

## Quickstart

```bash
cp .env.example .env   # fill COINGECKO_API_KEY, TELEGRAM_BOT_TOKEN, CRON_SECRET
npm install
npm run dev            # DEMO_MODE=replay works with no keys
```

## Verify

```bash
npm run build
curl localhost:3000/api/pulse | head -c 500   # 10 items, each with ≥1 citation
```

Cron: Vercel `0 7 * * *` → `GET /api/cron/pulse` (bearer `CRON_SECRET`) writes `data/pulse/YYYY-MM-DD.json` (30 days kept, best-effort on Vercel's ephemeral filesystem; the response digest is always fresh).

## Deploy on Vercel

1. Push this folder as its own repo to public GitHub `Nassami1/longtail-pulse` (new history; `.env` is ignored and never committed).
2. Vercel → Add New Project → Import the repo (Framework: Next.js, defaults).
3. Vercel → Project Settings → Environment Variables (Production + Preview as needed):

| Variable | Required | Notes |
|---|---|---|
| `COINGECKO_API_KEY` | for live mode | Server-only CoinGecko Pro key, sent as `x-cg-pro-api-key`. Without it (or with `DEMO_MODE=replay`) the app serves the deterministic replay digest. |
| `TELEGRAM_BOT_TOKEN` | for bot | From @BotFather. Server-only; never commit it. |
| `TELEGRAM_BOT_USERNAME` | for links | Public username used in header/landing links (default `LongTailPulseBot`). |
| `BASE_URL` | for links/webhook | Production origin, e.g. `https://<your-app>.vercel.app` (no trailing slash). |
| `CRON_SECRET` | for cron | Long random string; Vercel Cron calls `/api/cron/pulse` with `Authorization: Bearer <CRON_SECRET>`. |
| `DEMO_MODE` | optional | `replay` (default/offline demo) or `live`. |

4. Deploy, then set the Telegram webhook once (needs the production `BASE_URL`):
   `npm run bot:webhook` (requires `BASE_URL=https://...`; prints host/path only, never the token).
5. Health checks: `GET /api/telegram/webhook` → `{ ok: true }`; `GET /api/pulse` → 10 items each with ≥1 citation.

Telegram: set `TELEGRAM_BOT_TOKEN` in `.env` from @BotFather (do not commit it). `npm run bot:check` confirms the token with Telegram and does not print it. `POST /api/telegram/webhook` answers `/start` and `/pulse`. Local polling is `npm run bot` (the app must already be running; `BASE_URL` is that origin). A hosted webhook is `npm run bot:webhook`, which requires `BASE_URL` to be `https://…`.

Share on X opens `twitter.com/intent/tweet` with the post text filled in. Copy post still copies the text and downloads the card.

The dashboard can pin one custom symbol as an 11th row (`GET /api/symbol`). Live quotes need `DEMO_MODE=live` and `COINGECKO_API_KEY` (CoinGecko onchain pool search). Replay quotes BONK, WOJAK, and JTO from fixtures; other tickers stay unquoted instead of inventing a print.

Copy post also downloads a flat PNG from `GET /api/card`. That route uses Next.js `next/og` on the Edge runtime, which ships with `next`. No separate image service or key. The Edge runtime is required: the Node build of `next/og` resolves its bundled font with a bad path on Windows.

Data by [CoinGecko](https://brand.coingecko.com/resources/attribution-guide). Informational only, not financial advice. MIT.
