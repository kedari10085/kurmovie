"use client";

import Link from "next/link";
import { Bookmark, Check, Sparkles } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { MoviePoster } from "@/components/movies/MoviePoster";
import type { MovieRecord } from "@/types/kurmovie";

interface MovieCardProps {
  movie: MovieRecord;
  reasonLine?: string;
  initialWatchlisted?: boolean;
}

export function MovieCard({ movie, reasonLine, initialWatchlisted = false }: MovieCardProps) {
  const [watchlisted, setWatchlisted] = useState(initialWatchlisted);
  const [busy, setBusy] = useState(false);

  async function toggleWatchlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setBusy(true);
    try {
      const res = await fetch("/api/lists/member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movie_id: movie.id, list_type: "watchlist" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { lists: { watchlist: number[] } };
        setWatchlisted(data.lists.watchlist.includes(movie.id));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group flex w-full flex-col rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-2.5 transition-transform duration-150 hover:-translate-y-0.5 hover:border-[var(--km-border-strong)]">
      <Link href={`/movies/${movie.slug}`} className="block">
        <MoviePoster movie={movie} />
      </Link>

      {/* Badges stay strictly beside/below the poster — never overlaid on poster art */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1">
          {movie.kur_score !== null && (
            <Badge tone="gold" className="font-semibold">
              Kur {movie.kur_score.toFixed(1)}
            </Badge>
          )}
          {movie.is_rajas_pick && (
            <Badge tone="crimson">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Pick
            </Badge>
          )}
        </div>

        <button
          type="button"
          onClick={toggleWatchlist}
          disabled={busy}
          aria-label={watchlisted ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
          className={`inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs transition-colors cursor-pointer ${
            watchlisted
              ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)]"
              : "border-[var(--km-border)] bg-[var(--km-bg-muted)] text-[var(--km-text-muted)] hover:text-[var(--km-text)]"
          }`}
        >
          {watchlisted ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
        </button>
      </div>

      <Link href={`/movies/${movie.slug}`} className="mt-2 block">
        <h3 className="line-clamp-1 text-sm font-semibold text-[var(--km-text)] group-hover:text-[var(--km-accent)]">
          {movie.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--km-text-subtle)]">
          {movie.release_year} · {movie.region} · {movie.age_group === "whole-family" ? "Family" : movie.age_group}
        </p>
      </Link>

      {reasonLine && (
        <p className="mt-1.5 line-clamp-2 rounded-lg bg-[var(--km-bg-muted)] px-2 py-1 text-[11px] text-[var(--km-text-muted)]">
          {reasonLine}
        </p>
      )}

      {movie.poster_image?.image_source === "itunes" && movie.poster_image.source_link && (
        <a
          href={movie.poster_image.source_link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1.5 block truncate text-[10px] text-[var(--km-text-subtle)] underline hover:text-[var(--km-accent)]"
        >
          Courtesy of iTunes · View on Apple TV
        </a>
      )}
    </article>
  );
}
