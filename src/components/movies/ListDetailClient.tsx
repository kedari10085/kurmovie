"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Share2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { KurScoreRing } from "@/components/ui/KurScoreRing";
import { MoviePoster } from "@/components/movies/MoviePoster";
import type { EditorialListRecord, MovieRecord } from "@/types/kurmovie";

export function ListDetailClient({
  list,
  moviesById,
}: {
  list: EditorialListRecord;
  moviesById: Record<number, MovieRecord>;
}) {
  const [langFilter, setLangFilter] = useState("all");
  const [copied, setCopied] = useState(false);

  const entries = useMemo(() => {
    return list.items
      .map((item) => ({ ...item, movie: moviesById[item.movie_id] }))
      .filter((entry) => Boolean(entry.movie))
      .filter((entry) => (langFilter === "all" ? true : entry.movie.original_language === langFilter));
  }, [list.items, moviesById, langFilter]);

  const availableLangs = useMemo(() => {
    const set = new Set<string>();
    list.items.forEach((it) => {
      const m = moviesById[it.movie_id];
      if (m) set.add(m.original_language);
    });
    return [...set];
  }, [list.items, moviesById]);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: list.title, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="list-lang-filter" className="text-xs font-semibold text-[var(--km-text)]">
            Language:
          </label>
          <select
            id="list-lang-filter"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
          >
            <option value="all">All ({list.items.length})</option>
            {availableLangs.map((code) => (
              <option key={code} value={code}>{code.toUpperCase()}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--km-text)] cursor-pointer"
        >
          <Share2 className="h-3.5 w-3.5 text-[var(--km-accent)]" aria-hidden="true" />
          {copied ? "Link Copied!" : "Share List"}
        </button>
      </div>

      <ol className="space-y-4">
        {entries.map(({ rank, movie, reason }) => (
          <li
            key={movie.id}
            className="grid items-center gap-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4 sm:grid-cols-[56px_100px_1fr_auto]"
          >
            <div className="text-2xl font-bold text-[var(--km-accent)]">#{rank}</div>

            <Link href={`/movies/${movie.slug}`} className="w-24">
              <MoviePoster movie={movie} />
            </Link>

            <div className="space-y-2">
              <Link href={`/movies/${movie.slug}`} className="text-lg font-bold text-[var(--km-text)] hover:text-[var(--km-accent)]">
                {movie.title} ({movie.release_year})
              </Link>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="neutral">{movie.region}</Badge>
                {movie.genres.map((g) => (
                  <Badge key={g} tone="neutral">{g}</Badge>
                ))}
              </div>
              <p className="text-xs text-[var(--km-text-muted)]">
                {reason || "Raja's reason: Pending editorial note (edit in Admin)."}
              </p>
              {movie.watch_providers.length > 0 && (
                <div className="text-[11px] text-[var(--km-text-subtle)]">
                  Watch on: {movie.watch_providers.map((w) => w.provider_name).join(", ")} (JustWatch)
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <KurScoreRing score={movie.kur_score} size="sm" />
              <Link
                href={`/movies/${movie.slug}`}
                className="rounded-xl border border-[var(--km-border)] px-3 py-1.5 text-xs font-semibold text-[var(--km-text)] hover:border-[var(--km-border-strong)]"
              >
                Watch Where
              </Link>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
