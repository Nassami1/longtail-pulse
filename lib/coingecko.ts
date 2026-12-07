// CoinGecko Pro client. Base + header + cache/ retry policy per brief.
// REUSED pattern: header `x-cg-pro-api-key`, base https://pro-api.coingecko.com/api/v3
const BASE = "https://pro-api.coingecko.com/api/v3";
const OK_TTL = 5 * 60 * 1000; // cache successes 5 min
const ERR_TTL = 30 * 1000; // cache errors 30 s
const cache = new Map<string, { exp: number; val: any; err: boolean }>();

export async function cgGet(path: string): Promise<any> {
  const now = Date.now();
  const hit = cache.get(path);
  if (hit && hit.exp > now) {
    if (hit.err) throw new Error(String(hit.val));
    return hit.val;
  }
  let last = "fetch failed";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch(`${BASE}${path}`, {
        headers: { "x-cg-pro-api-key": process.env.COINGECKO_API_KEY ?? "" },
      });
      if (r.status === 429 || r.status >= 500) {
        last = `CoinGecko ${r.status}`;
        await new Promise((s) => setTimeout(s, 500 * (attempt + 1)));
        continue; // retry 429/5xx twice (3 attempts total)
      }
      if (!r.ok) throw new Error(`CoinGecko ${r.status}`);
      const j = await r.json();
      cache.set(path, { exp: Date.now() + OK_TTL, val: j, err: false });
      return j;
    } catch (e: any) {
      last = e?.message ?? last;
    }
  }
  cache.set(path, { exp: Date.now() + ERR_TTL, val: last, err: true });
  throw new Error(last);
}

const NET = "/onchain/networks/solana";
export const trendingSolanaPools = () =>
  cgGet(`${NET}/trending_pools?include=base_token&page=1`);
export const newSolanaPools = () =>
  cgGet(`${NET}/new_pools?include=base_token&page=1`);
export const poolCandles7d = (poolAddress: string) =>
  cgGet(`${NET}/pools/${poolAddress}/ohlcv/day?limit=7`);
export const solanaToken = (mint: string) =>
  cgGet(`${NET}/tokens/${mint}`);
export const globalMarkets = (ids: string[]) =>
  cgGet(`/coins/markets?vs_currency=usd&ids=${ids.join(",")}`);
export const rwa = (id: string) =>
  cgGet(`/rwas/${id}`);
