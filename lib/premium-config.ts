// Premium strip config — discovered from CoinGecko Pro, not hardcoded guesses.
// Discovery (2026-12-07, live key): category tokenized-stock → coin → detail_platforms.solana mint.
// Global leg: coins/markets ids (RWA endpoint returns "rwa not found"; markets merges issuer prices per brief).
export type PremiumAsset = {
  symbol: string;
  label: string;
  solMint: string;
  /** CoinGecko coins/markets id for the global reference leg. */
  globalId: string;
};

export const PREMIUM_ASSETS: PremiumAsset[] = [
  { symbol: "WBTC", label: "Wrapped BTC", solMint: "5XZw2LKTyrfvfiskJ78AMpackRjPcyCif1WhUsPDuVqQ", globalId: "wrapped-bitcoin" },
  { symbol: "cbBTC", label: "Coinbase BTC", solMint: "cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij", globalId: "coinbase-wrapped-btc" },
  { symbol: "NVDAX", label: "NVIDIA xStock", solMint: "Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh", globalId: "nvidia-xstock" },
  { symbol: "TSLAX", label: "Tesla xStock", solMint: "XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB", globalId: "tesla-xstock" },
  { symbol: "AAPLX", label: "Apple xStock", solMint: "XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp", globalId: "apple-xstock" },
];
