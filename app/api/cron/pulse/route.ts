import { NextResponse } from "next/server";
import { buildDigest } from "@/lib/pulse";
import { writeDigest } from "@/lib/store";

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const digest = await buildDigest();
  await writeDigest(digest.date, digest);
  return NextResponse.json({ ok: true, date: digest.date, count: digest.items.length });
}
