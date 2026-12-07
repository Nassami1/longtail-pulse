import type { Metadata } from "next";
import { BookOpen, FolderGit2, LayoutDashboard, Send } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "LongTail Pulse, daily Solana long tail digest",
  description: "Top 10 Solana long-tail movers every morning, with why-they-moved lines and ready-to-post copy. Powered by CoinGecko.",
  icons: { icon: "/favicon.ico" },
};

const GH = "https://github.com/Nassami1/longtail-pulse";
const TG = `https://t.me/${process.env.TELEGRAM_BOT_USERNAME ?? "LongTailPulseBot"}`;

const ic = { size: 16, strokeWidth: 2, "aria-hidden": true } as const;

function Header() {
  const btn = "inline-flex items-center gap-1.5 rounded-full border border-muted/80 px-3 py-1.5 text-sm text-paper transition hover:border-pulse hover:text-pulse";
  return (
    <header className="sticky top-0 z-10 border-b border-muted/60 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1909px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <img src="/logo.svg" alt="" width={28} height={28} />
          LongTail Pulse
        </a>
        <nav className="flex flex-wrap items-center gap-2">
          <a className={btn} href={GH}><FolderGit2 {...ic} />GitHub</a>
          <a className={btn} href="/docs"><BookOpen {...ic} />Docs</a>
          <a className={btn} href={TG} target="_blank" rel="noopener noreferrer"><Send {...ic} />Telegram Bot</a>
          <a className="inline-flex items-center gap-1.5 rounded-full bg-pulse px-3 py-1.5 text-sm font-semibold text-ink" href="/pulse"><LayoutDashboard {...ic} />Dashboard</a>
        </nav>
      </div>
    </header>
  );
}

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="mx-auto w-full max-w-[1909px] px-4 py-8 sm:px-6 lg:px-8">{children}</main>
        <footer className="mx-auto flex w-full max-w-[1909px] flex-wrap items-center gap-3 px-4 pb-10 text-sm text-muted sm:px-6 lg:px-8">
          <span>Data by CoinGecko</span>
          <a className="underline decoration-muted/70 underline-offset-2 hover:text-paper" href="https://brand.coingecko.com/resources/attribution-guide">attribution guide</a>
          <img src="/brands/coingecko-symbol.svg" alt="CoinGecko" width={20} height={20} />
          <img src="/brands/solana.svg" alt="Solana" width={20} height={20} />
          <span>Informational only, not financial advice.</span>
        </footer>
      </body>
    </html>
  );
}
