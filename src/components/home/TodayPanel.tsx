// src/components/home/TodayPanel.tsx — a returning user's "today at a glance" card.
"use client";

import Link from "next/link";
import { completedActionsStore, journalStore, streaks } from "@/lib/journal";
import { MOOD_MAP, pickBySeed } from "@/lib/moods";
import { QUOTES } from "@/data/quotes";
import { dayKey, formatDay } from "@/lib/dates";

function Ring({ value, max }: { value: number; max: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, value / max);
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden>
      <circle cx="32" cy="32" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="7" />
      <circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        style={{ transition: "stroke-dashoffset 0.8s ease" }}
      />
    </svg>
  );
}

export function TodayPanel() {
  const entries = journalStore.use();
  const done = completedActionsStore.use();
  const today = dayKey();
  const { current, longest, totalDays, journaledToday } = streaks(entries);
  const latest = entries.reduce<(typeof entries)[number] | undefined>((a, e) => (!a || e.createdAt > a.createdAt ? e : a), undefined);
  const last = latest ? MOOD_MAP[latest.mood] : null;
  const steps = (done[today] ?? []).length;
  const quote = pickBySeed(QUOTES, today);

  const stats = [
    { label: "Streak", value: `${current}d`, hint: `best ${longest}d` },
    { label: "Days tended", value: String(totalDays), hint: "all time" },
    { label: "Growth", value: `${Math.pow(1.01, totalDays).toFixed(2)}×`, hint: "1% a day" },
  ];

  return (
    <div className="card animate-rise flex h-full flex-col gap-5 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Today · {formatDay(today)}</p>
          <p className="mt-1 text-lg font-semibold">
            {journaledToday ? "You showed up today 🌱" : current > 0 ? `Keep your ${current}-day streak going` : "A fresh day to begin"}
          </p>
          {last && latest && (
            <p className="mt-0.5 text-sm text-ink-2">
              Last check-in: {last.emoji} {last.label}
              {latest.day !== today && ` · ${formatDay(latest.day, { weekday: "long" })}`}
            </p>
          )}
        </div>
        <div className="relative shrink-0" title={`${steps} tiny step${steps === 1 ? "" : "s"} today`}>
          <Ring value={steps} max={3} />
          <span className="absolute inset-0 grid place-items-center text-sm font-semibold tabular-nums">{steps}/3</span>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-surface-2 px-3 py-2.5">
            <dt className="text-[11px] font-medium uppercase tracking-wider text-muted">{s.label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{s.value}</dd>
            <dd className="text-[11px] text-muted">{s.hint}</dd>
          </div>
        ))}
      </dl>

      <figure className="mt-auto border-l-2 border-accent pl-4">
        <blockquote className="quote-text text-base italic text-ink-2">“{quote.text}”</blockquote>
        <figcaption className="mt-1 text-xs text-muted">— {quote.author}</figcaption>
      </figure>

      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/insights" className="font-medium text-accent-ink hover:underline">See insights →</Link>
        <span className="text-line" aria-hidden>·</span>
        <span className="text-muted">Pick a mood to check in</span>
      </div>
    </div>
  );
}
