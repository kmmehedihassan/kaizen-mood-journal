// src/lib/llm.ts
import "server-only";

import { SITE_URL } from "@/lib/site";
import { completeWith, POLLINATIONS_URL, type CompleteOptions, type ChatMessage, type Provider } from "@/lib/aiCore";

export type { ChatMessage } from "@/lib/aiCore";

// One small interface over the providers this project has used. The first one
// configured wins and the next is tried if it fails. With no keys at all, Kaizen
// still runs "online" through Pollinations' free, keyless endpoint (opt out with
// FREE_AI=off). If every provider fails, callers get `null` and fall back to
// Kaizen's built-in, rule-based responses.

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
    url: () => process.env.FREE_AI_URL || POLLINATIONS_URL,
    key: () => undefined,
    model: () => process.env.FREE_AI_MODEL || "openai",
    headers: () => ({ Referer: SITE_URL }),
    retries: 1,
  },
];

export function aiAvailable() {
  return PROVIDERS.some((p) => p.enabled());
}

export function complete(messages: ChatMessage[], opts?: CompleteOptions) {
  return completeWith(PROVIDERS, messages, opts);
}
