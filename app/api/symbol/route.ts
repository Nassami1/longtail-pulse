import { NextResponse } from "next/server";
import { lookupSymbol } from "@/lib/pulse";

export async function GET(req: Request) {
  const symbol = new URL(req.url).searchParams.get("symbol") ?? "";
  try {
    return NextResponse.json(await lookupSymbol(symbol));
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "lookup failed";
    const status = msg.startsWith("symbol") ? 400 : 502;
    return NextResponse.json({ error: msg }, { status });
  }
}
