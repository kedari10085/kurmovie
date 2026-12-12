import { NextRequest, NextResponse } from "next/server";
import {
  addImportedTmdbMovie,
  analyzeRedditGoreMentions,
  createPromotion,
  getAggregatedAdminStats,
  getCopyrightReports,
  getEditorialLists,
  getMovieReviews,
  getPromotions,
  hideMovieImageByAdmin,
  setMovieManualPosterByAdmin,
  updateMovieKurScore,
  updateParentalGuide,
  upsertEditorialListStatus,
} from "@/lib/catalog-service";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";
import { fetchTmdbMovieFull, isTmdbConfigured, searchTmdbMovies } from "@/lib/tmdb";
import { movieImageSchema, promotionCreateSchema } from "@/lib/validation";
import type { MovieRecord } from "@/types/kurmovie";

export async function GET() {
  return NextResponse.json({
    stats: getAggregatedAdminStats(),
    movies: await getHydratedMovies(true),
    lists: getEditorialLists(true),
    reviews: getMovieReviews(undefined, true),
    promotions: getPromotions(true),
    copyright_reports: getCopyrightReports(),
    tmdb_configured: isTmdbConfigured(),
  });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const action = body.action;

  if (action === "update_kurscore") {
    const updated = updateMovieKurScore({
      movie_id: Number(body.movie_id),
      kur_score: body.kur_score !== null && body.kur_score !== "" ? Number(body.kur_score) : null,
      is_rajas_pick: Boolean(body.is_rajas_pick),
      is_featured_hero: Boolean(body.is_featured_hero),
      kur_review_verdict: (body.kur_review_verdict as string) || null,
      kur_review_body: (body.kur_review_body as string) || null,
      kur_review_status: body.kur_review_status === "published" ? "published" : "draft",
      age_group: body.age_group as MovieRecord["age_group"] | undefined,
    });
    if (!updated) return NextResponse.json({ error: "Movie not found" }, { status: 404 });
    return NextResponse.json({ ok: true, movie: updated });
  }

  if (action === "update_guide") {
    const updated = updateParentalGuide(Number(body.movie_id), {
      violence: (body.violence as MovieRecord["parental_guide"]["violence"]) || "None",
      scary_scenes: (body.scary_scenes as MovieRecord["parental_guide"]["scary_scenes"]) || "None",
      language: (body.language as MovieRecord["parental_guide"]["language"]) || "None",
      romance_adult: (body.romance_adult as MovieRecord["parental_guide"]["romance_adult"]) || "None",
      drugs_alcohol: (body.drugs_alcohol as MovieRecord["parental_guide"]["drugs_alcohol"]) || "None",
      suggested_min_age: body.suggested_min_age ? Number(body.suggested_min_age) : null,
      original_note: (body.original_note as string) || null,
      status: body.status === "approved" ? "approved" : "draft",
    });
    if (!updated) return NextResponse.json({ error: "Movie not found" }, { status: 404 });
    return NextResponse.json({ ok: true, movie: updated });
  }

  if (action === "toggle_list_status") {
    const updated = upsertEditorialListStatus(
      Number(body.list_id),
      body.status === "published" ? "published" : "draft"
    );
    if (!updated) return NextResponse.json({ error: "List not found" }, { status: 404 });
    return NextResponse.json({ ok: true, list: updated });
  }

  if (action === "create_promotion") {
    const parsed = promotionCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid promotion payload", details: parsed.error.flatten() }, { status: 400 });
    }
    try {
      const promo = createPromotion({
        ...parsed.data,
        movie_id: body.movie_id ? Number(body.movie_id) : null,
        collection_slug: null,
        subtitle: typeof body.subtitle === "string" ? body.subtitle : undefined,
      });
      return NextResponse.json({ ok: true, promotion: promo }, { status: 201 });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Failed to create promotion" },
        { status: 400 }
      );
    }
  }

  if (action === "hide_image") {
    hideMovieImageByAdmin(Number(body.movie_id), body.report_id ? Number(body.report_id) : undefined);
    return NextResponse.json({ ok: true });
  }

  if (action === "tmdb_search") {
    if (!isTmdbConfigured()) {
      return NextResponse.json(
        { error: "TMDB_API_KEY / TMDB_API_READ_TOKEN is not set in .env.local yet." },
        { status: 400 }
      );
    }
    const results = await searchTmdbMovies(String(body.query || ""));
    return NextResponse.json({ results });
  }

  if (action === "tmdb_import") {
    if (!isTmdbConfigured()) {
      return NextResponse.json(
        { error: "TMDB_API_KEY / TMDB_API_READ_TOKEN is not set in .env.local yet." },
        { status: 400 }
      );
    }
    const tmdbId = Number(body.tmdb_id);
    const full = await fetchTmdbMovieFull(tmdbId);
    const slug = `${full.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${full.release_year}`;
    const imported = addImportedTmdbMovie({
      id: 0,
      tmdb_id: full.tmdb_id,
      slug,
      title: full.title,
      original_title: full.original_title,
      tagline: full.tagline,
      synopsis: full.synopsis,
      release_date: full.release_date || `${full.release_year}-01-01`,
      release_year: full.release_year,
      runtime_minutes: full.runtime_minutes,
      original_language: full.original_language,
      region: full.original_language === "en" ? "Hollywood" : full.original_language.toUpperCase(),
      genres: full.genres,
      age_group: "18+",
      age_suitability_note: "Imported from TMDB — review age suitability in Admin.",
      is_adult: full.is_adult,
      is_published: true,
      is_featured_hero: false,
      is_rajas_pick: false,
      is_oscar_winner: false,
      is_hidden_gem: false,
      is_classic: full.release_year <= 2015,
      kur_score: null,
      kur_review_verdict: null,
      kur_review_body: null,
      kur_review_story: null,
      kur_review_performances: null,
      kur_review_direction_music: null,
      kur_review_who_should_watch: null,
      kur_review_status: "draft",
      tmdb_rating: full.tmdb_rating,
      tmdb_vote_count: full.tmdb_vote_count,
      popularity_score: full.popularity_score,
      trailer_youtube_key: full.trailer_youtube_key,
      watch_providers: full.watch_providers,
      cast_members: full.cast_members,
      crew_members: full.crew_members,
      imdb_id: full.imdb_id,
      rottentomatoes_slug: null,
      ott_released_at: null,
      poster_image: full.poster_url
        ? {
            id: Date.now(),
            movie_id: 0,
            role: "poster",
            image_url: full.poster_url,
            image_source: "tmdb",
            credit_text: "Poster image: TMDB",
            licence_note: "Displayed via TMDB API (non-endorsed attribution, w500 identification only)",
            added_by: "admin-tmdb-import",
            added_at: new Date().toISOString(),
            is_hidden: false,
          }
        : null,
      backdrop_image: null,
      parental_guide: {
        movie_id: 0,
        violence: "None",
        scary_scenes: "None",
        language: "None",
        romance_adult: "None",
        drugs_alcohol: "None",
        suggested_min_age: null,
        original_note: null,
        status: "unreviewed",
      },
      audience_pulse: {
        total_votes: 0,
        smoothed_average: null,
        is_visible: false,
        histogram: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 },
        rewatch_yes_pct: null,
        top_tags: [],
        by_viewer_type: [],
      },
      member_rating_avg: null,
      member_rating_count: 0,
    });
    return NextResponse.json({ ok: true, movie: imported });
  }

  if (action === "tmdb_sync_all") {
    const force = body.force !== false;
    const hydrated = await getHydratedMovies(true, force);
    const activeImages = hydrated.filter(
      (m) => m.poster_image && !m.poster_image.is_hidden && m.poster_image.image_url
    );
    const tmdbCount = activeImages.filter((m) => m.poster_image?.image_source === "tmdb").length;
    const itunesCount = activeImages.filter((m) => m.poster_image?.image_source === "itunes").length;
    return NextResponse.json({
      ok: true,
      total: hydrated.length,
      posters_ready: activeImages.length,
      tmdb_count: tmdbCount,
      itunes_count: itunesCount,
      movies: hydrated,
    });
  }

  if (action === "set_manual_poster") {
    const parsed = movieImageSchema.safeParse({
      image_url: body.image_url,
      image_source: body.image_source === "sponsor" ? "sponsor" : "owned",
      credit_text: body.credit_text,
      licence_note: body.licence_note,
      added_by: body.added_by || "admin",
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "All poster URL, credit_text, and licence_note provenance fields are required." },
        { status: 400 }
      );
    }
    const updated = setMovieManualPosterByAdmin(Number(body.movie_id), parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Movie not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, movie: updated });
  }

  if (action === "sync_reddit_gore") {
    const rawText = typeof body.raw_text === "string" ? body.raw_text : "";
    const tryLiveFeed = body.try_live_feed !== false;
    const summary = await analyzeRedditGoreMentions({ rawText, tryLiveFeed });
    return NextResponse.json({ ok: true, summary });
  }

  return NextResponse.json({ error: "Unsupported admin action" }, { status: 400 });
}
