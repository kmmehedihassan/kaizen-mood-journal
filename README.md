<div align="center">

# 🌱 Kaizen

### A private, AI-assisted mood journal. Get 1% better every day.

Check in with how you feel, get kind words and one tiny step, and watch your days grow into a **Mood Garden**.

[![Live demo](https://img.shields.io/badge/Live_demo-kaizen--quote--website7.vercel.app-2f7d5b?style=for-the-badge&logo=vercel&logoColor=white)](https://kaizen-quote-website7.vercel.app)

[![CI](https://github.com/kmmehedihassan/kaizen-mood-journal/actions/workflows/ci.yml/badge.svg)](https://github.com/kmmehedihassan/kaizen-mood-journal/actions/workflows/ci.yml)
![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)
![Hosting: $0](https://img.shields.io/badge/hosting-%240-2f7d5b)

<a href="https://kaizen-quote-website7.vercel.app"><img src="docs/screenshots/home.webp" alt="Kaizen home page: a mood picker next to a Today panel with streak, days tended and growth" width="100%"></a>

**[Try it live](https://kaizen-quote-website7.vercel.app)** · [Features](#feature-tour) · [Deploy free](#deploy-for-free) · [Run locally](#run-it-locally)

</div>

---

## ✨ Why Kaizen?

*Kaizen* (改善) is the Japanese practice of continuous improvement. Get just 1% better each day and in a year
you're **37×** further along. Kaizen turns that idea into a gentle daily habit:

- **10-second check-ins.** Pick a mood and get an empathetic note, three tiny actions and a matching quote.
- **Your days, visualised.** Every check-in plants a flower in your Mood Garden.
- **Patterns you can act on.** See which days, habits and tags lift you up or drain you.
- **An AI companion** that answers with care, suggests one small step and links you to the right tool.
- **Private by default.** Your journal never leaves your browser. No sign-up.
- **Free to run.** Deploys at $0 with zero configuration.

---

<a id="feature-tour"></a>

## 🖼️ Feature tour

### 😌 Instant check-in
Pick one of 9 moods. Kaizen meets you there with a kind note, three "1% actions" (each under two minutes) you can
tick off, and a quote that fits. The whole app's colour gently shifts to match your mood.

<img src="docs/screenshots/checkin.webp" alt="Check-in: Joyful selected, with a note, three tiny actions and a gratitude quote" width="100%">

### 📓 Journal
Mood, intensity, a note, tags and a gratitude line, with rotating writing prompts. While you type, Kaizen
**suggests a mood from your words**. Search, filter, edit, and ask for a short **✨ AI reflection** on any entry.

<img src="docs/screenshots/journal.webp" alt="Journal: entry form with prompts and tags beside a searchable timeline" width="100%">

### 🌷 Mood Garden
Each check-in grows a generative flower: petals and colour come from the mood, size from intensity, and hard
days droop a little. Plus a weekly **mood weather** forecast and a six-month **year in pixels**.

<img src="docs/screenshots/garden.webp" alt="Mood Garden: five weeks of colourful generative flowers and this week's weather" width="100%">

### 📈 Insights
Streaks, Kaizen growth (1.01ⁿ), a 30-day mood trend, your mood mix, weekly rhythm, a gratitude wall, and the part
people love most: **which tags lift you and which drain you**.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/insights.webp" alt="Insights: streak cards and the 30-day mood trend"></td>
    <td width="50%"><img src="docs/screenshots/insights-patterns.webp" alt="Insights: mood mix, weekly rhythm, and tags that lift or drain you"></td>
  </tr>
</table>

### 🤖 AI companion
Press `⌘K` / `Ctrl+K` anywhere. Kaizen recognises feelings, replies with empathy and one tiny step, suggests the
right tool, and chats freely about anything else. It runs **online for free** (no key needed) and shows whether
it is online. Messages about self-harm always get a crisis-support response.

<img src="docs/screenshots/chat.webp" alt="Chat: Kaizen replies to exam stress with a grounding exercise, a quote and quick links" width="100%">

### 🫧 Breathe and 💬 Quotes
Guided box, 4-7-8 and coherent breathing with an animated orb. And 55+ curated quotes in 7 collections you can
search, save, **read aloud**, share, or **download as an image**.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/breathe.webp" alt="Breathe: the orb expanding during box breathing"></td>
    <td width="50%"><img src="docs/screenshots/quotes.webp" alt="Quotes: collections with search, shuffle and surprise me"></td>
  </tr>
</table>

### 📱 Made for your phone, light or dark
An app-style tab bar, installable to your home screen, light/dark/system themes, keyboard accessible, and
respectful of reduced motion.

<img src="docs/screenshots/mobile.webp" alt="Four phone screens: home, Mood Garden in dark mode, insights, and Breathe in dark mode" width="100%">

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/garden-dark.webp" alt="Mood Garden in dark mode"></td>
    <td width="50%"><img src="docs/screenshots/insights-dark.webp" alt="Insights in dark mode"></td>
  </tr>
</table>

<details>
<summary><b>All features at a glance</b></summary>


| | |
|---|---|
| **😌 Instant check-in** (home) | Pick one of 9 moods → an empathetic note, three ≤2-minute "1% actions" you can tick off, and a matched quote. |
| **📓 Journal** (`/journal`) | Mood + intensity + note + tags + a gratitude line. Rotating writing prompts. While you type, Kaizen **suggests a mood from your words** (local sentiment detection). Edit or delete entries; search & filter your timeline. |
| **✨ AI reflections** | One click asks the AI for a short, kind reflection on an entry (with a thoughtful built-in fallback when no AI is configured). |
| **🌷 Mood Garden** (`/garden`) | Each check-in plants a generative SVG flower: petal count and colour come from the mood, size from intensity, and hard days droop a little. Includes a **mood weather** forecast for the week and a six-month **year-in-pixels** view. |
| **📈 Insights** (`/insights`) | Streaks, "Kaizen growth" (1.01ⁿ), a 30-day mood trend with hover tooltips, mood mix, weekly rhythm, **which tags lift or drain you**, and a gratitude wall. Export, import or clear your data. |
| **🫧 Breathe** (`/breathe`) | Guided box, 4-7-8 and coherent breathing with an animated orb, progress ring and haptics on mobile. |
| **💬 Quotes** (`/quotes`) | 55+ curated quotes in 7 collections (motivational, romantic, funny, calm, resilience, gratitude, wisdom). Search, shuffle, "surprise me", save favourites, **read aloud**, share, or **download as an image**. |
| **🤖 Chat companion** | `⌘K` / `Ctrl+K` anywhere. Greets you, routes quote requests, answers feelings with empathy, a tiny step, a quote and quick links, and chats freely through an LLM. Includes a crisis-safety response. |
| **🎨 Living theme** | The app's colour gently shifts to match your latest mood. Light/dark/system theme, mobile-first with an app-style bottom tab bar on phones, keyboard accessible, and respects reduced motion. |
| **📲 Installable** | Add Kaizen to your home screen or desktop as an app, with shortcuts to check-in, Breathe and Garden. |

</details>

### 🔒 Privacy by design
Journal entries, favourites and streaks live **only in your browser's localStorage**. Nothing is
sent anywhere unless you press **Reflect** (sends that one entry to the AI provider, not stored) or use chat
(messages go to the AI provider in use: your configured key, or the free Pollinations endpoint by default).

### ⚙️ Works with zero configuration
- **No database?** Quotes come from the built-in library (`src/data/quotes.ts`), and chat history is kept in the browser.
- **No AI key?** Chat and reflections still run **online** through [Pollinations](https://pollinations.ai)' free, keyless AI endpoint. If it is busy or unreachable, Kaizen falls back to rule-based responses built from the mood model. Set `FREE_AI=off` to disable it.
- **Database configured?** Chat sessions are persisted, and any extra quotes in the `Quote` table are merged into the library.

---

<a id="deploy-for-free"></a>

## 🚀 Deploy for free

Two free options. Both cost $0 and need no credit card.

| | **Vercel Hobby** (recommended) | **GitHub Pages** |
|---|---|---|
| Cost | Free for personal, non-commercial use | Free for public repos |
| Account needed | Vercel (sign in with GitHub) | None beyond GitHub |
| Journal, garden, insights, breathing, quotes | ✅ | ✅ |
| AI chat & reflections | ✅ online (free keyless AI, or your own key) | Built-in replies only (offline mode) |
| Chat history in a database | ✅ optional | — |
| Address | `your-project.vercel.app` | `<user>.github.io/kaizen-mood-journal` |

Why the difference: a static host has no server. The free keyless AI only accepts requests from
servers, and putting an AI key into a public static page would let anyone copy and spend it.

### Option A: Vercel Hobby (online AI)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkmmehedihassan%2Fkaizen-mood-journal&project-name=kaizen-mood-journal)

1. Sign up at [vercel.com](https://vercel.com/signup) with GitHub and choose the **Hobby** plan (free; no card).
   Don't start a Pro trial.
2. Click **Deploy with Vercel** (or import the repo at [vercel.com/new](https://vercel.com/new)), leave every
   environment variable empty and press **Deploy**. Vercel runs `npm run vercel-build`, which builds without a
   database and only syncs the schema when `DATABASE_URL` is set. A paused free database never fails a deploy.
3. Optionally add free extras in **Project → Settings → Environment Variables**, then redeploy (the default free
   AI is shared and can take ~10s when busy; a free key of your own is faster and more reliable):

| Extra | Free option | Variables |
|---|---|---|
| AI chat & reflections | [Hugging Face](https://huggingface.co/settings/tokens) free monthly credits | `HF_API_KEY` (+ optional `HF_MODEL`) |
| AI chat & reflections | [Groq](https://console.groq.com/keys) free tier (OpenAI-compatible) | `OPENAI_API_KEY`, `OPENAI_BASE_URL="https://api.groq.com/openai/v1"`, `OPENAI_MODEL="llama-3.3-70b-versatile"` |
| Chat history + your own quotes | [Neon](https://neon.tech) or [Supabase](https://supabase.com) free Postgres | `DATABASE_URL` (+ optional `DIRECT_URL`) |
| Correct links in sitemap/previews | — | `NEXT_PUBLIC_SITE_URL` (auto-detected on Vercel) |

Netlify and Render's free tiers also run Next.js with API routes: use `npm run vercel-build` as the build
command and `npm start` to serve.

### Option B: GitHub Pages (no extra account)

1. In the repo, open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Open **Actions → Deploy to GitHub Pages → Run workflow** (after that, every push to `main` redeploys).
3. Your site is live at `https://<user>.github.io/kaizen-mood-journal/`.

The workflow (`.github/workflows/pages.yml`) runs `npm run static-build`, which exports a plain static site to
`out/`. You can upload that folder to any static host (Cloudflare Pages, Netlify Drop, …).

---

<a id="run-it-locally"></a>

## 💻 Run it locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. That's it. Everything works out of the box.

### Optional environment variables (`.env.local`)

Copy `.env.example` to `.env.local`. Never commit real secrets; `.env*` files are git-ignored.

```env
# AI provider: the first one configured is used, and the next is tried if it fails
HF_API_KEY=hf_...
HF_MODEL="deepseek-ai/DeepSeek-V3-0324:together"
OPENAI_API_KEY=sk-...
OPENAI_MODEL="gpt-4o-mini"           # optional; OPENAI_BASE_URL is also supported
OLLAMA_HOST="http://localhost:11434"
OLLAMA_MODEL="llama3.2"

# Database (chat persistence + custom quotes)
DATABASE_URL="postgresql://USER:PASS@HOST:5432/postgres?sslmode=require"
DIRECT_URL="postgresql://USER:PASS@HOST:5432/postgres?sslmode=require"
```

With a database:

```bash
npx prisma db push      # or: npx prisma migrate dev --name init
npm run seed            # optional: copy the built-in quotes into the DB
```

### Scripts
| Script | Does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `start` | Production build / serve |
| `npm run vercel-build` | Deploy build: syncs the DB schema only if `DATABASE_URL` is set, then builds |
| `npm run static-build` | Static site in `out/` for GitHub Pages (no server; AI replies are built-in) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (zero warnings allowed) |
| `npm test` | Unit + API tests (Node test runner + tsx) |
| `npm run seed` | Seed quotes into the DB |

---

## 🧰 Tech stack
- **Next.js 15** (App Router, route handlers), **React 19**, **TypeScript**
- **Tailwind CSS v4** with theme tokens (OKLCH, mood-hue driven)
- **Prisma + PostgreSQL** (optional)
- **LLM** via any OpenAI-compatible endpoint: Hugging Face router, OpenAI, Groq, Ollama, or the free keyless Pollinations endpoint

---

## 🔌 API

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/chat` | `{ sessionId, message, history? }` → `{ assistantMsg, route?, suggestions?, mood?, online? }` |
| `GET` / `DELETE` | `/api/messages?sessionId=` | Read or clear a chat session (DB only) |
| `GET` | `/api/status` | `{ ai, db }`: whether an AI provider and a database are configured |
| `GET` | `/api/quotes` | Query: `category`, `q`, `limit`, `random`, `daily` |
| `POST` | `/api/reflect` | `{ mood, intensity, note, tags }` → `{ reflection, source: "ai" \| "builtin" }` |

The AI endpoints are rate-limited per client (chat 20/min, reflect 10/min) and return `429` with `Retry-After` when exceeded.

Legacy URLs `/motivational`, `/romantic` and `/funny` permanently redirect to `/quotes/<category>`.

---

## 🗂️ Project structure

```
src/
  app/
    page.tsx                 # home: check-in, week strip, quote of the day
    journal/ garden/ insights/ breathe/
    quotes/ + quotes/[category]/
    api/ chat/ messages/ quotes/ reflect/
  components/                # NavBar, ChatDrawer, QuoteCard, MoodPicker, Flower, …
  data/quotes.ts             # built-in quote library + categories
  lib/
    moods.ts                 # the 9-mood model (hue, valence, energy, actions…)
    sentiment.ts             # dependency-free emotion detection
    journal.ts, store.ts     # localStorage stores, streaks, import/export
    llm.ts, aiCore.ts        # multi-provider chat completions with fallback
    companion.ts             # chat + reflection logic (shared by API routes and static build)
    api.ts                   # UI → API routes, or in-browser logic in the static build
    prisma.ts                # optional DB with timeout-safe access
  tools/navigate.ts          # chat "navigate" tool
prisma/ schema.prisma, seed.ts
scripts/vercel-build.mjs     # zero-config deploy build (DB optional)
scripts/static-build.mjs     # static export for GitHub Pages
tests/                       # *.test.ts (client libs), *.server-test.ts (API routes)
.github/workflows/ci.yml     # typecheck, lint, test, build on every push/PR
```

---

<div align="center">

Made with 🌱 by [Mehedi](https://github.com/kmmehedihassan). If Kaizen helps you, consider giving it a ⭐.

<sub>Kaizen is a wellbeing companion, not a substitute for professional care. If you are in crisis, contact local
emergency services or a crisis line (e.g. call or text 988 in the US; see <a href="https://findahelpline.com">findahelpline.com</a>).</sub>

</div>
