"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Copy, ImageOff, Plus, Share2, TrendingDown, TrendingUp, X } from "lucide-react";
import { postFor, postForDigest, xIntent, type PostItem } from "@/lib/posts";

const ic = { size: 16, strokeWidth: 2, "aria-hidden": true } as const;

type Item = PostItem & {
  name: string;
  liquidity: number;
  trending: boolean;
  holderNote: string;
  candles: string;
  logo: string | null;
  citations: { endpoint: string; fetchedAt: string; snippet: string }[];
};

export default function PulsePage() {
  return (
    <Suspense fallback={<p className="mt-6 text-muted">Loading digest…</p>}>
      <PulseInner />
    </Suspense>
  );
}

function PulseInner() {
  const params = useSearchParams();
  const initial = params.get("date") ?? new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(initial);
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [custom, setCustom] = useState<Item | null>(null);
  const [symbol, setSymbol] = useState("");
  const [symbolNote, setSymbolNote] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    let cancel = false;
    setItems(null);
    setError(null);
    setCustom(null);
    fetch(`/api/pulse?date=${date}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "digest unavailable");
        if (!cancel) setItems(j.items);
      })
      .catch((e) => { if (!cancel) setError(e.message); });
    const u = new URL(location.href);
    u.searchParams.set("date", date);
    history.replaceState(null, "", u);
    return () => { cancel = true; };
  }, [date]);

  useEffect(() => { setOrigin(location.origin); }, []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const listed = items ? (custom ? [...items, custom] : items) : [];

  async function publish(text: string, query: URLSearchParams, filename: string) {
    setBusy(true);
    setDraft(text);
    setNote(null);
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch { /* preview still holds the text */ }
    try {
      const res = await fetch(`/api/card?${query}`);
      if (!res.ok) throw new Error("card failed");
      const url = URL.createObjectURL(await res.blob());
      setPreview((prev) => { if (prev) URL.revokeObjectURL(prev); return url; });
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      setNote(copied ? "Post copied. Card image downloaded." : "Clipboard blocked. Card image downloaded. The post text is below.");
    } catch {
      setNote(copied ? "Post copied. Card image failed." : "Could not copy the post or build the card.");
    } finally {
      setBusy(false);
    }
  }

  function tokenQuery(m: Item) {
    const q = new URLSearchParams({
      kind: "token",
      symbol: m.symbol,
      chg: String(m.chg24h),
      price: m.price,
      why: m.why,
      date,
      quoted: m.quoted === false ? "0" : "1",
      logo: m.logo ?? "",
    });
    return q;
  }

  function digestQuery(rows: Item[]) {
    const q = new URLSearchParams({ kind: "digest", date });
    for (const m of rows.slice(0, 11)) q.append("row", `${m.symbol}|${m.chg24h}|${m.quoted === false ? "0" : "1"}|${m.logo ?? ""}`);
    return q;
  }

  async function addCustom(e: React.FormEvent) {
    e.preventDefault();
    const next = symbol.trim().toUpperCase();
    setSymbolNote(null);
    if (!/^[A-Z0-9]{1,12}$/.test(next)) {
      setSymbolNote("Use 1 to 12 letters or numbers.");
      return;
    }
    if (items?.some((m) => m.symbol.toUpperCase() === next)) {
      setSymbolNote(`${next} is already in today's top 10.`);
      return;
    }
    setAdding(true);
    try {
      const r = await fetch(`/api/symbol?symbol=${encodeURIComponent(next)}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "lookup failed");
      setCustom(j);
      setOpen(11);
      setSymbol("");
      const fromFixture = j.citations?.some((c: { endpoint: string }) => c.endpoint.startsWith("fixtures:"));
      setSymbolNote(j.quoted === false
        ? `${next} added with no pool print. A live CoinGecko key quotes symbols outside the replay fixtures.`
        : `${next} added from ${fromFixture ? "the replay fixture" : "CoinGecko"}.`);
    } catch (err) {
      setSymbolNote(err instanceof Error ? err.message : "lookup failed");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pulse">Dashboard</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Daily Pulse</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" value={date} aria-label="Digest date" onChange={(e) => setDate(e.target.value)}
            className="rounded-full border border-muted/80 bg-panel px-3 py-1.5 text-sm" />
          {items && (
            <>
              <button disabled={busy} className="inline-flex items-center gap-1.5 rounded-full border border-muted/80 px-3 py-1.5 text-sm hover:border-pulse disabled:opacity-50"
                onClick={() => publish(postForDigest(listed, location.origin, date), digestQuery(listed), `longtail-pulse-${date}.png`)}>
                <Copy {...ic} />Copy full digest
              </button>
              <a className="inline-flex items-center gap-1.5 rounded-full border border-muted/80 px-3 py-1.5 text-sm hover:border-pulse"
                href={xIntent(postForDigest(listed, origin, date))} target="_blank" rel="noopener noreferrer">
                <Share2 {...ic} />Share on X
              </a>
            </>
          )}
        </div>
      </div>

      <form onSubmit={addCustom} className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-muted/70 bg-panel px-4 py-3">
        <label htmlFor="custom-symbol" className="text-sm text-muted">11th symbol</label>
        <input id="custom-symbol" value={symbol} maxLength={12} placeholder="JTO"
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          className="w-28 rounded-full border border-muted/80 bg-ink px-3 py-1.5 text-sm uppercase tracking-wide" />
        <button disabled={adding} className="inline-flex items-center gap-1.5 rounded-full bg-pulse px-3 py-1.5 text-sm font-semibold text-ink disabled:opacity-50">
          <Plus {...ic} />{adding ? "Looking up…" : "Add symbol"}
        </button>
        {custom && (
          <button type="button" className="inline-flex items-center gap-1 text-sm text-muted underline" onClick={() => setCustom(null)}><X {...ic} />Remove</button>
        )}
        {symbolNote && <p className="w-full text-sm text-paper/80">{symbolNote}</p>}
      </form>

      {error && <p className="mt-6 text-pulse">{error}</p>}
      {!error && !items && <p className="mt-6 text-muted">Loading digest…</p>}
      <div className="mt-3 grid gap-3 xl:grid-cols-2">
      {items?.map((m) => (
        <Row key={m.rank} m={m} open={open === m.rank} busy={busy}
          onToggle={() => setOpen(open === m.rank ? null : m.rank)}
          onCopy={() => publish(postFor(m, location.origin, date), tokenQuery(m), `longtail-pulse-${m.symbol}.png`)}
          shareHref={xIntent(postFor(m, origin, date))} />
      ))}
      {custom && (
        <Row m={custom} open={open === custom.rank} busy={busy}
          onToggle={() => setOpen(open === custom.rank ? null : custom.rank)}
          onCopy={() => publish(postFor(custom, location.origin, date), tokenQuery(custom), `longtail-pulse-${custom.symbol}.png`)}
          shareHref={xIntent(postFor(custom, origin, date))} />
      )}
      </div>

      {(draft || preview) && (
        <section className="mt-6 rounded-2xl border border-muted/70 bg-panel p-4">
          <h2 className="text-sm font-semibold tracking-tight">Latest post</h2>
          {note && <p className="mt-1 text-sm text-lime">{note}</p>}
          {draft && <pre className="num mt-3 whitespace-pre-wrap text-sm text-paper/90">{draft}</pre>}
          {preview && (
            <a href={preview} download className="mt-3 inline-block">
              <img src={preview} alt="Post card" className="mt-2 w-full max-w-3xl rounded-xl border border-muted/60" />
            </a>
          )}
        </section>
      )}
    </div>
  );
}

function Logo({ symbol, src }: { symbol: string; src: string | null }) {
  const [missing, setMissing] = useState(!src);
  if (missing) {
    return (
      <span className="inline-flex h-7 shrink-0 items-center gap-1 text-xs font-normal text-muted" title={`No logo for ${symbol}`}>
        <ImageOff {...ic} />Logo missing
      </span>
    );
  }
  return (
    <img src={src!} alt="" width={28} height={28}
      className="h-7 w-7 shrink-0 rounded-lg bg-ink object-contain"
      onError={() => setMissing(true)} />
  );
}

function Row({ m, open, busy, onToggle, onCopy, shareHref }: {
  m: Item; open: boolean; busy: boolean; onToggle: () => void; onCopy: () => void; shareHref: string;
}) {
  const unquoted = m.quoted === false;
  return (
    <article className="rounded-2xl border border-muted/70 bg-panel p-4">
      <button className="flex w-full items-center justify-between gap-3 text-left" onClick={onToggle} aria-expanded={open}>
        <span className="flex items-center gap-3 font-semibold tracking-tight">
          <Logo symbol={m.symbol} src={m.logo} />
          <span>
            <span className="num mr-2 text-muted">{m.rank}</span>
            {m.symbol} <span className="text-sm font-normal text-muted">{m.name}</span>
          </span>
        </span>
        <span className={`num inline-flex shrink-0 items-center gap-1 text-sm font-semibold ${unquoted ? "text-muted" : m.chg24h >= 0 ? "text-lime" : "text-pulse"}`}>
          {unquoted ? "no print" : <>{m.chg24h >= 0 ? <TrendingUp {...ic} /> : <TrendingDown {...ic} />}{Math.abs(m.chg24h).toFixed(1)}%</>}
          {!unquoted && <span className="text-paper"> · {m.price}</span>}
        </span>
      </button>
      {open && (
        <div className="mt-3 border-t border-muted/40 pt-3 text-sm leading-relaxed">
          <p>{m.why}</p>
          {!unquoted && (
            <p className="mt-2 text-muted">
              vol 24h <span className="num">${Math.round(m.volume24h).toLocaleString()}</span>
              {" · "}liq <span className="num">${Math.round(m.liquidity).toLocaleString()}</span>
              {" · "}{m.candles}{m.trending ? " · trending" : ""} · {m.holderNote}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {m.citations.map((c, i) => (
              <span key={i} title={`${c.fetchedAt} ${c.snippet}`} className="rounded-full border border-muted/70 px-2 py-0.5 text-xs text-muted">{c.endpoint}</span>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button disabled={busy} className="inline-flex items-center gap-1.5 rounded-full border border-muted/80 px-3 py-1.5 text-sm hover:border-pulse disabled:opacity-50" onClick={onCopy}>
              <Copy {...ic} />Copy post
            </button>
            <a className="inline-flex items-center gap-1.5 rounded-full border border-muted/80 px-3 py-1.5 text-sm hover:border-pulse" href={shareHref} target="_blank" rel="noopener noreferrer">
              <Share2 {...ic} />Share on X
            </a>
          </div>
        </div>
      )}
    </article>
  );
}
