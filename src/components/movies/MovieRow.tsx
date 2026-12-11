"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MovieCard } from "@/components/movies/MovieCard";
import type { MovieRecord } from "@/types/kurmovie";

interface MovieRowProps {
  title: string;
  seeAllHref?: string;
  items: Array<{ movie: MovieRecord; reason?: string }>;
  watchlistIds?: number[];
}

export function MovieRow({ title, seeAllHref, items, watchlistIds = [] }: MovieRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  function scrollByDir(dir: -1 | 1) {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({ left: dir * 560, behavior: "smooth" });
  }

  return (
    <section className="space-y-3" aria-label={title}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[var(--km-text)] sm:text-xl">{title}</h2>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 sm:flex">
            <button
              type="button"
              onClick={() => scrollByDir(-1)}
              aria-label={`Scroll ${title} left`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--km-border)] bg-[var(--km-bg-elevated)] text-[var(--km-text-muted)] hover:text-[var(--km-text)] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDir(1)}
              aria-label={`Scroll ${title} right`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--km-border)] bg-[var(--km-bg-elevated)] text-[var(--km-text-muted)] hover:text-[var(--km-text)] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          {seeAllHref && (
            <Link
              href={seeAllHref}
              className="text-xs font-semibold text-[var(--km-accent)] hover:underline"
            >
              See all →
            </Link>
          )}
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="km-hide-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2"
      >
        {items.map(({ movie, reason }) => (
          <div key={movie.id} className="w-[172px] shrink-0 snap-start sm:w-[192px]">
            <MovieCard
              movie={movie}
              reasonLine={reason}
              initialWatchlisted={watchlistIds.includes(movie.id)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
