import { globalMarkets, solanaToken } from "./coingecko";
import { PREMIUM_ASSETS } from "./premium-config";

export type PremiumRow = {
  symbol: string;
  label: string;
  solUsd: number | null;
  globalUsd: number | null;
  premiumBps: number | null;
  solVol24h: number | null;
  globalVol24h: number | null;
  citations: { endpoint: string; fetchedAt: string; snippet: string }[];
};

function cite(endpoint: string, raw: unknown): { endpoint: string; fetchedAt: string; snippet: string } {
  const s = JSON.stringify(raw ?? {}).slice(0, 220);
  return { endpoint, fetchedAt: new Date().toISOString(), snippet: s };
}

// Deterministic replay rows so the strip renders offline (flag source:'replay').
const REPLAY_ROWS: PremiumRow[] = (() => {
  const rows: Array<[string, string, number, number, number, number]> = [
    ["WBTC", "Wrapped BTC", 48076.0, 48076, 32200, 120000000],
    ["cbBTC", "Coinbase BTC", 47953.0, 47953, 66458000, 90000000],
    ["NVDAX", "NVIDIA xStock", 134.01, 134.01, 8818000, 5000000],
    ["TSLAX", "Tesla xStock", 408.44, 408.44, 2006000, 1500000],
    ["AAPLX", "Apple xStock", 347.52, 347.52, 370000, 300000],
  ];
  return rows.map(([symbol, label, solUsd, globalUsd, solVol24h, globalVol24h]) => ({
    symbol,
    label,
    solUsd,
    globalUsd,
    premiumBps: Math.round(((solUsd - globalUsd) / globalUsd) * 10000),
    solVol24h,
    globalVol24h,
    citations: [
      cite("replay:premium/solana", { sym: symbol, solUsd }),
      cite("replay:premium/global", { sym: symbol, globalUsd }),
    ],
  }));
})();

export async function buildPremium(): Promise<{ date: string; rows: PremiumRow[]; source: string }> {
  const date = new Date().toISOString().slice(0, 10);
  if (process.env.DEMO_MODE === "replay" || !process.env.COINGECKO_API_KEY) {
    return { date, rows: REPLAY_ROWS, source: "replay" };
  }
  try {
    const [markets, ...sols] = await Promise.all([
      globalMarkets(PREMIUM_ASSETS.map((a) => a.globalId)),
      ...PREMIUM_ASSETS.map((a) => solanaToken(a.solMint)),
    ]);
    const byId = new Map<string, any>((Array.isArray(markets) ? markets : []).map((c: any) => [c.id, c]));
    const rows: PremiumRow[] = PREMIUM_ASSETS.map((a, i) => {
      const solAttr = sols[i]?.data?.attributes ?? {};
      const g = byId.get(a.globalId);
      // Display CoinGecko's USD/volume fields (already unit-adjusted for Token-2022 scaled UI).
      const solUsd = Number(solAttr.price_usd ?? NaN);
      const solVol = Number(solAttr.volume_usd?.h24 ?? NaN);
      const globalUsd = Number(g?.current_price ?? NaN);
      const globalVol = Number(g?.total_volume ?? NaN);
      const okSol = isFinite(solUsd) && solUsd > 0;
      const okGlob = isFinite(globalUsd) && globalUsd > 0;
      return {
        symbol: a.symbol,
        label: a.label,
        solUsd: okSol ? solUsd : null,
        globalUsd: okGlob ? globalUsd : null,
        premiumBps: okSol && okGlob ? Math.round(((solUsd - globalUsd) / globalUsd) * 10000) : null,
        solVol24h: isFinite(solVol) && solVol >= 0 ? solVol : null,
        globalVol24h: isFinite(globalVol) && globalVol >= 0 ? globalVol : null,
        citations: [
          cite(`/onchain/networks/solana/tokens/${a.solMint}`, { p: solAttr.price_usd, v: solAttr.volume_usd?.h24 }),
          cite(`/coins/markets?vs_currency=usd&ids=${a.globalId}`, { p: g?.current_price, v: g?.total_volume }),
        ],
      };
    });
    return { date, rows, source: "live" };
  } catch {
    return { date, rows: REPLAY_ROWS, source: "replay" };
  }
}
