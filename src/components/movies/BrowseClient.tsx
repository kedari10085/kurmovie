"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { MovieCard } from "@/components/movies/MovieCard";
import { ALL_GENRES, AGE_GROUP_LABELS } from "@/data/seed/catalog";
import { filterAndSortMovies } from "@/lib/movie-queries";
import type { MovieRecord } from "@/types/kurmovie";

interface BrowseClientProps {
  initialMovies: MovieRecord[];
  watchlistIds: number[];
  initialFilters: {
    age?: string;
    genre?: string;
    lang?: string;
    region?: string;
    year?: string;
    minRating?: number;
    provider?: string;
    sort?: string;
    q?: string;
    list?: string;
    award?: string;
    tag?: string;
  };
}

export function BrowseClient({ initialMovies, watchlistIds, initialFilters }: BrowseClientProps) {
  const router = useRouter();
  const [age, setAge] = useState(initialFilters.age || "all");
  const [genre, setGenre] = useState(initialFilters.genre || "all");
  const [lang, setLang] = useState(initialFilters.lang || "all");
  const [region, setRegion] = useState(initialFilters.region || "all");
  const [year, setYear] = useState(initialFilters.year || "all");
  const [minRating, setMinRating] = useState(initialFilters.minRating || 0);
  const [provider, setProvider] = useState(initialFilters.provider || "all");
  const [award, setAward] = useState(initialFilters.award || "all");
  const [tag, setTag] = useState(initialFilters.tag || "all");
  const [sort, setSort] = useState(initialFilters.sort || "kurscore");
  const [query, setQuery] = useState(initialFilters.q || "");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(48);

  const filtered = useMemo(
    () =>
      filterAndSortMovies(initialMovies, {
        age,
        genre,
        lang,
        region,
        year,
        minRating,
        provider,
        award,
        tag,
        sort,
        q: query,
        list: initialFilters.list,
      }),
    [initialMovies, age, genre, lang, region, year, minRating, provider, award, tag, sort, query, initialFilters.list]
  );

  function resetAll() {
    setAge("all");
    setGenre("all");
    setLang("all");
    setRegion("all");
    setYear("all");
    setMinRating(0);
    setProvider("all");
    setAward("all");
    setTag("all");
    setSort("kurscore");
    setQuery("");
    setVisibleCount(48);
    router.replace("/browse");
  }

  const filterForm = (
    <div className="space-y-4 text-xs">
      <div>
        <label htmlFor="f-search" className="mb-1 block font-semibold text-[var(--km-text)]">Keyword</label>
        <input
          id="f-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Title, actor, director..."
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        />
      </div>

      <div>
        <label htmlFor="f-age" className="mb-1 block font-semibold text-[var(--km-text)]">Age Group</label>
        <select
          id="f-age"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        >
          <option value="all">All Ages</option>
          <option value="kids">Kids Safe (Ages 1–12 &amp; Family Verified)</option>
          {Object.entries(AGE_GROUP_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-lang" className="mb-1 block font-semibold text-[var(--km-text)]">Language</label>
        <select
          id="f-lang"
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        >
          <option value="all">All Languages</option>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="te">Telugu</option>
          <option value="ta">Tamil</option>
          <option value="ml">Malayalam</option>
          <option value="kn">Kannada</option>
          <option value="ko">Korean</option>
          <option value="ja">Japanese</option>
          <option value="zh">Chinese (Mandarin &amp; Cantonese)</option>
          <option value="fr">French</option>
          <option value="fa">Iranian (Persian)</option>
          <option value="world">World Cinema (Other)</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-genre" className="mb-1 block font-semibold text-[var(--km-text)]">Genre</label>
        <select
          id="f-genre"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        >
          <option value="all">All Genres</option>
          {ALL_GENRES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-region" className="mb-1 block font-semibold text-[var(--km-text)]">Region</label>
        <select
          id="f-region"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        >
          <option value="all">All Regions</option>
          {["Hollywood", "Bollywood", "Telugu", "Tamil", "Malayalam", "Kannada", "China", "Hong Kong", "Taiwan", "Korean", "Japanese", "Thailand", "Indonesia", "French", "Iranian"].map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-award" className="mb-1 block font-semibold text-[var(--km-text)]">Awards &amp; Prestige</label>
        <select
          id="f-award"
          value={award}
          onChange={(e) => setAward(e.target.value)}
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        >
          <option value="all">All Films</option>
          <option value="oscar">Oscar Winners / Nominees</option>
          <option value="any">International Award Winners</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-tag" className="mb-1 block font-semibold text-[var(--km-text)]">Type, Franchise &amp; Warning Tags</label>
        <select
          id="f-tag"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        >
          <option value="all">All Tags</option>
          {["Japanese Cinema", "Japanese Live-Action", "Adults 18+", "Manga Adaptation", "Japan Box Office Hit", "Underrated Japanese Gem", "Korean Cinema", "10M+ Admissions Club", "Korean Box Office Hit", "Underrated Korean Gem", "Indian Cinema 300", "National Film Award", "Oscar Entry / Contender", "International Award Winner", "Anime", "Animation", "FilmsGraph Top 50", "Underrated", "Hidden Gem", "Multi-Source Consensus", "Thriller", "Mind-Bending", "Plot Twist", "Breathtaking", "Cinematography", "Neo-Noir", "Political Paranoia", "Hitchcock Suspense", "Martial Arts", "Wuxia", "Kung Fu", "Samurai", "Muay Thai", "Pencak Silat", "Chinese Cinema", "Hong Kong Cinema", "Horror", "Gore", "Unsettling", "Not for Mild Heart", "People's Choice", "Religious Gore", "Banned Film", "Sexual Content", "Emotional Romance", "18+", "Family Safe", "Art House & Festival", "Revenge Saga"].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-year" className="mb-1 block font-semibold text-[var(--km-text)]">Release Year / Era</label>
        <select
          id="f-year"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        >
          <option value="all">Any Year or Era</option>
          <option value="2020s">2020s</option>
          <option value="2010s">2010s</option>
          <option value="2000s">2000s</option>
          <option value="1990s">1990s</option>
          <option value="1980s">1980s</option>
          <option value="pre-1980">Pre-1980 Classics</option>
          {Array.from(new Set(initialMovies.map((m) => m.release_year)))
            .sort((a, b) => b - a)
            .map((yr) => (
              <option key={yr} value={String(yr)}>Year: {yr}</option>
            ))}
        </select>
      </div>

      <div>
        <label htmlFor="f-provider" className="mb-1 block font-semibold text-[var(--km-text)]">Where to Watch</label>
        <select
          id="f-provider"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        >
          <option value="all">Any Platform</option>
          <option value="Netflix">Netflix</option>
          <option value="Prime Video">Prime Video</option>
          <option value="JioHotstar">JioHotstar</option>
          <option value="SonyLIV">SonyLIV</option>
          <option value="ZEE5">ZEE5</option>
          <option value="Crunchyroll">Crunchyroll</option>
        </select>
      </div>

      <div>
        <label htmlFor="f-rating" className="mb-1 block font-semibold text-[var(--km-text)]">
          Min Score: {minRating > 0 ? `${minRating}+` : "Any"}
        </label>
        <input
          id="f-rating"
          type="range"
          min={0}
          max={9.5}
          step={0.5}
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="w-full accent-[var(--km-accent)]"
        />
      </div>

      <Button variant="secondary" size="sm" onClick={resetAll} className="w-full">
        Reset Filters
      </Button>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-5 lg:block lg:self-start">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[var(--km-text)]">
          Filters
        </h2>
        {filterForm}
      </aside>

      <div className="space-y-4">
        {/* Top Bar + Mobile Filter Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] px-4 py-3">
          <div className="text-xs text-[var(--km-text-muted)]">
            Showing <strong className="text-[var(--km-text)]">{filtered.length}</strong> movie{filtered.length === 1 ? "" : "s"}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--km-text)] lg:hidden cursor-pointer"
            >
              <Filter className="h-3.5 w-3.5 text-[var(--km-accent)]" aria-hidden="true" />
              Filters
            </button>

            <label htmlFor="sort-select" className="sr-only">Sort by</label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
            >
              <option value="kurscore">Sort: KurScore</option>
              <option value="indian">Sort: Best Indian Cinema (Top 300)</option>
              <option value="korean">Sort: Best Korean Cinema (High → Low)</option>
              <option value="japanese">Sort: Best Japanese Cinema &amp; Anime (High → Low)</option>
              <option value="animation">Sort: Best Animation &amp; Anime (High → Low)</option>
              <option value="underrated">Sort: Underrated Gem Score (High → Low)</option>
              <option value="thriller">Sort: Best Thrillers (High → Low)</option>
              <option value="mind-bending">Sort: Most Mind-Bending (High → Low)</option>
              <option value="breathtaking">Sort: Most Breathtaking Visuals (High → Low)</option>
              <option value="unsettlement">Sort: Most Unsettling (High → Low)</option>
              <option value="banned">Sort: Most Banned Countries</option>
              <option value="gore">Sort: Gore Level (High → Low)</option>
              <option value="pulse">Sort: Audience Pulse</option>
              <option value="member">Sort: Member Rating</option>
              <option value="popularity">Sort: Popularity</option>
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="az">Sort: A to Z</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No matching movies"
            description="Try loosening one of your age, language, genre, or platform filters."
            action={<Button size="sm" onClick={resetAll}>Clear all filters</Button>}
          />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.slice(0, visibleCount).map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  initialWatchlisted={watchlistIds.includes(movie.id)}
                />
              ))}
            </div>
            {filtered.length > visibleCount && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setVisibleCount((c) => c + 48)}
                >
                  Show 48 more ({filtered.length - visibleCount} remaining)
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setVisibleCount(filtered.length)}
                >
                  Show all {filtered.length}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile Bottom Sheet */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/70 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter movies"
        >
          <div className="max-h-[82vh] w-full overflow-y-auto rounded-t-3xl border-t border-[var(--km-border)] bg-[var(--km-bg-elevated)] px-5 pt-5 pb-0">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--km-text)]">Filter Movies</h2>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1 text-[var(--km-text-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterForm}
            <div className="sticky bottom-0 mt-4 border-t border-[var(--km-border)] bg-[var(--km-bg-elevated)] pt-3 pb-6">
              <Button className="w-full" onClick={() => setMobileSheetOpen(false)}>
                Show {filtered.length} Results
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
