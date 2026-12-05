// src/app/api/reflect/route.ts
// POST { mood, intensity, note, tags } → a short, kind reflection on a journal entry.
// Journal content is sent only when the user presses "Reflect", and is not stored.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60; // room for an AI retry (the free Vercel plan allows up to 60s)

import { NextResponse } from "next/server";
import { complete } from "@/lib/llm";
import { isMoodId } from "@/lib/moods";
import { reflectOn } from "@/lib/companion";
import { clientKey, rateLimit } from "@/lib/rateLimit";

export async function POST(request: Request) {
  const limit = rateLimit(`reflect:${clientKey(request)}`, 10, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many reflections at once — try again in a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!isMoodId(body.mood)) return NextResponse.json({ error: "Unknown mood" }, { status: 400 });

  return NextResponse.json(await reflectOn({ ...body, mood: body.mood }, complete));
}
