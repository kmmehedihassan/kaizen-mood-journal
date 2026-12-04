// src/components/ChatDrawer.tsx
"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { currentMoodStore } from "@/lib/journal";
import type { MoodId } from "@/lib/moods";

type Suggestion = { label: string; href: string };
type Msg = { role: "user" | "assistant"; content: string; suggestions?: Suggestion[] };

const STARTERS = ["I'm feeling stressed", "Make me laugh 😂", "I need motivation", "Help me plan a calm evening"];
const LOCAL_KEY = "kaizen.chat.v1";

/** Inline **bold** for AI replies, rendered as React nodes (never as raw HTML). */
function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? <strong key={i}>{part.slice(2, -2)}</strong> : part
  );
}

/** Minimal, safe formatting for chat replies: paragraphs, bullet and numbered lists, bold. */
function RichText({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    blocks.push(
      <Tag key={blocks.length} className={`space-y-1 pl-5 ${list.ordered ? "list-decimal" : "list-disc"}`}>
        {list.items.map((it, i) => <li key={i}>{inline(it)}</li>)}
      </Tag>
    );
    list = null;
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = /^[-*•]\s+(.*)/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)/.exec(line);
    if (bullet || numbered) {
      const ordered = Boolean(numbered);
      if (list && list.ordered !== ordered) flush();
      list ??= { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
      continue;
    }
    flush();
    if (line) blocks.push(<p key={blocks.length}>{inline(line.replace(/^#+\s*/, ""))}</p>);
  }
  flush();
  return <div className="space-y-2">{blocks}</div>;
}

export function ChatDrawer() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [slow, setSlow] = useState(false);
  const sessionId = useRef("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Session + history: server history if a DB is configured, else this browser's copy.
  useEffect(() => {
    let id = localStorage.getItem("sessionId");
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem("sessionId", id);
    }
    sessionId.current = id;

    let local: Msg[] = [];
    try {
      local = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    } catch {}
    setMsgs(local);

    fetch(`/api/messages?sessionId=${id}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((history: Msg[]) => {
        if (Array.isArray(history) && history.length > local.length) setMsgs(history);
      })
      .catch(() => {});
  }, []);

  // Free AI can queue when busy: reassure after a few seconds instead of looking stuck.
  useEffect(() => {
    if (!pending) return setSlow(false);
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, [pending]);

  // Is the AI companion reachable? (Kept up to date by each reply that needed it.)
  useEffect(() => {
    if (!open || online !== null) return;
    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : { ai: false }))
      .then((s: { ai?: boolean }) => setOnline(Boolean(s.ai)))
      .catch(() => setOnline(false));
  }, [open, online]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(msgs.slice(-60)));
    } catch {}
  }, [msgs]);

  useEffect(() => {
    if (open) listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open, pending]);

  // ⌘K / Ctrl+K toggles chat, Esc closes it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const send = useCallback(
    async (text?: string) => {
      const content = (text ?? input).trim();
      if (!content || pending) return;
      const history = msgs.map(({ role, content }) => ({ role, content }));
      setMsgs((prev) => [...prev, { role: "user", content }]);
      setInput("");
      setPending(true);
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: sessionId.current, message: content, history }),
        });
        if (res.status === 429) {
          const { assistantMsg } = (await res.json().catch(() => ({}))) as { assistantMsg?: string };
          setMsgs((prev) => [...prev, { role: "assistant", content: assistantMsg ?? "Let's pause for a moment — try again shortly." }]);
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as {
          assistantMsg: string;
          route?: string | null;
          suggestions?: Suggestion[];
          mood?: MoodId | null;
          online?: boolean;
        };
        if (typeof data.online === "boolean") setOnline(data.online);
        setMsgs((prev) => [...prev, { role: "assistant", content: data.assistantMsg, suggestions: data.suggestions }]);
        if (data.mood) currentMoodStore.set(data.mood);
        if (data.route) setTimeout(() => router.push(data.route!), 900);
      } catch {
        setMsgs((prev) => [
          ...prev,
          { role: "assistant", content: "Hmm, I couldn't reach the server. Check your connection and try again in a moment." },
        ]);
      } finally {
        setPending(false);
      }
    },
    [input, msgs, pending, router]
  );

  const clear = async () => {
    setMsgs([]);
    fetch(`/api/messages?sessionId=${sessionId.current}`, { method: "DELETE" }).catch(() => {});
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="kaizen-chat"
        aria-label={open ? "Close chat" : "Open chat with Kaizen"}
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-50 grid h-12 w-12 text-xl sm:h-14 sm:w-14 sm:text-2xl md:bottom-5 md:right-5 place-items-center rounded-full bg-accent-ink text-surface-solid shadow-xl transition hover:scale-105 dark:bg-accent"
      >
        <span aria-hidden>{open ? "✕" : "💬"}</span>
      </button>

      {open && (
        <section
          id="kaizen-chat"
          role="dialog"
          aria-label="Chat with Kaizen"
          className="card animate-rise fixed bottom-[calc(8.5rem+env(safe-area-inset-bottom))] right-3 z-50 flex h-[min(34rem,calc(100dvh-13rem))] md:bottom-24 md:h-[min(34rem,calc(100dvh-8rem))] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden shadow-2xl sm:right-5"
          style={{ background: "var(--surface-solid)" }}
        >
          <header className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-accent-soft text-lg" aria-hidden>🌱</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Kaizen</p>
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <span
                  aria-hidden
                  className={`h-1.5 w-1.5 rounded-full ${
                    online === null ? "bg-muted" : online ? "bg-emerald-500 shadow-[0_0_0_3px] shadow-emerald-500/20" : "bg-amber-500"
                  }`}
                />
                {pending ? "thinking…" : online === false ? "Offline mode · built-in replies" : online ? "Online · AI companion" : "your 1% better companion"}
              </p>
            </div>
            {msgs.length > 0 && (
              <button type="button" onClick={clear} className="text-xs text-muted hover:text-ink">
                Clear
              </button>
            )}
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {msgs.length === 0 && (
              <div className="animate-rise space-y-3 text-center">
                <p className="pt-6 text-3xl" aria-hidden>👋</p>
                <p className="text-sm text-ink-2">Tell me how you&apos;re feeling, or try one of these:</p>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    m.role === "user" ? "rounded-br-md bg-accent-ink text-surface-solid dark:bg-accent dark:text-black" : "rounded-bl-md bg-surface-2 text-ink"
                  }`}
                >
                  {m.role === "assistant" ? <RichText text={m.content} /> : m.content}
                </div>
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.suggestions.map((s) => (
                      <Link key={s.href + s.label} href={s.href} className="chip hover:border-accent" onClick={() => setOpen(false)}>
                        {s.label} →
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {pending && (
              <div className="space-y-1.5">
                <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-surface-2 px-3.5 py-3" aria-label="Kaizen is typing">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
                {slow && <p className="animate-rise text-xs text-muted">Still thinking — the free AI is busy, one moment…</p>}
              </div>
            )}
          </div>

          {msgs.length < 2 && !pending && (
            <div className="flex gap-1.5 overflow-x-auto px-4 pb-2">
              {STARTERS.map((s) => (
                <button key={s} type="button" className="chip shrink-0 hover:border-accent" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            className="flex items-end gap-2 border-t border-line p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <textarea
              ref={inputRef}
              rows={1}
              className="input max-h-28 resize-none py-2 text-sm"
              placeholder="How are you, really?"
              value={input}
              maxLength={2000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              aria-label="Message"
            />
            <button type="submit" className="btn btn-primary h-10 px-4" disabled={!input.trim() || pending} aria-label="Send">
              <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </form>
        </section>
      )}
    </>
  );
}
