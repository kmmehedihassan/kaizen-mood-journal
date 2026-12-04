// src/components/NavBar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { journalStore, streaks } from "@/lib/journal";
import { useHydrated } from "@/lib/store";

const LINKS = [
  { href: "/journal", label: "Journal", emoji: "📓" },
  { href: "/garden", label: "Garden", emoji: "🌷" },
  { href: "/insights", label: "Insights", emoji: "📈" },
  { href: "/breathe", label: "Breathe", emoji: "🫧" },
  { href: "/quotes", label: "Quotes", emoji: "💬" },
];

export default function NavBar() {
  const pathname = usePathname();
  const entries = journalStore.use();
  const hydrated = useHydrated();
  const { current } = streaks(entries);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/70 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4 sm:px-6" aria-label="Main">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-accent-soft text-lg" aria-hidden>🌱</span>
          <span className="text-lg">Kaizen</span>
        </Link>

        <ul className="ml-6 hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  isActive(l.href) ? "bg-accent-soft text-accent-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2">
          {hydrated && current > 0 && (
            <Link
              href="/insights"
              className="chip animate-pop"
              title={`${current}-day check-in streak`}
              aria-label={`${current} day streak`}
            >
              🔥 <span className="tabular-nums">{current}</span>
            </Link>
          )}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}

const TABS = [{ href: "/", label: "Home", emoji: "🌱" }, ...LINKS];

/** App-style bottom navigation for phones (the top links are hidden below md). */
export function MobileTabBar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-bg/85 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto grid max-w-md grid-cols-6">
        {TABS.map((t) => {
          const active = isActive(t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-0.5 text-[0.68rem] font-medium transition ${
                  active ? "text-accent-ink" : "text-muted hover:text-ink"
                }`}
              >
                <span
                  aria-hidden
                  className={`grid h-7 w-11 place-items-center rounded-full text-base transition ${active ? "bg-accent-soft scale-105" : ""}`}
                >
                  {t.emoji}
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
