import type { CastMember, CrewMember, WatchProvider } from "@/types/kurmovie";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_POSTER_W342 = "https://image.tmdb.org/t/p/w342";
const TMDB_IMAGE_BACKDROP = "https://image.tmdb.org/t/p/w780";

/**
 * Downsizes legacy high-width TMDB / iTunes poster URLs to lightweight Web/mobile
 * dimensions (w342 / 342x342bb) to save ~55-65% bandwidth while preserving visual sharpness.
 */
export function optimizePosterUrl(rawUrl: string): string {
  if (!rawUrl) return rawUrl;
  return rawUrl
    .replace(/^https?:\/\/image\.tmdb\.org\/t\/p\/(?:original|w1280|w780|w500)\//i, "https://image.tmdb.org/t/p/w342/")
    .replace(/\/\d+x\d+bb\.(jpg|png|webp)$/i, "/342x342bb.$1");
}

export function isTmdbConfigured(): boolean {
  return Boolean(process.env.TMDB_API_READ_TOKEN || process.env.TMDB_API_KEY);
}

/**
 * Builds an unaltered TMDB w342 poster URL per Section 9 image rules & bandwidth limits.
 * Never returns original full-resolution URLs.
 */
export function buildTmdbPosterUrl(posterPath: string | null | undefined): string | null {
  if (!posterPath) return null;
  const cleanPath = posterPath.startsWith("/") ? posterPath : `/${posterPath}`;
  return `${TMDB_IMAGE_POSTER_W342}${cleanPath}`;
}

export function buildTmdbBackdropUrl(backdropPath: string | null | undefined): string | null {
  if (!backdropPath) return null;
  const cleanPath = backdropPath.startsWith("/") ? backdropPath : `/${backdropPath}`;
  return `${TMDB_IMAGE_BACKDROP}${cleanPath}`;
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string> = {},
  revalidateSeconds = 3600,
  timeoutMs = 4500
): Promise<T> {
  const token = process.env.TMDB_API_READ_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;

  if (!token && !apiKey) {
    throw new Error("TMDB credentials missing (TMDB_API_READ_TOKEN or TMDB_API_KEY).");
  }

  const buildUrl = (useApiKey: boolean) => {
    const url = new URL(`${TMDB_BASE_URL}${path}`);
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }
    if (useApiKey && apiKey) {
      url.searchParams.set("api_key", apiKey);
    }
    return url.toString();
  };

  let res = await fetch(buildUrl(!token), {
    headers: token
      ? { Authorization: `Bearer ${token}`, Accept: "application/json" }
      : { Accept: "application/json" },
    signal: AbortSignal.timeout(timeoutMs),
    next: { revalidate: revalidateSeconds },
  });

  // Fallback to v3 api_key if v4 Bearer token failed auth (401/403)
  if (!res.ok && token && apiKey && (res.status === 401 || res.status === 403)) {
    res = await fetch(buildUrl(true), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: revalidateSeconds },
    });
  }

  if (!res.ok) {
    throw new Error(`TMDB request failed (${res.status}) for ${path}`);
  }
  return (await res.json()) as T;
}

export interface TmdbBasicPosterInfo {
  adult?: boolean;
  title?: string;
  original_title?: string;
  release_date?: string;
  poster_path?: string | null;
}

export async function fetchTmdbMovieSummary(tmdbId: number): Promise<TmdbBasicPosterInfo> {
  return tmdbFetch<TmdbBasicPosterInfo>(
    `/movie/${tmdbId}`,
    { language: "en-US" },
    86400,
    2500
  );
}

export interface TmdbSearchResultItem {
  id: number;
  title: string;
  original_title?: string;
  overview: string;
  release_date: string;
  original_language: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  poster_path: string | null;
  backdrop_path: string | null;
  adult: boolean;
}

export async function searchTmdbMovies(query: string, page = 1): Promise<TmdbSearchResultItem[]> {
  const data = await tmdbFetch<{ results: TmdbSearchResultItem[] }>("/search/movie", {
    query,
    include_adult: "false",
    language: "en-US",
    page: String(page),
  });
  return (data.results || []).filter((item) => !item.adult);
}

export interface TmdbMovieDetailsPayload {
  id: number;
  title: string;
  original_title: string;
  tagline: string;
  overview: string;
  release_date: string;
  runtime: number | null;
  original_language: string;
  genres: Array<{ id: number; name: string }>;
  vote_average: number;
  vote_count: number;
  popularity: number;
  poster_path: string | null;
  backdrop_path: string | null;
  imdb_id: string | null;
  adult: boolean;
  videos?: { results: Array<{ site: string; type: string; key: string; official: boolean }> };
  credits?: {
    cast: Array<{ id: number; name: string; character: string; order: number }>;
    crew: Array<{ id: number; name: string; job: string; department: string }>;
  };
  "watch/providers"?: {
    results?: Record<
      string,
      {
        link?: string;
        flatrate?: Array<{ provider_name: string }>;
        rent?: Array<{ provider_name: string }>;
        buy?: Array<{ provider_name: string }>;
      }
    >;
  };
}

export async function fetchTmdbMovieFull(tmdbId: number, region = "IN") {
  const detail = await tmdbFetch<TmdbMovieDetailsPayload>(`/movie/${tmdbId}`, {
    append_to_response: "videos,credits,watch/providers",
    language: "en-US",
  });

  const trailer =
    detail.videos?.results.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official) ||
    detail.videos?.results.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    null;

  const regionProviders = detail["watch/providers"]?.results?.[region];
  const watchProviders: WatchProvider[] = [];
  if (regionProviders) {
    for (const p of regionProviders.flatrate || []) {
      watchProviders.push({
        provider_name: p.provider_name,
        provider_type: "stream",
        region,
        link: regionProviders.link,
      });
    }
    for (const p of regionProviders.rent || []) {
      watchProviders.push({
        provider_name: p.provider_name,
        provider_type: "rent",
        region,
        link: regionProviders.link,
      });
    }
    for (const p of regionProviders.buy || []) {
      watchProviders.push({
        provider_name: p.provider_name,
        provider_type: "buy",
        region,
        link: regionProviders.link,
      });
    }
  }

  const cast: CastMember[] = (detail.credits?.cast || []).slice(0, 12).map((c) => ({
    id: c.id,
    name: c.name,
    character: c.character,
    order: c.order,
  }));

  const crew: CrewMember[] = (detail.credits?.crew || [])
    .filter((c) => ["Director", "Writer", "Screenplay", "Original Music Composer", "Director of Photography"].includes(c.job))
    .slice(0, 10)
    .map((c) => ({
      id: c.id,
      name: c.name,
      job: c.job,
      department: c.department,
    }));

  return {
    tmdb_id: detail.id,
    title: detail.title,
    original_title: detail.original_title,
    tagline: detail.tagline,
    synopsis: detail.overview,
    release_date: detail.release_date,
    release_year: detail.release_date ? Number(detail.release_date.slice(0, 4)) : new Date().getFullYear(),
    runtime_minutes: detail.runtime,
    original_language: detail.original_language,
    genres: detail.genres.map((g) => g.name),
    tmdb_rating: Number(detail.vote_average.toFixed(1)),
    tmdb_vote_count: detail.vote_count,
    popularity_score: detail.popularity,
    trailer_youtube_key: trailer?.key ?? null,
    watch_providers: watchProviders,
    cast_members: cast,
    crew_members: crew,
    imdb_id: detail.imdb_id,
    poster_url: buildTmdbPosterUrl(detail.poster_path),
    backdrop_url: buildTmdbBackdropUrl(detail.backdrop_path),
    is_adult: detail.adult,
  };
}
