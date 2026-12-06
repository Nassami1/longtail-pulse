const t = process.env.TELEGRAM_BOT_TOKEN ?? "";
const i = t.indexOf(":");
const id = i > 0 ? t.slice(0, i) : "";
const me = await fetch(`https://api.telegram.org/bot${t}/getMe`).then((r) => r.json());
const wh = t ? await fetch(`https://api.telegram.org/bot${t}/getWebhookInfo`).then((r) => r.json()) : {};
const url = wh.result?.url || "";
let host = "";
try {
  host = url ? new URL(url).host : "";
} catch { /* ignore */ }
console.log(JSON.stringify({
  tokenSet: t.length > 0,
  len: t.length,
  colon: i > 0,
  idNumeric: /^\d+$/.test(id),
  idLen: id.length,
  secretLen: i > 0 ? t.length - i - 1 : 0,
  quoted: /^["']/.test(t),
  space: /\s/.test(t),
  meOk: !!me.ok,
  err: me.ok ? "" : (me.description || "getMe failed"),
  username: me.result?.username || "",
  webhookSet: !!url,
  webhookHost: host,
  pending: wh.result?.pending_update_count ?? null,
  lastError: wh.result?.last_error_message || "",
  baseIsHttps: (process.env.BASE_URL || "").startsWith("https://"),
  usernameSet: !!(process.env.TELEGRAM_BOT_USERNAME || "").trim(),
}));
