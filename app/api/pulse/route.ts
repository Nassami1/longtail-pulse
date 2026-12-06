import { NextResponse } from "next/server";
import { buildDigest } from "@/lib/pulse";
import { readDigest } from "@/lib/store";

export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  const saved = await readDigest(date);
  if (saved) return NextResponse.json(saved);
  if (date !== new Date().toISOString().slice(0, 10)) return NextResponse.json({ error: "no digest for date" }, { status: 404 });
  const digest = await buildDigest(); // never includes the API key
  return NextResponse.json(digest);
}
