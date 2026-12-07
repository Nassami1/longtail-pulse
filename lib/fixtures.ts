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
    { id: "sol_BONK", attributes: { symbol: "BONK", name: "Bonk", image_url: "https://coin-images.coingecko.com/coins/images/28600/large/bonk.jpg?1696527587" } },
    { id: "sol_WOJAK", attributes: { symbol: "WOJAK", name: "Wojak", image_url: "https://coin-images.coingecko.com/coins/images/29856/large/wojak.png?1696528782" } },
    { id: "sol_JTO", attributes: { symbol: "JTO", name: "Jito", image_url: "https://coin-images.coingecko.com/coins/images/33228/large/jto.png?1701137022" } },
  ],
};

// Official CoinGecko images for every replay-digest symbol, so the dashboard
// and card images show the right logo even in DEMO_MODE=replay (no invented art).
export const replayLogos: Record<string, string> = {
  BONK: "https://coin-images.coingecko.com/coins/images/28600/large/bonk.jpg?1696527587",
  WOJAK: "https://coin-images.coingecko.com/coins/images/29856/large/wojak.png?1696528782",
  POPCAT: "https://coin-images.coingecko.com/coins/images/33760/large/image.jpg?1702964227",
  WIF: "https://coin-images.coingecko.com/coins/images/33566/large/dogwifhat.jpg?1702499428",
  MYRO: "https://coin-images.coingecko.com/coins/images/32878/large/photo_2026-06-22_19-15-07.jpg?1782207391",
  JUP: "https://coin-images.coingecko.com/coins/images/10351/large/logo512.png?1696510352",
  PYTH: "https://coin-images.coingecko.com/coins/images/31924/large/pyth.png?1701245725",
  ORCA: "https://coin-images.coingecko.com/coins/images/17547/large/Orca_Logo.png?1696517083",
  RAY: "https://coin-images.coingecko.com/coins/images/13928/large/PSigc4ie_400x400.jpg?1696513668",
  BOME: "https://coin-images.coingecko.com/coins/images/36071/large/bome.png?1710407255",
  JTO: "https://coin-images.coingecko.com/coins/images/33228/large/jto.png?1701137022",
};
