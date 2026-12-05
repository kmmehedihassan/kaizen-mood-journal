// src/lib/companion.ts — Kaizen's conversational brain, shared by the API routes
// (server) and the static GitHub Pages build (browser). Pure logic: the caller
// passes in the AI `complete` function, so nothing here is server-only.
import type { ChatMessage, CompleteFn } from "@/lib/aiCore";
import { exec as navigate } from "@/tools/navigate";
import { detectMood, detectCategoryRequest } from "@/lib/sentiment";
import { MOOD_MAP, MOODS, pickBySeed, type MoodId } from "@/lib/moods";
import { CATEGORY_MAP, QUOTES } from "@/data/quotes";

export type Suggestion = { label: string; href: string };
/** `online` is set when the reply needed the AI: true if it answered, false if Kaizen fell back to built-ins. */
export type Reply = { assistantMsg: string; route?: string | null; suggestions?: Suggestion[]; mood?: MoodId | null; online?: boolean };

const GREET_RE = /^\s*(hi|hello|hey|yo|hiya|howdy|good (morning|afternoon|evening))\b[\s!.?]*$/i;
// Only treat a message as a mood report when it talks about the speaker's feelings,
// so "what's a good book?" isn't read as "I feel joyful".
const FEELING_RE = /\b(i'?m|i am|i feel|i'?ve been|feeling|feel|felt|i was|me|my|so|today|tonight|lately)\b/i;
const HELP_RE = /\b(help|what can you do|how does this work|features)\b/i;

const SYSTEM_PROMPT = `You are Kaizen, a warm, grounded companion inside a mood-journal web app.
Kaizen means "continuous improvement": you help people get 1% better, one small step at a time.
Style: concise (2-4 sentences), kind, practical, never preachy. Use at most one emoji. Plain text; light **bold** or a short list only when it truly helps.
You may suggest the app's features when relevant: the Journal (/journal) for daily check-ins,
the Mood Garden (/garden), Insights (/insights), guided Breathing (/breathe), and Quotes (/quotes).
You are not a therapist. If someone mentions self-harm or being in danger, respond with care and
encourage them to contact local emergency services or a crisis line immediately.`;

const CRISIS_RE = /\b(kill myself|suicid\w*|end my life|self[- ]?harm|hurt myself|want to die)\b/i;

function quoteFor(category: string, seed: string) {
  const pool = QUOTES.filter((q) => q.category === category);
  return pickBySeed(pool.length ? pool : QUOTES, seed);
}

