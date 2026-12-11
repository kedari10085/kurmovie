import type { Metadata } from "next";
import Link from "next/link";
import { MovieCard } from "@/components/movies/MovieCard";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";
import { filterAndSortMovies } from "@/lib/movie-queries";

export const metadata: Metadata = {
  title: "Search Movies",
  description: "Search KurMovie by title, language, region, genre, actor, or director.",
};

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q || "").trim();
  const movies = await getHydratedMovies();
  const results = query ? filterAndSortMovies(movies, { q: query, sort: "popularity" }) : movies.slice(0, 12);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">Search KurMovie</h1>
        <form action="/search" method="get" className="mt-4 flex max-w-xl gap-2">
          <input
            name="q"
            defaultValue={query}
            placeholder="Try Telugu, Miyazaki, Sci-Fi, Paddington..."
            className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] px-4 py-2.5 text-sm text-[var(--km-text)]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[var(--km-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--km-accent-contrast)] cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {query && (
        <p className="text-xs text-[var(--km-text-muted)]">
          Found <strong>{results.length}</strong> result{results.length === 1 ? "" : "s"} for &ldquo;{query}&rdquo;.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {results.map((m) => (
          <MovieCard key={m.id} movie={m} />
        ))}
      </div>

      {results.length === 0 && (
        <Link href="/browse" className="inline-block text-sm text-[var(--km-accent)] underline">
          Browse full catalog instead →
        </Link>
      )}
    </div>
  );
}
