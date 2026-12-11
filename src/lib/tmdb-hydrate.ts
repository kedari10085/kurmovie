import { applyHydratedPosters, getMovieBySlug, getMovies } from "@/lib/catalog-service";
import { fetchItunesFallbackPoster, titlesMatchSafely } from "@/lib/itunes-fallback";
import { buildTmdbPosterUrl, fetchTmdbMovieSummary, isTmdbConfigured } from "@/lib/tmdb";
import type { MovieImageRecord, MovieRecord } from "@/types/kurmovie";

const POSITIVE_TTL_MS = 24 * 60 * 60 * 1000;
const NEGATIVE_TTL_MS = 10 * 60 * 1000;
const TMDB_CIRCUIT_COOLDOWN_MS = 5 * 60 * 1000;

const posterUrlCache = new Map<number, { url: string | null; fetchedAt: number }>();
const recentAttemptAt = new Map<number, number>();
let tmdbCircuitOpenUntil = 0;
let activeHydrationPromise: Promise<void> | null = null;

async function fetchVerifiedTmdbPosterUrl(
  movie: Pick<MovieRecord, "tmdb_id" | "title" | "release_year" | "age_group">,
  forceRefresh = false
): Promise<string | null> {
  if (!movie.tmdb_id || movie.tmdb_id >= 999000) return null;

  if (!forceRefresh && Date.now() < tmdbCircuitOpenUntil) {
    return null;
  }

  const cached = posterUrlCache.get(movie.tmdb_id);
  if (!forceRefresh && cached) {
    const ttl = cached.url ? POSITIVE_TTL_MS : NEGATIVE_TTL_MS;
    if (Date.now() - cached.fetchedAt < ttl) {
      return cached.url;
    }
  }

  try {
    const json = await fetchTmdbMovieSummary(movie.tmdb_id);

    // Guard against mis-indexed or adult TMDB IDs (e.g., inside Kids/Family shelves)
    if (json.adult === true) {
      posterUrlCache.set(movie.tmdb_id, { url: null, fetchedAt: Date.now() });
      return null;
    }

    const tmdbYear = json.release_date ? Number(json.release_date.slice(0, 4)) : null;
    if (tmdbYear && Math.abs(tmdbYear - movie.release_year) > 2) {
      posterUrlCache.set(movie.tmdb_id, { url: null, fetchedAt: Date.now() });
      return null;
    }

    if (!titlesMatchSafely(movie.title, [json.title, json.original_title])) {
      posterUrlCache.set(movie.tmdb_id, { url: null, fetchedAt: Date.now() });
      return null;
    }

    const posterUrl = buildTmdbPosterUrl(json.poster_path);
    posterUrlCache.set(movie.tmdb_id, { url: posterUrl, fetchedAt: Date.now() });
    return posterUrl;
  } catch (err) {
    posterUrlCache.set(movie.tmdb_id, { url: null, fetchedAt: Date.now() });
    // Network timeout / unreachable (e.g., ISP blocking api.themoviedb.org) trips circuit briefly
    const msg = err instanceof Error ? err.message : "";
    if (!msg.includes("TMDB request failed (4")) {
      tmdbCircuitOpenUntil = Date.now() + TMDB_CIRCUIT_COOLDOWN_MS;
    }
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

function buildItunesFallbackImage(
  movieId: number,
  imageUrl: string,
  storeUrl: string
): MovieImageRecord {
  return {
    id: movieId * 1000 + 2,
    movie_id: movieId,
    role: "poster",
    image_url: imageUrl,
    image_source: "itunes",
    credit_text: "Poster art courtesy of iTunes",
    licence_note: "Promotional iTunes Store artwork linked directly to Apple TV",
    added_by: "system:itunes-fallback",
    added_at: new Date().toISOString(),
    source_link: storeUrl,
    is_hidden: false,
  };
}

async function resolvePosterWithFallback(
  movie: MovieRecord,
  forceRefresh = false
): Promise<MovieImageRecord | null> {
  if (movie.tmdb_id && movie.tmdb_id >= 999000) return null;

  if (isTmdbConfigured() && movie.tmdb_id) {
    const tmdbUrl = await fetchVerifiedTmdbPosterUrl(movie, forceRefresh);
    if (tmdbUrl) {
      return buildVerifiedTmdbImage(movie.id, tmdbUrl);
    }
  }

  const itunes = await fetchItunesFallbackPoster(movie);
  if (itunes) {
    return buildItunesFallbackImage(movie.id, itunes.imageUrl, itunes.storeUrl);
  }

  return null;
}

async function runHydrationBatch(includeUnpublished: boolean, forceRefresh: boolean): Promise<void> {
  const movies = getMovies(includeUnpublished);
  const now = Date.now();

  const targets = movies.filter((m) => {
    if (m.tmdb_id && m.tmdb_id >= 999000) return false;
    if (m.poster_image?.is_hidden) return false;
    if (!forceRefresh) {
      const lastAttempt = recentAttemptAt.get(m.id) || 0;
      if (now - lastAttempt < NEGATIVE_TTL_MS) return false;
    }
    if (!m.poster_image || !m.poster_image.image_url) return true;
    return (
      forceRefresh &&
      (m.poster_image.image_source === "tmdb" || m.poster_image.image_source === "itunes")
    );
  });

  if (targets.length === 0) return;

  if (forceRefresh) {
    tmdbCircuitOpenUntil = 0;
  }

  const updates = new Map<number, MovieImageRecord>();
  await Promise.allSettled(
    targets.map(async (m) => {
      recentAttemptAt.set(m.id, Date.now());
      const resolved = await resolvePosterWithFallback(m, forceRefresh);
      if (resolved) {
        updates.set(m.id, resolved);
      }
    })
  );

  if (updates.size > 0) {
    applyHydratedPosters(updates, forceRefresh);
  }
}

/**
 * Automatically populates verified TMDB w500 posters with an automatic, key-free
 * Apple iTunes Search API fallback and negative/circuit-breaker caching.
 */
export async function getHydratedMovies(
  includeUnpublished = false,
  forceRefresh = false
): Promise<MovieRecord[]> {
  if (forceRefresh) {
    await runHydrationBatch(includeUnpublished, true);
    return getMovies(includeUnpublished);
  }

  if (!activeHydrationPromise) {
    activeHydrationPromise = runHydrationBatch(includeUnpublished, false).finally(() => {
      activeHydrationPromise = null;
    });
  }
  await activeHydrationPromise;
  return getMovies(includeUnpublished);
}

export async function getHydratedMovieBySlug(slug: string): Promise<MovieRecord | null> {
  const movie = getMovieBySlug(slug);
  if (!movie) return null;
  if (movie.poster_image?.is_hidden || (movie.poster_image && movie.poster_image.image_url)) {
    return movie;
  }

  const lastAttempt = recentAttemptAt.get(movie.id) || 0;
  if (Date.now() - lastAttempt < NEGATIVE_TTL_MS) {
    return movie;
  }

  recentAttemptAt.set(movie.id, Date.now());
  const resolved = await resolvePosterWithFallback(movie, false);
  if (resolved) {
    applyHydratedPosters(new Map([[movie.id, resolved]]));
  }
  return getMovieBySlug(slug);
}