/** Kaizen's reply to one chat message. `complete` is the AI to use (server or browser). */
export async function respond(message: string, history: ChatMessage[], seed: string, complete: CompleteFn): Promise<Reply> {
  // 0. Safety first.
  if (CRISIS_RE.test(message)) {
    return {
      assistantMsg:
        "I'm really glad you told me, and I'm sorry you're carrying this. You deserve support right now — please reach out to a local emergency number or a crisis line (in the US you can call or text 988; findahelpline.com lists lines worldwide). If you can, tell someone near you how you're feeling. 💙",
      suggestions: [{ label: "Breathe with me", href: "/breathe" }],
    };
  }

  // 1. Greeting.
  if (GREET_RE.test(message) && history.filter((m) => m.role === "user").length === 0) {
    return {
      assistantMsg:
        "👋 Hi, I'm Kaizen — your little companion for getting 1% better each day. Tell me how you're feeling, ask for a quote (\"make me laugh\", \"I need motivation\"), or just chat.",
      suggestions: [
        { label: "Check in", href: "/journal" },
        { label: "See my garden", href: "/garden" },
      ],
    };
  }

  // 2. Help.
  if (HELP_RE.test(message) && message.length < 60) {
    return {
      assistantMsg:
        "Here's what I can do: 🌱 log your mood in the Journal, grow a Mood Garden from your check-ins, show Insights on what lifts you up, guide a breathing exercise, and find quotes that fit how you feel. Try telling me \"I'm a bit anxious\" or \"tell me a joke\".",
      suggestions: [
        { label: "Journal", href: "/journal" },
        { label: "Insights", href: "/insights" },
        { label: "Breathe", href: "/breathe" },
      ],
    };
  }

  // 3. Explicit quote request → navigate.
  const category = detectCategoryRequest(message);
  if (category) {
    const meta = CATEGORY_MAP[category];
    const q = quoteFor(category, seed + message);
    return {
      assistantMsg: `${meta.emoji} Here's one to start: “${q.text}” — ${q.author}. Taking you to more ${meta.label.toLowerCase()} quotes…`,
      route: navigate({ target: category }).route,
    };
  }

  // 4. A feeling we can recognise → empathetic, structured help.
  const detected = detectMood(message);
  if (detected.mood && detected.confidence >= 0.45 && message.length < 280 && FEELING_RE.test(message)) {
    const mood = MOOD_MAP[detected.mood];
    const q = quoteFor(mood.categories[0], seed + message);
    const action = pickBySeed(mood.actions, message);

    // Let the LLM personalise, but keep the structured extras either way.
    const ai = await complete(
      [
        { role: "system", content: SYSTEM_PROMPT },
        ...history,
        {
          role: "user",
          content: `${message}\n\n(Context for you: the user seems ${mood.label.toLowerCase()}. Respond empathetically in 2-3 sentences and gently suggest this tiny step: "${action}")`,
        },
      ],
      { maxTokens: 180 }
    );

    const suggestions: Suggestion[] = [];
    if (mood.helper) suggestions.push(mood.helper);
    suggestions.push({ label: `Log “${mood.label}”`, href: `/journal?mood=${mood.id}` });
    suggestions.push({ label: `${CATEGORY_MAP[mood.categories[0]].label} quotes`, href: `/quotes/${mood.categories[0]}` });

    return {
      assistantMsg: `${ai ?? `${mood.emoji} ${mood.note} A tiny step that might help: ${action}`}\n\n“${q.text}” — ${q.author}`,
      suggestions,
      mood: mood.id,
      online: Boolean(ai),
    };
  }

  // 5. Open conversation.
  const ai = await complete([{ role: "system", content: SYSTEM_PROMPT }, ...history, { role: "user", content: message }]);
  if (ai) return { assistantMsg: ai, online: true };

  // 6. No AI configured / reachable — still be useful.
  const q = pickBySeed(QUOTES, seed + message);
  return {
    assistantMsg: `I'm running in offline mode right now, so my small talk is limited — but here's something to sit with: “${q.text}” — ${q.author}. You can tell me how you feel (e.g. "I'm tired") and I'll suggest something that helps.`,
    suggestions: MOODS.slice(0, 3).map((m) => ({ label: `${m.emoji} I feel ${m.label.toLowerCase()}`, href: `/journal?mood=${m.id}` })),
    online: false,
  };
}

export type ReflectInput = { mood: MoodId; intensity?: unknown; note?: unknown; tags?: unknown };
export type Reflection = { reflection: string; source: "ai" | "builtin" };

/** A short, kind reflection on one journal entry (AI if available, thoughtful built-in otherwise). */
export async function reflectOn(input: ReflectInput, complete: CompleteFn): Promise<Reflection> {
  const mood = MOOD_MAP[input.mood];
  const intensity = Math.min(5, Math.max(1, Number(input.intensity) || 3));
  const note = typeof input.note === "string" ? input.note.slice(0, 1500) : "";
  const tags = Array.isArray(input.tags) ? input.tags.filter((t) => typeof t === "string").slice(0, 10).join(", ") : "";

  const ai = await complete(
    [
      {
        role: "system",
        content:
          "You are Kaizen, a kind journaling companion. Given a journal entry, write a reflection of at most 3 short sentences: " +
          "1) acknowledge the feeling specifically, 2) offer one gentle reframe or insight, 3) suggest ONE tiny action (under 2 minutes). " +
          "No headings, no lists, no diagnosis. Plain text.",
      },
      {
        role: "user",
        content: `Mood: ${mood.label} (intensity ${intensity}/5)\nTags: ${tags || "none"}\nEntry: ${note || "(no note)"}`,
      },
    ],
    { maxTokens: 160, temperature: 0.6 }
  );

  if (ai) return { reflection: ai, source: "ai" };

  // Thoughtful built-in fallback.
  const seed = `${mood.id}${note}`;
  const action = pickBySeed(mood.actions, seed);
  const quotePool = QUOTES.filter((q) => q.category === mood.categories[0]);
  const quote = pickBySeed(quotePool, seed);
  const intensityWord = intensity >= 4 ? "strongly" : intensity <= 2 ? "a little" : "noticeably";
  const reflection =
    mood.valence >= 1
      ? `You're feeling ${intensityWord} ${mood.label.toLowerCase()} — worth pausing to notice what helped create that. ${action} “${quote.text}” — ${quote.author}`
      : `Feeling ${intensityWord} ${mood.label.toLowerCase()} is valid, and naming it is already a step forward. ${action} “${quote.text}” — ${quote.author}`;
  return { reflection, source: "builtin" };
}
