import { ArrowUpRight, LayoutDashboard, Megaphone, ScanSearch, Send, TextSearch, TrendingDown, TrendingUp } from "lucide-react";

const ic = { size: 16, strokeWidth: 2, "aria-hidden": true } as const;

const steps = [
  { icon: ScanSearch, title: "Scan", body: "Rank Solana onchain pools based on the absolute 24 hour change multiplied by volume." },
  { icon: TextSearch, title: "Explain", body: "Provide a single line for each token explaining the reason for its movement, with references to the specific CoinGecko data fields used." },
  { icon: Megaphone, title: "Publish", body: "Generate a post for X or Telegram, accompanied by an image of the card." },
];

const samples = [
  { rank: 1, symbol: "BONK", pair: "Bonk / SOL", change: "18.4%", up: true },
  { rank: 2, symbol: "WOJAK", pair: "Wojak / SOL", change: "9.7%", up: false },
];

export default function Home() {
  const TG = `https://t.me/${process.env.TELEGRAM_BOT_USERNAME ?? "LongTailPulseBot"}`;
  return (
    <div className="flex flex-col gap-12">
      <section className="flex w-full flex-col min-[1909px]:h-[900px]">
        <div className="relative flex flex-1 flex-col justify-center overflow-hidden rounded-3xl border border-pulse/40 bg-panel px-6 py-12 sm:px-12 lg:px-16">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 overflow-hidden" aria-hidden="true">
            <svg className="swell-drift h-full w-[200%]" viewBox="0 0 2400 160" preserveAspectRatio="none">
              <path d="M0 90 C 150 40, 300 130, 450 80 S 750 30, 900 90 S 1100 140, 1200 80 V 160 H 0 Z" fill="rgba(202,128,255,0.2)" />
              <path d="M1200 90 C 1350 40, 1500 130, 1650 80 S 1950 30, 2100 90 S 2300 140, 2400 80 V 160 H 1200 Z" fill="rgba(202,128,255,0.2)" />
              <path d="M0 120 C 200 90, 400 150, 600 115 S 1000 80, 1200 120 V 160 H 0 Z" fill="rgba(165,208,113,0.14)" />
              <path d="M1200 120 C 1400 90, 1600 150, 1800 115 S 2200 80, 2400 120 V 160 H 1200 Z" fill="rgba(165,208,113,0.14)" />
            </svg>
          </div>
          <svg className="pointer-events-none absolute right-8 top-8 hidden h-16 w-28 sm:block" viewBox="0 0 112 64" aria-hidden="true">
            <path className="pulse-draw" d="M4 40 H 28 L 40 18 L 54 52 L 66 32 H 108" fill="none" stroke="#CA80FF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="66" cy="32" r="3" fill="#A5D071" />
          </svg>
          <p className="relative inline-flex w-fit rounded-2xl border border-pulse/40 bg-ink/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-pulse">Daily media digest</p>
          <h1 className="relative mt-8 max-w-5xl text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Solana&apos;s long tail, <span className="text-pulse">in one morning read.</span>
          </h1>
        </div>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-paper/85">
          This project ranks onchain Solana pools by 24 hour change and volume. It offers a possible reason for each token move, cited from CoinGecko data. It then generates a post ready for X or Telegram, with a visual card.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/pulse" className="inline-flex items-center gap-1.5 rounded-full bg-pulse px-5 py-2.5 font-semibold text-ink"><LayoutDashboard {...ic} />Open Dashboard</a>
          <a href={TG} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-muted px-5 py-2.5 hover:border-pulse"><Send {...ic} />Telegram Bot</a>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, body }, i) => (
          <article key={title} className="step-rise rounded-2xl border border-pulse/40 bg-panel p-5" style={{ animationDelay: `${i * 80}ms` }}>
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight"><Icon {...ic} className="text-pulse" />{title}</h2>
            <p className="mt-3 text-base leading-relaxed text-paper/85">{body}</p>
          </article>
        ))}
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight">Sample digest</h2>
          <a href="/pulse" className="inline-flex items-center gap-1 text-base text-pulse underline decoration-pulse/40 underline-offset-4">Open today&apos;s digest <ArrowUpRight {...ic} /></a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {samples.map((row) => (
            <article key={row.symbol} className="flex items-baseline justify-between gap-4 rounded-2xl border border-pulse/40 bg-panel p-5">
              <span className="text-base">{row.rank}. {row.symbol} <span className="text-muted">{row.pair}</span></span>
              <span className={`num inline-flex items-center gap-1 ${row.up ? "text-lime" : "text-pulse"}`}>
                {row.up ? <TrendingUp {...ic} /> : <TrendingDown {...ic} />}{row.change}
              </span>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
