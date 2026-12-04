// src/app/api/status/route.ts — lets the UI show whether the AI companion is online.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { aiAvailable } from "@/lib/llm";
import { hasDb } from "@/lib/prisma";

export function GET() {
  return NextResponse.json({ ai: aiAvailable(), db: hasDb }, { headers: { "Cache-Control": "no-store" } });
}
