const HOSTS = new Set(["assets.coingecko.com", "coin-images.coingecko.com"]);

/** Official logo only: a project file under /tokens/{SYMBOL}, or the CoinGecko image on that same token. */
export function officialLogo(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw) return null;
  if (/^\/tokens\/[A-Z0-9]{1,12}\.(svg|png|webp)$/.test(raw)) return raw;
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" || !HOSTS.has(u.hostname)) return null;
    return u.toString();
  } catch {
    return null;
  }
}

function selfCheck() {
  const ok = officialLogo("https://assets.coingecko.com/coins/images/1.png");
  if (!ok || officialLogo("https://evil.example/x.png") || officialLogo("/tokens/../logo.svg") || officialLogo("/tokens/BONK.svg") !== "/tokens/BONK.svg") {
    throw new Error("logo allowlist self-check failed");
  }
}
selfCheck();
