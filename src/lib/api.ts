// src/lib/api.ts — how the UI talks to Kaizen's "backend".
// On a server host (Vercel, Netlify, Render…) this calls the API routes, which use
// your AI key or the free keyless AI. In the static GitHub Pages build there is no
// server: the same logic runs here in the browser with the built-in replies
// (free AI services block keyless browser calls, and a key in a public page would leak).
import type { ChatMessage, CompleteFn } from "@/lib/aiCore";
import type { Reflection, ReflectInput, Reply } from "@/lib/companion";

export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

/** The static build has no AI: every request takes the built-in path. */
const noAi: CompleteFn = async () => null;

export type ChatResult = { ok: true; reply: Reply } | { ok: false; status: number; message?: string };

export async function sendChat(sessionId: string, message: string, history: ChatMessage[]): Promise<ChatResult> {
  if (IS_STATIC) {
    const { respond } = await import("@/lib/companion");
    return { ok: true, reply: await respond(message.slice(0, 2000), history.slice(-12), sessionId, noAi) };
  }
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, message, history }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { assistantMsg?: string };
    return { ok: false, status: res.status, message: data.assistantMsg };
  }
  return { ok: true, reply: (await res.json()) as Reply };
}

export async function requestReflection(input: ReflectInput): Promise<Reflection> {
  if (IS_STATIC) {
    const { reflectOn } = await import("@/lib/companion");
    return reflectOn(input, noAi);
  }
  const res = await fetch("/api/reflect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(String(res.status));
  return (await res.json()) as Reflection;
}

/** Whether an AI provider is configured (never, in the static build). */
export async function aiStatus(): Promise<boolean> {
  if (IS_STATIC) return false;
  const res = await fetch("/api/status");
  if (!res.ok) return false;
  return Boolean(((await res.json()) as { ai?: boolean }).ai);
}

/** Server-stored chat history (only when a database is configured; never in the static build). */
export async function loadServerHistory(sessionId: string): Promise<{ role: "user" | "assistant"; content: string }[]> {
  if (IS_STATIC) return [];
  const res = await fetch(`/api/messages?sessionId=${sessionId}`);
  const data = res.ok ? await res.json() : [];
  return Array.isArray(data) ? data : [];
}

export function clearServerHistory(sessionId: string) {
  if (IS_STATIC) return;
  fetch(`/api/messages?sessionId=${sessionId}`, { method: "DELETE" }).catch(() => {});
}
