import type { Metadata } from "next";
import { cookies } from "next/headers";
import { BrowseClient } from "@/components/movies/BrowseClient";
import { getMemberLists } from "@/lib/catalog-service";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";
import { compactMovieForGrid } from "@/lib/movie-queries";
import { DEVICE_COOKIE_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Browse Movies",
  description: "Filter and sort movies by age group, language, region, genre, KurScore, Audience Pulse, and streaming platform.",
};

export const dynamic = "force-dynamic";

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const movies = (await getHydratedMovies()).map((m) => compactMovieForGrid(m, false));
  const cookieStore = await cookies();
  const deviceId = cookieStore.get(DEVICE_COOKIE_NAME)?.value || "";
  const watchlistIds = deviceId ? getMemberLists(deviceId).watchlist : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">Browse Movies</h1>
        <p className="mt-1 text-sm text-[var(--km-text-muted)]">
          Filter across age groups (1–3 up to 18+), Indian &amp; world cinema languages, genres, and streaming platforms.
        </p>
      </div>

      <BrowseClient
        initialMovies={movies}
        watchlistIds={watchlistIds}
        initialFilters={{
          age: sp.age,
          genre: sp.genre,
          lang: sp.lang,
          region: sp.region,
          year: sp.year,
          minRating: sp.minRating ? Number(sp.minRating) : 0,
          provider: sp.provider,
          sort: sp.sort,
          q: sp.q,
          list: sp.list,
          award: sp.award,
          tag: sp.tag,
        }}
      />
    </div>
  );
}
