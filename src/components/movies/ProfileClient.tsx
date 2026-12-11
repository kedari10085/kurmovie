"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { MovieCard } from "@/components/movies/MovieCard";
import { TasteOnboardingCard } from "@/components/movies/TasteOnboardingCard";
import type { MemberListType, MovieRecord, TasteProfile } from "@/types/kurmovie";

export function ProfileClient({
  movies,
  memberLists,
  initialTaste,
}: {
  movies: MovieRecord[];
  memberLists: Record<MemberListType, number[]>;
  initialTaste: TasteProfile | null;
}) {
  const [activeList, setActiveList] = useState<MemberListType>("watchlist");
  const [sort, setSort] = useState<"kurscore" | "az" | "newest">("kurscore");
  const [langFilter, setLangFilter] = useState("all");

  const items = useMemo(() => {
    const ids = new Set(memberLists[activeList] || []);
    return movies
      .filter((m) => ids.has(m.id))
      .filter((m) => (langFilter === "all" ? true : m.original_language === langFilter))
      .sort((a, b) => {
        if (sort === "az") return a.title.localeCompare(b.title);
        if (sort === "newest") return b.release_date.localeCompare(a.release_date);
        return (b.kur_score ?? 0) - (a.kur_score ?? 0);
      });
  }, [movies, memberLists, activeList, sort, langFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-4">
        <div className="flex flex-wrap gap-2">
          {(["watchlist", "watched", "favourites"] as MemberListType[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveList(tab)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                activeList === tab
                  ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)]"
                  : "border-[var(--km-border)] text-[var(--km-text-muted)]"
              }`}
            >
              {tab} ({memberLists[tab]?.length || 0})
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <select
            aria-label="Filter list by language"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
          >
            <option value="all">All Languages</option>
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="te">Telugu</option>
            <option value="ta">Tamil</option>
            <option value="ml">Malayalam</option>
            <option value="kn">Kannada</option>
          </select>

          <select
            aria-label="Sort list"
            value={sort}
            onChange={(e) => setSort(e.target.value as "kurscore" | "az" | "newest")}
            className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
          >
            <option value="kurscore">Sort: KurScore</option>
            <option value="newest">Sort: Newest</option>
            <option value="az">Sort: A to Z</option>
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title={`Your ${activeList} is empty`}
          description="Tap the bookmark icon on any movie card or open a movie page to save films here."
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {items.map((m) => (
            <MovieCard
              key={m.id}
              movie={m}
              initialWatchlisted={memberLists.watchlist.includes(m.id)}
            />
          ))}
        </div>
      )}

      <TasteOnboardingCard catalogMovies={movies} initialTaste={initialTaste} isInlineEdit />
    </div>
  );
}
