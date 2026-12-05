// src/lib/aiCore.ts — the AI provider loop and types, kept free of server-only
// imports so shared code (src/lib/companion.ts) can use the types anywhere.

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export interface Provider {
  name: string;
  enabled: () => boolean;
  url: () => string;
  key: () => string | undefined;
  model: () => string;
  headers?: () => Record<string, string>;
  /** Extra attempts after a failure (free endpoints occasionally drop a request). */
  retries?: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** How long a busy provider asked us to wait (Retry-After header or "retry after Ns" text), capped. */
function retryDelayMs(res: Response, body: string) {
  const header = Number(res.headers.get("retry-after"));
  const fromText = Number(/retry after (\d+)\s*s/i.exec(body)?.[1]);
  const secs = Number.isFinite(header) && header > 0 ? header : Number.isFinite(fromText) && fromText > 0 ? fromText : 2;
  return Math.min(secs, 8) * 1000;
}

export type CompleteOptions = { maxTokens?: number; temperature?: number; timeoutMs?: number };
/** Anything that turns a conversation into a reply, or `null` when no AI could answer. */
export type CompleteFn = (messages: ChatMessage[], opts?: CompleteOptions) => Promise<string | null>;

/** Try each enabled provider in order (with its retries); `null` if all fail. */
export async function completeWith(
  providers: Provider[],
  messages: ChatMessage[],
  opts: CompleteOptions = {}
): Promise<string | null> {
  const attempts = providers.filter((x) => x.enabled()).flatMap((p) => Array<Provider>(1 + (p.retries ?? 0)).fill(p));
  let waitMs = 0;
  for (const [i, p] of attempts.entries()) {
    if (waitMs && attempts[i - 1] === p) await sleep(waitMs);
    waitMs = 0;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 15000);
    try {
      const key = p.key();
      const res = await fetch(p.url(), {
        method: "POST",
        signal: controller.signal,
        headers: {
          "content-type": "application/json",
          ...(key ? { Authorization: `Bearer ${key}` } : {}),
          ...p.headers?.(),
        },
        body: JSON.stringify({
          model: p.model(),
          messages,
          temperature: opts.temperature ?? 0.7,
          max_tokens: opts.maxTokens ?? 300,
          stream: false,
        }),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        if (res.status === 429 || res.status >= 500) waitMs = retryDelayMs(res, text);
        throw new Error(`${res.status} ${text.slice(0, 200)}`);
      }
      const data = await res.json();
      const content: string = data?.choices?.[0]?.message?.content ?? "";
      // Reasoning models sometimes emit <think>…</think>; never show that to users.
      const clean = content.replace(/<think>[\s\S]*?<\/think>\s*/g, "").trim();
      if (clean) return clean;
      throw new Error("empty completion");
    } catch (e) {
      console.error(`[llm:${p.name}]`, e instanceof Error ? e.message : e);
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

/** Pollinations' free, keyless, CORS-enabled endpoint. */
export const POLLINATIONS_URL = "https://text.pollinations.ai/openai";
