import type { MovieRecord } from "@/types/kurmovie";

interface ItunesMovieResult {
  kind?: string;
  trackName?: string;
  releaseDate?: string;
  artworkUrl100?: string;
  artworkUrl60?: string;
  trackViewUrl?: string;
  trackExplicitness?: string;
}

export interface ItunesFallbackPoster {
  imageUrl: string;
  storeUrl: string;
  trackName: string;
}

const POSITIVE_TTL_MS = 24 * 60 * 60 * 1000;
const NEGATIVE_TTL_MS = 10 * 60 * 1000;
const itunesPosterCache = new Map<string, { value: ItunesFallbackPoster | null; fetchedAt: number }>();

const STOP_WORDS = new Set(["the", "a", "an", "of", "in", "on", "to", "and"]);

export function normalizeMovieTitleTokens(raw: string): string[] {
  return raw
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 0 && !STOP_WORDS.has(t));
}

export function titlesMatchSafely(expectedTitle: string, candidates: Array<string | null | undefined>): boolean {
  const expectedTokens = normalizeMovieTitleTokens(expectedTitle);
  if (expectedTokens.length === 0) return true;

  for (const candidate of candidates) {
    if (!candidate) continue;
    const candTokens = normalizeMovieTitleTokens(candidate);
    if (candTokens.length === 0) continue;
    const candSet = new Set(candTokens);
    const hits = expectedTokens.filter((t) => candSet.has(t)).length;
    if (hits >= Math.min(2, expectedTokens.length) || hits / expectedTokens.length >= 0.6) {
      return true;
    }
  }
  return false;
}

function upgradeItunesArtworkUrl(rawUrl: string): string {
  return rawUrl.replace(/\/\d+x\d+bb\.(jpg|png|webp)$/i, "/600x600bb.$1");
}

async function queryItunesStore(
  movie: Pick<MovieRecord, "title" | "release_year" | "age_group">,
  country: "US"
): Promise<ItunesFallbackPoster | null> {
  const url = new URL("https://itunes.apple.com/search");
  url.searchParams.set("term", movie.title);
  url.searchParams.set("country", country);
  url.searchParams.set("limit", "25");

  try {
    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(2500),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { results?: ItunesMovieResult[] };
    for (const item of json.results || []) {
      if (item.kind !== "feature-movie") continue;
      if (!item.artworkUrl100 || !item.trackViewUrl || !item.trackName) continue;
      if (movie.age_group !== "18+" && item.trackExplicitness === "explicit") continue;

      const year = item.releaseDate ? Number(item.releaseDate.slice(0, 4)) : null;
      if (year && Math.abs(year - movie.release_year) > 1) continue;
      if (!titlesMatchSafely(movie.title, [item.trackName])) continue;

      return {
        imageUrl: upgradeItunesArtworkUrl(item.artworkUrl100),
        storeUrl: item.trackViewUrl,
        trackName: item.trackName,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Key-free legal fallback using Apple's public iTunes Search API.
 * Filtering by kind === "feature-movie" after a general search (Apple Search returns 0 for entity=movie).
 * Artwork returned must always be accompanied by a direct Apple TV / iTunes link.
 */
export async function fetchItunesFallbackPoster(
  movie: Pick<MovieRecord, "title" | "release_year" | "age_group">
): Promise<ItunesFallbackPoster | null> {
  const cacheKey = `${movie.title.toLowerCase()}::${movie.release_year}`;
  const cached = itunesPosterCache.get(cacheKey);
  if (cached) {
    const ttl = cached.value ? POSITIVE_TTL_MS : NEGATIVE_TTL_MS;
    if (Date.now() - cached.fetchedAt < ttl) {
      return cached.value;
    }
  }

  const found = await queryItunesStore(movie, "US");
  itunesPosterCache.set(cacheKey, { value: found, fetchedAt: Date.now() });
  return found;
}
