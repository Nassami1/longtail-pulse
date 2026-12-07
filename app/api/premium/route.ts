import { NextResponse } from "next/server";
import { buildPremium } from "@/lib/premium";

export async function GET() {
  return NextResponse.json(await buildPremium());
}
