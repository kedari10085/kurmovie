import { NextRequest, NextResponse } from "next/server";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";
import { filterAndSortMovies } from "@/lib/movie-queries";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const all = await getHydratedMovies();
  const filtered = filterAndSortMovies(all, {
    age: searchParams.get("age") || undefined,
    genre: searchParams.get("genre") || undefined,
    lang: searchParams.get("lang") || undefined,
    region: searchParams.get("region") || undefined,
    year: searchParams.get("year") || undefined,
    minRating: searchParams.get("minRating") ? Number(searchParams.get("minRating")) : undefined,
    provider: searchParams.get("provider") || undefined,
    sort: searchParams.get("sort") || undefined,
    q: searchParams.get("q") || undefined,
    list: searchParams.get("list") || undefined,
    award: searchParams.get("award") || undefined,
    tag: searchParams.get("tag") || undefined,
    kidsSafe: searchParams.get("kidsSafe") === "true",
  });

  return NextResponse.json(
    { count: filtered.length, movies: filtered },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
