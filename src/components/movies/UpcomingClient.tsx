"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, Flame } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MoviePoster } from "@/components/movies/MoviePoster";
import type { MovieRecord } from "@/types/kurmovie";

export function UpcomingClient({ movies, nowMs }: { movies: MovieRecord[]; nowMs: number }) {
  const [lang, setLang] = useState("all");
  const [region, setRegion] = useState("IN");
  const [reminded, setReminded] = useState<Record<number, boolean>>({});
  const [excitedCounts, setExcitedCounts] = useState<Record<number, number>>({});

  const filtered = movies.filter((m) => (lang === "all" ? true : m.original_language === lang));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-4">
        <div className="flex flex-wrap gap-2">
          {[
            { code: "all", label: "All Languages" },
            { code: "en", label: "English" },
            { code: "hi", label: "Hindi" },
            { code: "te", label: "Telugu" },
            { code: "ta", label: "Tamil" },
            { code: "ml", label: "Malayalam" },
            { code: "kn", label: "Kannada" },
          ].map((t) => (
            <button
              key={t.code}
              type="button"
              onClick={() => setLang(t.code)}
              className={`rounded-full border px-3 py-1 text-xs cursor-pointer ${
                lang === t.code
                  ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)] font-semibold"
                  : "border-[var(--km-border)] text-[var(--km-text-muted)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Release region"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
        >
          <option value="IN">Region: India (Default)</option>
          <option value="US">Region: United States</option>
          <option value="GB">Region: United Kingdom</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => {
          const daysLeft = Math.max(
            0,
            Math.ceil((new Date(m.release_date).getTime() - nowMs) / (1000 * 60 * 60 * 24))
          );
          return (
            <article key={m.id} className="flex gap-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4">
              <div className="w-24 shrink-0">
                <MoviePoster movie={m} />
              </div>
              <div className="flex flex-1 flex-col justify-between space-y-2">
                <div>
                  <Badge tone="gold">{daysLeft > 0 ? `In ${daysLeft} days` : "Coming soon"}</Badge>
                  <Link href={`/movies/${m.slug}`} className="mt-1.5 block font-bold text-[var(--km-text)] hover:text-[var(--km-accent)]">
                    {m.title}
                  </Link>
                  <p className="text-xs text-[var(--km-text-subtle)]">
                    {m.release_date} · {m.region} ({region})
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs text-[var(--km-text-muted)]">{m.synopsis}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setReminded((p) => ({ ...p, [m.id]: !p[m.id] }))}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
                      reminded[m.id]
                        ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)] font-semibold"
                        : "border-[var(--km-border)] text-[var(--km-text-muted)]"
                    }`}
                  >
                    <Bell className="h-3 w-3" aria-hidden="true" />
                    {reminded[m.id] ? "Reminder Set" : "Remind me"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExcitedCounts((p) => ({ ...p, [m.id]: (p[m.id] || 0) + 1 }))}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--km-border)] px-2.5 py-1 text-xs text-[var(--km-text-muted)] hover:text-[var(--km-text)] cursor-pointer"
                  >
                    <Flame className="h-3 w-3 text-[var(--km-secondary)]" aria-hidden="true" />
                    Excited ({excitedCounts[m.id] || 0})
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
