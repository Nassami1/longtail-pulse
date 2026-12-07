import { Clock, Database, Image, KeyRound, Megaphone, ScanSearch, Send, Sigma, Tag, TextSearch } from "lucide-react";

const ic = { size: 16, strokeWidth: 2, "aria-hidden": true } as const;
const box = "rounded-2xl border border-pulse/40 bg-panel p-5 sm:p-6";
const heading = "flex items-center gap-2 text-2xl font-bold tracking-tight";
const copy = "mt-3 max-w-prose text-base leading-relaxed text-paper/85";

const steps = [
  { icon: ScanSearch, title: "Scan", text: "Rank Solana onchain pools based on the absolute 24 hour change multiplied by volume." },
  { icon: TextSearch, title: "Explain", text: "Provide a single line for each token explaining the reason for its movement, with references to the specific CoinGecko data fields used." },
  { icon: Megaphone, title: "Publish", text: "Generate a post for X or Telegram, accompanied by an image of the card." },
];

export default function Docs() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(17rem,22rem)_minmax(0,1fr)] xl:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]">
      <aside className="order-2 flex flex-col gap-4 lg:order-1">
        {steps.map(({ icon: Icon, title, text }) => (
          <article key={title} className={box}>
            <h2 className={heading}><Icon {...ic} className="text-pulse" />{title}</h2>
            <p className={copy}>{text}</p>
          </article>
        ))}
      </aside>
      <div className="order-1 grid min-w-0 gap-4 sm:grid-cols-2 lg:order-2 lg:grid-cols-1 xl:grid-cols-2">
      <header className={`${box} sm:col-span-2 lg:col-span-1 xl:col-span-2`}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pulse">Reference</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">Docs</h1>
        <p className={copy}>How the daily digest is built, cited, and published.</p>
      </header>
      <section className={box}>
        <h2 className={heading}><Database {...ic} />Data sources</h2>
        <p className={copy}>CoinGecko Pro Onchain API, with network id solana. The digest reads trending pools, new pools, and daily candles. Every figure carries an endpoint, a fetch time, and a raw snippet citation.</p>
        <p className={copy}>Premium strip: Solana leg from the onchain token endpoint for each Solana mint, global leg from coins markets for BTC and the underlying equities (RWA endpoint returns rwa not found, so markets is the reference). Premium is (Solana minus global) divided by global.</p>
      </section>
      <section className={box}>
        <h2 className={heading}><Sigma {...ic} />Methodology</h2>
        <p className={copy}>Rank movers by the absolute 24 hour percent change multiplied by 24 hour volume, then keep the top 10. The why it moved line uses only candle direction, trade mix, and the trending or insight flags. It does not invent reasons, predict prices, or assign grades.</p>
      </section>
      <section className={box}>
        <h2 className={heading}><Tag {...ic} />Custom symbol</h2>
        <p className={copy}>The dashboard can add one extra symbol as rank 11. It uses the same card, citation, and copy post path as the ranked ten. With live mode and a CoinGecko key, the server searches Solana onchain pools and keeps a row only when the base token symbol matches. Replay mode quotes BONK, WOJAK, and JTO from the fixtures. JTO is not in the ranked ten, so it can be pinned as the 11th. Anything else is added as an unquoted watch. The why line says no pool fields matched, and the post does not invent a price or a percent move.</p>
      </section>
      <section className={box}>
        <h2 className={heading}><Image {...ic} />Post cards</h2>
        <p className={copy}>Each row shows a token logo only when a file exists for that symbol, or when that same CoinGecko token includes an official image URL. Anything else is flagged Logo missing on the row and on the card. The card does not substitute another mark.</p>
        <p className={copy}>Copy post copies the text and renders a flat PNG. Share on X opens the Twitter composer with that same text filled in. The project does not post on your behalf. The image is drawn by Next.js on the Edge runtime, which is already included with Next.js. No image model API and no extra key. A flat swell sits along the bottom of the card.</p>
      </section>
      <section className={box}>
        <h2 className={heading}><Send {...ic} />Telegram</h2>
        <p className={copy}>Put the bot token from BotFather in the server environment file, never in source. The bot username is only the public name used in links. The check command calls Telegram and prints status fields, not the token. For local development, run the app and then the bot command. It polls for updates and forwards them to the webhook route. Start explains the bot. Pulse returns today&apos;s top 5 plus the digest link. A public webhook needs the base URL to be an https origin. Telegram cannot call localhost.</p>
      </section>
      <section className={box}>
        <h2 className={heading}><KeyRound {...ic} />API key hygiene</h2>
        <p className={copy}>The CoinGecko key lives on the server only, in the Pro request header. It is never shipped to the browser or returned by any API.</p>
      </section>
      <section className={box}>
        <h2 className={heading}><Clock {...ic} />Cron</h2>
        <p className={copy}>Vercel runs the pulse job at 07:00 UTC. The request must carry the cron secret. The job writes one JSON file per day and keeps the last 30 days.</p>
      </section>
      <p className="px-1 text-base text-muted">Data by <a className="underline" href="https://brand.coingecko.com/resources/attribution-guide">CoinGecko</a>. Informational only, not financial advice.</p>
      </div>
    </div>
  );
}
