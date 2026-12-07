import { existsSync } from "fs";
import path from "path";
import { cgGet, newSolanaPools, trendingSolanaPools } from "./coingecko";
import { replayLogos, replayTrending } from "./fixtures";
import { fmtBig, fmtUsd } from "./format";
import { officialLogo } from "./logos";

export type Citation = { endpoint: string; fetchedAt: string; snippet: string };
export type Mover = {
  rank: number;
  symbol: string;
  name: string;
  price: string;
  chg24h: number;
  volume24h: number;
  liquidity: number;
  trending: boolean;
  buys: number;
  sells: number;
  holderNote: string;
  candles: string;
  insight: string;
  why: string;
  citations: Citation[];
  /** False only for a custom symbol with no matching pool. */
  quoted?: boolean;
  /** Official token logo, or null when this project has none for the symbol. */
  logo: string | null;
};

export { postFor, postForDigest } from "./posts";

function cite(endpoint: string, raw: unknown): Citation {
  const s = JSON.stringify(raw ?? {}).slice(0, 220);
  return { endpoint, fetchedAt: new Date().toISOString(), snippet: s };
}

// "Why it moved": composed ONLY from fields above — candle dir + trade mix + trending/insight.
function whyMoved(m: Omit<Mover, "why" | "rank">): string {
  const dir = m.chg24h >= 0 ? "up" : "down";
  const mix =
    m.buys + m.sells > 0
      ? `${Math.round((100 * m.buys) / (m.buys + m.sells))}% buys vs ${Math.round((100 * m.sells) / (m.buys + m.sells))}% sells`
      : "even trade mix";
  return `${m.symbol} moved ${dir} ${Math.abs(m.chg24h).toFixed(1)}% in 24h on ${fmtBig(m.volume24h)} volume with ${mix}; 7d candles ${m.candles}.${m.trending ? " Flagged trending on CoinGecko." : ""} ${m.insight}`.trim();
}

function projectTokenLogo(symbol: string): string | null {
  const safe = symbol.toUpperCase();
  if (!/^[A-Z0-9]{1,12}$/.test(safe)) return null;
  for (const ext of ["svg", "png", "webp"]) {
    if (existsSync(path.join(process.cwd(), "public", "tokens", `${safe}.${ext}`))) return `/tokens/${safe}.${ext}`;
  }
  return null;
}

function fromGecko(json: any, trendingIds: Set<string>, endpoint = "/onchain/networks/solana/trending_pools"): Omit<Mover, "why" | "rank">[] {
  const tokens: Record<string, string> = {};
  const images: Record<string, string> = {};
  for (const t of json?.included ?? []) {
    tokens[t.id] = t.attributes?.symbol ?? "?";
    const img = officialLogo(t.attributes?.image_url);
    if (img) images[t.id] = img;
  }
  return (json?.data ?? []).map((p: any) => {
    const a = p.attributes ?? {};
    const tokenId = p.relationships?.base_token?.data?.id;
    const sym = tokens[tokenId] ?? (a.name ?? "?").split(" /")[0];
    // Percent fields can arrive as strings; "12.8" parses, "12,8%" or "n/a" would not.
    // h24 only: h6/h1 are different windows and must never feed the 24h display.
    const rawChg = a.price_change_percentage?.h24;
    const chg = typeof rawChg === "string" ? Number(rawChg.replace("%", "").replace(",", ".")) : Number(rawChg ?? 0);
    const vol = Number(a.volume_usd?.h24 ?? a.volume_usd ?? 0);
    // Price must be the USD print of THIS pool, not the quote token. Pool payloads carry
    // base_token_price_usd (pool-specific) and sometimes quote_token_price_usd (e.g. WBTC);
    // reading the quote leg shows the wrong asset's price on the row.
    const priceUsd = a.base_token_price_usd ?? a.price_in_usd;
    const h1 = a.transactions?.h1 ?? {};
    const buys = Number(h1.buys ?? 0);
    const sells = Number(h1.sells ?? 0);
    const hollow = `${a.name ?? sym}`;
    return {
      symbol: sym,
      name: hollow,
      price: fmtUsd(Number(priceUsd ?? NaN)),
      chg24h: chg,
      volume24h: vol,
      liquidity: Number(a.reserve_in_usd ?? 0),
      trending: trendingIds.has(p.id ?? a.address),
      buys,
      sells,
      holderNote: "holder split not exposed by pools endpoint",
      candles: "see 7d OHLCV",
      insight: "CoinGecko onchain pool data",
      logo: projectTokenLogo(sym) ?? images[tokenId] ?? null,
      citations: [cite(endpoint, { id: p.id, chg24: a.price_change_percentage?.h24, vol24: a.volume_usd?.h24 })],
    };
  });
}

