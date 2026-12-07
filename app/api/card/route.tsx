import { ImageResponse } from "next/og";
import { officialLogo } from "@/lib/logos";

export const runtime = "edge";

const ink = "#140F18";
const panel = "#261C2E";
const muted = "#70647A";
const paper = "#F0EAF6";
const pulse = "#CA80FF";
const lime = "#A5D071";

function Waves() {
  return (
    <svg width="1200" height="240" viewBox="0 0 1200 240" style={{ position: "absolute", bottom: 0, left: 0 }}>
      <path d="M0 110 C 180 50, 360 170, 540 100 S 900 40, 1200 120 L 1200 240 L 0 240 Z" fill="rgba(202,128,255,0.22)" />
      <path d="M0 150 C 200 110, 400 200, 620 150 S 980 100, 1200 160 L 1200 240 L 0 240 Z" fill="rgba(165,208,113,0.16)" />
      <path d="M0 78 C 160 48, 320 118, 480 78 S 800 36, 960 86 S 1120 130, 1200 90" fill="none" stroke="rgba(240,234,246,0.28)" strokeWidth="3" />
    </svg>
  );
}

function clip(raw: string | null, n: number) {
  const t = (raw ?? "").replace(/[<>&]/g, "").replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

type Row = { symbol: string; label: string; up: boolean | null; logo: string | null };

function rowsFrom(req: URL): Row[] {
  return req.searchParams.getAll("row").slice(0, 11).map((row) => {
    const [symbol, chg, quoted, ...rest] = row.split("|");
    const n = Number(chg);
    const unquoted = quoted === "0";
    return {
      symbol: clip(symbol, 12) || "?",
      label: unquoted || !isFinite(n) ? "custom" : `${n >= 0 ? "+" : "-"}${Math.abs(n).toFixed(1)}%`,
      up: unquoted || !isFinite(n) ? null : n >= 0,
      logo: officialLogo(rest.join("|")),
    };
  });
}

type PremiumCardRow = { symbol: string; bps: number | null };

function premiumRowsFrom(req: URL): PremiumCardRow[] {
  // row=SYMBOL|bps (bps integer, e.g. 29 = +0.29%; "n/a" when a leg is missing)
  return req.searchParams.getAll("row").slice(0, 8).map((row) => {
    const [symbol, bps] = row.split("|");
    const n = Number(bps);
    return { symbol: clip(symbol, 12) || "?", bps: bps === "na" || !isFinite(n) ? null : Math.round(n) };
  });
}

async function usableLogo(req: Request, raw: string | null): Promise<string | null> {
  const logo = officialLogo(raw);
  if (!logo) return null;
  const abs = logo.startsWith("/") ? new URL(logo, req.url).toString() : logo;
  try {
    const r = await fetch(abs);
    const type = r.headers.get("content-type") ?? "";
    if (!r.ok || (!type.startsWith("image/") && !abs.endsWith(".svg"))) return null;
    return abs;
  } catch {
    return null;
  }
}

function LogoMark({ src, size }: { src: string | null; size: number }) {
  if (!src) {
    return (
      <div style={{ display: "flex", alignItems: "center", height: size, color: "#70647A", fontSize: 15, border: size > 40 ? "1px solid #70647A" : "none", borderRadius: 12, padding: size > 40 ? "0 14px" : 0 }}>
        No logo
      </div>
    );
  }
  return <img src={src} alt="" width={size} height={size} style={{ borderRadius: 12, objectFit: "contain" }} />;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const kindParam = url.searchParams.get("kind");
  const kind = kindParam === "digest" ? "digest" : kindParam === "premium" ? "premium" : "token";
  const date = clip(url.searchParams.get("date"), 10) || "today";

  if (kind === "premium") {
    const rows = premiumRowsFrom(url);
    return new ImageResponse(
      (
        <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", background: ink, color: paper, padding: 40, overflow: "hidden" }}>
          <Waves />
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 3, color: pulse }}>LONGTAIL PULSE</div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 40, fontWeight: 700 }}>{date}</div>
          <div style={{ display: "flex", marginTop: 4, fontSize: 20, color: muted }}>Solana vs global — premium</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 16, background: panel, borderRadius: 20, padding: "6px 28px" }}>
            {rows.map((r) => (
              <div key={r.symbol} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 0", fontSize: 24 }}>
                <div style={{ display: "flex" }}>{r.symbol}</div>
                <div style={{ display: "flex", color: r.bps == null ? muted : r.bps >= 0 ? lime : pulse }}>
                  {r.bps == null ? "n/a" : `${r.bps >= 0 ? "+" : ""}${(r.bps / 100).toFixed(2)}%`}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
      { width: 1200, height: 675 },
    );
  }

  const rows = await Promise.all(rowsFrom(url).map(async (r) => ({ ...r, logo: await usableLogo(req, r.logo) })));

  if (kind === "digest") {
    return new ImageResponse(
      (
        <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", background: ink, color: paper, padding: 40, overflow: "hidden" }}>
          <Waves />
          <div style={{ display: "flex", fontSize: 20, letterSpacing: 3, color: pulse }}>LONGTAIL PULSE</div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 40, fontWeight: 700 }}>{date}</div>
          <div style={{ display: "flex", marginTop: 4, fontSize: 20, color: muted }}>Solana long-tail movers</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 16, background: panel, borderRadius: 20, padding: "6px 28px" }}>
            {rows.map((r) => (
              <div key={r.symbol + r.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 0", fontSize: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <LogoMark src={r.logo} size={28} />
                  <div style={{ display: "flex" }}>{r.symbol}</div>
                </div>
                <div style={{ display: "flex", color: r.up == null ? muted : r.up ? lime : pulse }}>{r.label}</div>
              </div>
            ))}
          </div>
        </div>
      ),
      { width: 1200, height: 675 },
    );
  }

  const symbol = clip(url.searchParams.get("symbol"), 12) || "—";
  const unquoted = url.searchParams.get("quoted") === "0";
  const chg = Number(url.searchParams.get("chg") ?? "NaN");
  const up = isFinite(chg) && chg >= 0;
  const delta = unquoted || !isFinite(chg) ? "No pool print" : `${up ? "+" : "-"}${Math.abs(chg).toFixed(1)}%`;
  const price = clip(url.searchParams.get("price"), 24);
  const why = clip(url.searchParams.get("why"), 140);
  const logo = await usableLogo(req, officialLogo(url.searchParams.get("logo")));

  return new ImageResponse(
    (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", background: ink, color: paper, overflow: "hidden" }}>
        <Waves />
        <div style={{ width: 16, background: unquoted ? muted : up ? lime : pulse }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: 64 }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 3, color: pulse }}>LONGTAIL PULSE · {date}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 28 }}>
            <LogoMark src={logo} size={84} />
            <div style={{ display: "flex", fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>{symbol}</div>
          </div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 56, color: unquoted ? muted : up ? lime : pulse }}>{delta}</div>
          <div style={{ display: "flex", marginTop: 18, fontSize: 28, color: muted }}>{unquoted ? "Custom symbol" : price}</div>
          <div style={{ display: "flex", marginTop: 36, fontSize: 26, lineHeight: 1.4, maxWidth: 980 }}>{why}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 675 },
  );
}
