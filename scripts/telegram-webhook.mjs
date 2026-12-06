// Registers the production webhook. Refuses localhost. Does not print the bot token.
const token = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const base = (process.env.BASE_URL ?? "").trim().replace(/\/$/, "");

if (!token) {
  console.error("Set TELEGRAM_BOT_TOKEN in .env. Create it with @BotFather.");
  process.exit(1);
}
if (!base.startsWith("https://")) {
  console.error("Telegram cannot deliver updates to a local BASE_URL. Set BASE_URL to the public https origin, then rerun. For local dev, run the app and use npm run bot.");
  process.exit(1);
}

const hook = `${base}/api/telegram/webhook`;
let data;
try {
  const r = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: hook }),
  });
  data = await r.json();
} catch {
  console.error("Could not reach Telegram.");
  process.exit(1);
}

const host = new URL(hook).host;
console.log(JSON.stringify({
  ok: !!data.ok,
  description: data.ok ? "" : (data.description || "setWebhook failed"),
  host,
  path: "/api/telegram/webhook",
}));
if (!data.ok) process.exit(1);
