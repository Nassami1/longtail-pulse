import { NextResponse } from "next/server";
import { replyText, sendTelegram } from "@/lib/telegram";

export async function GET() {
  // Lets Vercel/operators confirm the webhook route is deployed without sending anything.
  return NextResponse.json({ ok: true, path: "/api/telegram/webhook" });
}

// POST /api/telegram/webhook — /start explains, /pulse returns today's top 5 + link.
export async function POST(req: Request) {
  const update = await req.json().catch(() => ({}));
  const msg = update?.message;
  const chatId = msg?.chat?.id;
  if (!chatId) return NextResponse.json({ ok: true, delivered: false });
  const text = await replyText(typeof msg.text === "string" ? msg.text : "");
  const sent = await sendTelegram(chatId, text);
  return NextResponse.json({ ok: true, delivered: sent.ok });
}
