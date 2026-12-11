import { applyHydratedPosters, getMovieBySlug, getMovies } from "@/lib/catalog-service";
import { buildTmdbPosterUrl, isTmdbConfigured } from "@/lib/tmdb";
import type { MovieImageRecord, MovieRecord } from "@/types/kurmovie";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const posterUrlCache = new Map<number, { url: string | null; fetchedAt: number }>();

async function fetchTmdbPosterOnly(tmdbId: number): Promise<string | null> {
  const cached = posterUrlCache.get(tmdbId);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.url;
  }

  const token = process.env.TMDB_API_READ_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;
  if (!token && !apiKey) return null;

  const url = new URL(`https://api.themoviedb.org/3/movie/${tmdbId}`);
  url.searchParams.set("language", "en-US");
  if (!token && apiKey) {
    url.searchParams.set("api_key", apiKey);
  }

  try {
    const res = await fetch(url.toString(), {
      headers: token
        ? { Authorization: `Bearer ${token}`, Accept: "application/json" }
        : { Accept: "application/json" },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      posterUrlCache.set(tmdbId, { url: null, fetchedAt: Date.now() });
      return null;
    }
    const json = (await res.json()) as { poster_path?: string | null };
    const posterUrl = buildTmdbPosterUrl(json.poster_path);
    posterUrlCache.set(tmdbId, { url: posterUrl, fetchedAt: Date.now() });
    return posterUrl;
  } catch {
    return null;
  }
}

function buildVerifiedTmdbImage(movieId: number, posterUrl: string): MovieImageRecord {
  return {
    id: movieId * 1000 + 1,
    movie_id: movieId,
    role: "poster",
    image_url: posterUrl,
    image_source: "tmdb",
    credit_text: "Poster image: TMDB",
    licence_note: "Displayed via TMDB API (non-endorsed w500 identification only)",
    added_by: "system:tmdb-auto-hydrate",
    added_at: new Date().toISOString(),
    is_hidden: false,
  };
}

/**
 * Automatically populates unaltered TMDB w500 posters for any catalog movie
 * that has a valid tmdb_id and no hidden/existing poster, once TMDB credentials
 * are present in environment variables.
 */
export async function getHydratedMovies(includeUnpublished = false): Promise<MovieRecord[]> {
  const movies = getMovies(includeUnpublished);
  if (!isTmdbConfigured()) return movies;

  const targets = movies.filter(
    (m) =>
      m.tmdb_id &&
      m.tmdb_id < 999000 &&
      (!m.poster_image || (!m.poster_image.image_url && !m.poster_image.is_hidden))
  );
  if (targets.length === 0) return movies;

  const updates = new Map<number, MovieImageRecord>();
  await Promise.allSettled(
    targets.map(async (m) => {
      if (!m.tmdb_id) return;
      const posterUrl = await fetchTmdbPosterOnly(m.tmdb_id);
      if (posterUrl) {
        updates.set(m.id, buildVerifiedTmdbImage(m.id, posterUrl));
      }
    })
  );

  if (updates.size > 0) {
    applyHydratedPosters(updates);
  }
  return getMovies(includeUnpublished);
}

export async function getHydratedMovieBySlug(slug: string): Promise<MovieRecord | null> {
  const movie = getMovieBySlug(slug);
  if (!movie) return null;
  if (!isTmdbConfigured() || movie.poster_image || !movie.tmdb_id || movie.tmdb_id >= 999000) {
    return movie;
  }

  const posterUrl = await fetchTmdbPosterOnly(movie.tmdb_id);
  if (posterUrl) {
    applyHydratedPosters(new Map([[movie.id, buildVerifiedTmdbImage(movie.id, posterUrl)]]));
  }
  return getMovieBySlug(slug);
}
