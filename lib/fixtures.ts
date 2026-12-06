// Replay fixtures so `DEMO_MODE=replay` works offline (BONK/Wojak pattern).
export const replayTrending = {
  data: [
    {
      id: "sol_BONKmint111",
      type: "pool",
      attributes: {
        address: "sol_BONKmint111",
        name: "BONK / SOL",
        price_in_usd: "0.0000231",
        price_change_percentage: { h24: "18.4", h6: "6.1" },
        volume_usd: { h24: "4200000" },
        reserve_in_usd: "9100000",
      },
      relationships: { base_token: { data: { id: "sol_BONK" } } },
    },
    {
      id: "sol_WOJAKmint222",
      type: "pool",
      attributes: {
        address: "sol_WOJAKmint222",
        name: "Wojak / SOL",
        price_in_usd: "0.0000012",
        price_change_percentage: { h24: "-9.7", h6: "-2.0" },
        volume_usd: { h24: "860000" },
        reserve_in_usd: "1500000",
      },
      relationships: { base_token: { data: { id: "sol_WOJAK" } } },
    },
    {
      id: "sol_JTOmint333",
      type: "pool",
      attributes: {
        address: "sol_JTOmint333",
        name: "JTO / SOL",
        price_in_usd: "2.41",
        price_change_percentage: { h24: "6.2", h6: "1.4" },
        volume_usd: { h24: "2100000" },
        reserve_in_usd: "6400000",
        transactions: { h1: { buys: 480, sells: 310 } },
      },
      relationships: { base_token: { data: { id: "sol_JTO" } } },
    },
  ],
  included: [
    { id: "sol_BONK", attributes: { symbol: "BONK", name: "Bonk" } },
    { id: "sol_WOJAK", attributes: { symbol: "WOJAK", name: "Wojak" } },
    { id: "sol_JTO", attributes: { symbol: "JTO", name: "Jito" } },
  ],
};
