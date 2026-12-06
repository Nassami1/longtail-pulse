import { buildDigest } from "./pulse";

const START = "LongTail Pulse — daily digest of Solana long-tail movers.\n/pulse — today's top 5 + link to the full top-10 digest.";

export async function replyText(text: string): Promise<string> {
  if (text.trim().startsWith("/pulse")) {
    try {
      const base = (process.env.BASE_URL ?? "").replace(/\/$/, "");
      const d = await buildDigest();
      const lines = d.items.slice(0, 5).map((m) => `${m.rank}. ${m.symbol} ${m.chg24h >= 0 ? "▲" : "▼"}${Math.abs(m.chg24h).toFixed(1)}% ${m.price}`);
      return `LongTail Pulse ${d.date} — top 5:\n${lines.join("\n")}\nFull: ${base}/pulse?date=${d.date}`;
    } catch {
      return "Pulse unavailable right now, try again soon.";
    }
  }
  return START;
}

/** Sends a message. Never includes the token in the returned description. */
export async function sendTelegram(chatId: number, text: string): Promise<{ ok: boolean; description?: string }> {
  const token = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
  if (!token) return { ok: false, description: "TELEGRAM_BOT_TOKEN is not set" };
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    const j = await r.json().catch(() => ({}));
    if (!j.ok) return { ok: false, description: typeof j.description === "string" ? j.description : "telegram send failed" };
    return { ok: true };
  } catch {
    return { ok: false, description: "Could not reach Telegram" };
  }
}