export async function buildDigest(): Promise<{ date: string; items: Mover[]; source: string }> {
  const date = new Date().toISOString().slice(0, 10);
  if (process.env.DEMO_MODE === "replay" || !process.env.COINGECKO_API_KEY) {
    // Deterministic 10-row replay digest so the UI/cron/bot work offline.
    const rows: Omit<Mover, "why" | "rank">[] = [
      { symbol: "BONK", name: "Bonk / SOL", price: "$0.0000231", chg24h: 18.4, volume24h: 4200000, liquidity: 9100000, trending: true, buys: 610, sells: 390, holderNote: "holder split not exposed by pools endpoint", candles: "higher highs into close", insight: "CoinGecko trending pool", logo: projectTokenLogo("BONK"), citations: [cite("fixtures:replayTrending", { sym: "BONK", chg24: "18.4" })] },
      { symbol: "WOJAK", name: "Wojak / SOL", price: "$0.0000012", chg24h: -9.7, volume24h: 860000, liquidity: 1500000, trending: false, buys: 300, sells: 520, holderNote: "holder split not exposed by pools endpoint", candles: "lower lows into close", insight: "CoinGecko new pool", logo: projectTokenLogo("WOJAK"), citations: [cite("fixtures:replayTrending", { sym: "WOJAK", chg24: "-9.7" })] },
    ];
    const syms = ["POPCAT", "WIF", "MYRO", "JUP", "PYTH", "ORCA", "RAY", "BOME"];
    syms.forEach((s, i) => {
      const up = i % 2 === 0;
      rows.push({
        symbol: s, name: `${s} / SOL`, price: up ? "$1.2345" : "$0.4567",
        chg24h: up ? 12 - i : -(8 - i * 0.5), volume24h: 900000 - i * 70000,
        liquidity: 2500000 - i * 150000, trending: i < 2, buys: up ? 560 : 320, sells: up ? 440 : 610,
        holderNote: "holder split not exposed by pools endpoint", candles: up ? "higher highs into close" : "lower lows into close",
        insight: i < 2 ? "CoinGecko trending pool" : "CoinGecko new pool", logo: projectTokenLogo(s),
        citations: [cite("fixtures:replayTrending", { sym: s })],
      });
    });
    // rank movers by 24h change × volume
    const items = rows
      .sort((a, b) => Math.abs(b.chg24h) * b.volume24h - Math.abs(a.chg24h) * a.volume24h)
      .map((m, i) => ({ ...m, rank: i + 1, logo: m.logo ?? replayLogos[m.symbol] ?? null, why: whyMoved({ ...m, logo: m.logo ?? replayLogos[m.symbol] ?? null }), quoted: true }));
    return { date, items, source: "replay" };
  }
  const [trend, fresh] = await Promise.allSettled([trendingSolanaPools(), newSolanaPools()]);
  const tjson = trend.status === "fulfilled" ? trend.value : replayTrending;
  const fjson = fresh.status === "fulfilled" ? fresh.value : { data: [], included: [] };
  const tids = new Set<string>((tjson?.data ?? []).map((p: any) => p.id ?? p.attributes?.address));
  const rows = [...fromGecko(tjson, tids), ...fromGecko(fjson, tids)];
  // rank movers by 24h change × volume, pick top 10
  const items = rows
    .sort((a, b) => Math.abs(b.chg24h) * b.volume24h - Math.abs(a.chg24h) * a.volume24h)
    .slice(0, 10)
    .map((m, i) => ({ ...m, rank: i + 1, why: whyMoved(m), quoted: true }));
  // Enrich top rows with 7d candle direction (best-effort, never blocks the digest).
  await Promise.all(
    items.slice(0, 3).map(async (m: any, i: number) => {
      try {
        const pool = (tjson?.data ?? [])[i] ?? (fjson?.data ?? [])[i];
        const addr = pool?.attributes?.address ?? pool?.id;
        if (!addr) return;
        const c = await cgGet(`/onchain/networks/solana/pools/${addr}/ohlcv/day?limit=7`);
        (m as Mover).citations.push(cite(`/onchain/networks/solana/pools/${addr}/ohlcv/day`, (c?.data ?? []).slice(0, 2)));
        const closes = (c?.data ?? []).map((r: any) => Number(r?.[4] ?? NaN)).filter(isFinite);
        if (closes.length > 1)
          (m as Mover).candles = closes[closes.length - 1] >= closes[0] ? "higher highs into close" : "lower lows into close";
      } catch { /* keep digest resilient */ }
    })
  );
  return { date, items, source: "live" };
}

export function normalizeSymbol(raw: string): string {
  const symbol = raw.trim().toUpperCase();
  if (!/^[A-Z0-9]{1,12}$/.test(symbol)) throw new Error("symbol must be 1–12 letters or numbers");
  return symbol;
}

function unquoted(symbol: string): Mover {
  const fetchedAt = new Date().toISOString();
  const why = `${symbol} added as a custom symbol. No CoinGecko Solana pool fields matched, so price, volume, and candle direction are not shown.`;
  return {
    rank: 11,
    symbol,
    name: `${symbol} / SOL`,
    price: "n/a",
    chg24h: 0,
    volume24h: 0,
    liquidity: 0,
    trending: false,
    buys: 0,
    sells: 0,
    holderNote: "no pool match",
    candles: "no candle print",
    insight: "user-added symbol; no matching Solana pool",
    logo: projectTokenLogo(symbol),
    why,
    quoted: false,
    citations: [{ endpoint: "/onchain/search/pools", fetchedAt, snippet: `no pool for ${symbol}` }],
  };
}

/** Eleventh slot: one user symbol, same mover shape as the ranked ten. */
export async function lookupSymbol(raw: string): Promise<Mover> {
  const symbol = normalizeSymbol(raw);
  const live = process.env.DEMO_MODE !== "replay" && !!process.env.COINGECKO_API_KEY;
  if (live) {
    const json = await cgGet(`/onchain/search/pools?query=${encodeURIComponent(symbol)}&network=solana&include=base_token`);
    const hit = fromGecko(json, new Set(), "/onchain/search/pools").find((r) => r.symbol.toUpperCase() === symbol);
    if (hit) return { ...hit, rank: 11, why: whyMoved(hit), quoted: true };
    return unquoted(symbol);
  }
  const found = fromGecko(replayTrending, new Set(), "fixtures:replayTrending")
    .find((r) => r.symbol.toUpperCase() === symbol);
  if (found) {
    const hit = { ...found, insight: "replay fixture", logo: found.logo ?? replayLogos[found.symbol] ?? null };
    return { ...hit, rank: 11, why: whyMoved(hit), quoted: true };
  }
  const noPool = unquoted(symbol);
  return { ...noPool, logo: replayLogos[symbol] ?? null };
}
