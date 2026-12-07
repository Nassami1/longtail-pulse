import { fmtBig } from "./format";

export type PostItem = {
  rank: number;
  symbol: string;
  price: string;
  chg24h: number;
  volume24h: number;
  why: string;
  /** Missing means a ranked pool print. False means a custom symbol with no pool. */
  quoted?: boolean;
};

const move = (m: PostItem) => `${m.chg24h >= 0 ? "▲" : "▼"}${Math.abs(m.chg24h).toFixed(1)}%`;

export function postFor(m: PostItem, base: string, date: string): string {
  const tail = `\n${m.why}\nFull digest: ${base}/pulse?date=${date} #LongTailPulse`;
  if (m.quoted === false) return `${m.symbol} — custom symbol, no pool print${tail}`;
  return `${m.symbol} ${move(m)} · ${m.price} · vol ${fmtBig(m.volume24h)}${tail}`;
}

export function xIntent(text: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
}

export function postForDigest(items: PostItem[], base: string, date: string): string {
  const lines = items.slice(0, 11).map((m) => `${m.rank}. ${m.symbol} ${m.quoted === false ? "custom" : move(m)}`);
  return `LongTail Pulse ${date} — top Solana long-tail movers:\n${lines.join("\n")}\nFull digest: ${base}/pulse?date=${date}`;
}

export type PremiumPostRow = { symbol: string; premiumBps: number | null };

export function postForPremium(rows: PremiumPostRow[], base: string, date: string): string {
  const lines = rows.map((r) =>
    r.premiumBps == null ? `${r.symbol} n/a` : `${r.symbol} ${r.premiumBps >= 0 ? "+" : ""}${(r.premiumBps / 100).toFixed(2)}%`,
  );
  return `LongTail Pulse ${date} — Solana vs global premium:\n${lines.join("\n")}\nFull strip: ${base}/pulse?date=${date} #LongTailPulse`;
}

function selfCheck() {
  const custom = postFor(
    { rank: 11, symbol: "ZEUS", price: "n/a", chg24h: 0, volume24h: 0, why: "no pool", quoted: false },
    "http://localhost:3000",
    "2026-12-06",
  );
  const ranked = postForDigest(
    [{ rank: 1, symbol: "BONK", price: "$1", chg24h: 1.2, volume24h: 10, why: "x" }],
    "http://x",
    "2026-12-06",
  );
  const intent = xIntent("BONK ▲1%");
  if (!custom.startsWith("ZEUS — custom symbol") || custom.includes("0.0%") || !ranked.includes("1. BONK ▲1.2%") || !intent.startsWith("https://twitter.com/intent/tweet?text=") || !intent.includes("BONK%20")) {
    throw new Error("post template self-check failed");
  }
}
selfCheck();
