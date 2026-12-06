// Local long-polling bridge. Forwards each update to the app webhook so reply text stays in one place.
// Production uses POST /api/telegram/webhook directly. Do not print the bot token.
const token = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const base = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");

if (!token) {
  console.error("Set TELEGRAM_BOT_TOKEN in .env. Create it with @BotFather. Do not commit the value.");
  process.exit(1);
}

let offset = 0;

async function poll() {
  let data;
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/getUpdates?timeout=30&offset=${offset}`);
    data = await r.json();
  } catch {
    console.error("Could not reach Telegram.");
    process.exit(1);
  }
  if (!data.ok) {
    const description = data.description || "getUpdates failed";
    console.error(description);
    if (/unauthorized/i.test(description)) {
      console.error("Telegram rejected TELEGRAM_BOT_TOKEN. Replace it in .env with a token from @BotFather.");
    } else if (/webhook/i.test(description)) {
      console.error("A webhook is active, so long polling cannot run. Use npm run bot:webhook once BASE_URL is a public https origin.");
    }
    process.exit(1);
  }
  for (const u of data.result ?? []) {
    offset = u.update_id + 1;
    if (!u.message?.chat?.id) continue;
    try {
      const res = await fetch(`${base}/api/telegram/webhook`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(u),
      });
      if (!res.ok) console.error("Local webhook returned HTTP " + res.status);
    } catch {
      console.error("App is not reachable at BASE_URL. Start it with npm run dev, and point BASE_URL at that origin.");
    }
  }
  setImmediate(poll);
}

poll();
