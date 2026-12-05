// src/app/api/chat/route.ts
// Kaizen's agentic chat:
//   1. greet on first contact
//   2. explicit quote requests  → navigate tool (client redirects)
//   3. feelings ("I'm stressed") → empathetic reply + matched quote + tiny action + helpful links
//   4. everything else           → LLM (HF / OpenAI / Ollama / free Pollinations) with recent history
//   5. no LLM available          → friendly built-in fallback, never a dead end
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60; // room for an AI retry (the free Vercel plan allows up to 60s)

import { NextResponse } from "next/server";
import { db, safeDb } from "@/lib/prisma";
import { complete, type ChatMessage } from "@/lib/llm";
import { respond } from "@/lib/companion";
import { clientKey, rateLimit } from "@/lib/rateLimit";

async function save(sessionId: string, role: "user" | "assistant", content: string) {
  await safeDb(async () => {
    await db.session.upsert({ where: { id: sessionId }, update: {}, create: { id: sessionId } });
    await db.message.create({ data: { sessionId, role, content } });
  }, null);
}

export async function POST(request: Request) {
  const limit = rateLimit(`chat:${clientKey(request)}`, 20, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { assistantMsg: "You're sending messages faster than I can think 🌱 — give me a few seconds and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }
  let body: { sessionId?: unknown; message?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const sessionId = typeof body.sessionId === "string" && /^[a-zA-Z0-9-]{8,64}$/.test(body.sessionId) ? body.sessionId : null;
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
  if (!sessionId || !message) {
    return NextResponse.json({ error: "sessionId and message are required" }, { status: 400 });
  }

  // Client-held history keeps the chat working even without a database.
  const clientHistory: ChatMessage[] = Array.isArray(body.history)
    ? (body.history as { role?: unknown; content?: unknown }[])
        .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
        .slice(-12)
        .map((m) => ({ role: m.role as "user" | "assistant", content: String(m.content).slice(0, 2000) }))
    : [];

  await save(sessionId, "user", message);
  const reply = await respond(message, clientHistory, sessionId, complete);
  await save(sessionId, "assistant", reply.assistantMsg);
  return NextResponse.json(reply);
}
