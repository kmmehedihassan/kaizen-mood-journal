// src/lib/llm.ts
import "server-only";

import { SITE_URL } from "@/lib/site";

// One small interface over the providers this project has used. The first one
// configured wins and the next is tried if it fails. With no keys at all, Kaizen
// still runs "online" through Pollinations' free, keyless endpoint (opt out with
// FREE_AI=off). If every provider fails, callers get `null` and fall back to
// Kaizen's built-in, rule-based responses.

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

interface Provider {
  name: string;
  enabled: () => boolean;
  url: () => string;
  key: () => string | undefined;
  model: () => string;
  headers?: () => Record<string, string>;
  /** Extra attempts after a failure (free endpoints occasionally drop a request). */
  retries?: number;
}

const PROVIDERS: Provider[] = [
  {
    name: "huggingface",
    enabled: () => Boolean(process.env.HF_API_KEY),
    url: () => "https://router.huggingface.co/v1/chat/completions",
    key: () => process.env.HF_API_KEY,
    model: () => process.env.HF_MODEL || "deepseek-ai/DeepSeek-V3-0324:together",
  },
  {
    name: "openai",
    enabled: () => Boolean(process.env.OPENAI_API_KEY),
    url: () => `${process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"}/chat/completions`,
    key: () => process.env.OPENAI_API_KEY,
    model: () => process.env.OPENAI_MODEL || "gpt-4o-mini",
  },
  {
    name: "ollama",
    enabled: () => Boolean(process.env.OLLAMA_HOST),
    url: () => `${process.env.OLLAMA_HOST}/v1/chat/completions`,
    key: () => undefined,
    model: () => process.env.OLLAMA_MODEL || "llama3.2",
  },
  {
    // Free, no account or key needed. Always last, so any configured key wins.
    name: "pollinations",
    enabled: () => !/^(off|false|0|no)$/i.test(process.env.FREE_AI ?? ""),
    url: () => process.env.FREE_AI_URL || "https://text.pollinations.ai/openai",
    key: () => undefined,
    model: () => process.env.FREE_AI_MODEL || "openai",
    headers: () => ({ Referer: SITE_URL }),
    retries: 1,
  },
];

export function aiAvailable() {
  return PROVIDERS.some((p) => p.enabled());
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** How long a busy provider asked us to wait (Retry-After header or "retry after Ns" text), capped. */
function retryDelayMs(res: Response, body: string) {
  const header = Number(res.headers.get("retry-after"));
  const fromText = Number(/retry after (\d+)\s*s/i.exec(body)?.[1]);
  const secs = Number.isFinite(header) && header > 0 ? header : Number.isFinite(fromText) && fromText > 0 ? fromText : 2;
  return Math.min(secs, 8) * 1000;
}

export async function complete(
  messages: ChatMessage[],
  opts: { maxTokens?: number; temperature?: number; timeoutMs?: number } = {}
): Promise<string | null> {
  const attempts = PROVIDERS.filter((x) => x.enabled()).flatMap((p) => Array<Provider>(1 + (p.retries ?? 0)).fill(p));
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
