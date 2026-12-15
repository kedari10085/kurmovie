import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Award, ExternalLink, ShieldAlert, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { KurScoreRing } from "@/components/ui/KurScoreRing";
import { AudiencePulseWidget } from "@/components/movies/AudiencePulseWidget";
import { MemberActionsBar } from "@/components/movies/MemberActionsBar";
import { MemberReviewsSection } from "@/components/movies/MemberReviewsSection";
import { MovieCard } from "@/components/movies/MovieCard";
import { MoviePoster, PeoplesChoiceStrip } from "@/components/movies/MoviePoster";
import { QuickRateButton } from "@/components/movies/QuickRateModal";
import { TrailerModalButton } from "@/components/movies/TrailerModalButton";
import { getMemberLists, getMovieReviews } from "@/lib/catalog-service";
import { getHydratedMovieBySlug, getHydratedMovies } from "@/lib/tmdb-hydrate";
import { DEVICE_COOKIE_NAME } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const movie = await getHydratedMovieBySlug(slug);
  if (!movie) return { title: "Movie Not Found" };
  return {
    title: `${movie.title} (${movie.release_year}) Review & Age Guide`,
    description: movie.synopsis.slice(0, 155),
    openGraph: {
      title: `${movie.title} (${movie.release_year}) — KurMovie`,
      description: movie.synopsis.slice(0, 155),
    },
  };
}

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const movie = await getHydratedMovieBySlug(slug);
  if (!movie) notFound();

  const reviews = getMovieReviews(movie.id);
  const allMovies = await getHydratedMovies();
  const similarMovies = allMovies
    .filter(
      (m) =>
        m.id !== movie.id &&
        (m.original_language === movie.original_language ||
          m.genres.some((g) => movie.genres.includes(g)))
    )
    .slice(0, 4);

  const cookieStore = await cookies();
  const deviceId = cookieStore.get(DEVICE_COOKIE_NAME)?.value || "";
  const memberLists = deviceId
    ? getMemberLists(deviceId)
    : { watchlist: [], watched: [], favourites: [] };

  const director = movie.crew_members.find((c) => c.job === "Director");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    datePublished: movie.release_date,
    description: movie.synopsis,
    genre: movie.genres,
    director: director ? { "@type": "Person", name: director.name } : undefined,
    review:
      movie.kur_score !== null
        ? {
            "@type": "Review",
            author: { "@type": "Person", name: "Raja (KurMovie)" },
            reviewRating: {
              "@type": "Rating",
              ratingValue: movie.kur_score,
              bestRating: 10,
              worstRating: 0,
            },
            reviewBody: movie.kur_review_verdict || movie.kur_review_body || undefined,
          }
        : undefined,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Top Movie Overview */}
      <section className="grid gap-8 rounded-3xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-6 md:grid-cols-[240px_1fr] md:p-8">
        <div>
          <MoviePoster movie={movie} priority />
          <PeoplesChoiceStrip visible={Boolean(movie.audience_choice)} mentions={movie.reddit_mentions} />
          <p className="mt-2 text-center text-[11px] text-[var(--km-text-subtle)]">
            {movie.poster_image ? movie.poster_image.credit_text : "Title card · TMDB data"}
            {movie.poster_image?.image_source === "itunes" && movie.poster_image.source_link && (
              <>
                {" · "}
                <a
                  href={movie.poster_image.source_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-[var(--km-accent)]"
                >
                  View on Apple TV
                </a>
              </>
            )}
          </p>
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {movie.is_rajas_pick && (
              <Badge tone="crimson">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Raja&apos;s Pick
              </Badge>
            )}
            {typeof movie.gore_level === "number" && (
              <Badge tone="crimson">Gore {movie.gore_level.toFixed(1)}/10</Badge>
            )}
            {typeof movie.unsettlement_level === "number" && (
              <Badge tone="violet">Unsettling {movie.unsettlement_level.toFixed(1)}/10</Badge>
            )}
            {typeof movie.visual_beauty_score === "number" && (
              <Badge tone="teal">Breathtaking {movie.visual_beauty_score.toFixed(1)}/10</Badge>
            )}
            {typeof movie.thriller_score === "number" && (
              <Badge tone="orange">Thriller {movie.thriller_score.toFixed(1)}/10</Badge>
            )}
            {typeof movie.mind_bending_score === "number" && (
              <Badge tone="indigo">Mind-Bender {movie.mind_bending_score.toFixed(1)}/10</Badge>
            )}
            {typeof movie.underrated_score === "number" && (
              <Badge tone="emerald">Underrated {movie.underrated_score.toFixed(1)}/10</Badge>
            )}
            {typeof movie.animation_score === "number" && (
              <Badge tone="cyan">
                {movie.is_anime ? "Anime" : "Animation"} {movie.animation_score.toFixed(1)}/10
              </Badge>
            )}
            {movie.animation_medium && (
              <Badge tone="info">{movie.animation_medium}</Badge>
            )}
            {typeof movie.indian_excellence_score === "number" && (
              <Badge tone="orange">Indian {movie.indian_excellence_score.toFixed(1)}/10</Badge>
            )}
            {movie.indian_industry && (
              <Badge tone="info">{movie.indian_industry}</Badge>
            )}
            {movie.is_national_award && <Badge tone="gold">National Award</Badge>}
            {movie.is_oscar_entry && <Badge tone="gold">Oscar Selection</Badge>}
            {typeof movie.korean_excellence_score === "number" && (
              <Badge tone="indigo">Korean {movie.korean_excellence_score.toFixed(1)}/10</Badge>
            )}
            {movie.korean_category && (
              <Badge tone="info">{movie.korean_category}</Badge>
            )}
            {movie.korean_admissions && (
              <Badge tone="gold">{movie.korean_admissions}</Badge>
            )}
            {typeof movie.japanese_excellence_score === "number" && (
              <Badge tone="crimson">Japanese {movie.japanese_excellence_score.toFixed(1)}/10</Badge>
            )}
            {movie.japanese_format && (
              <Badge tone={movie.is_adult_cinema ? "crimson" : "info"}>{movie.japanese_format}</Badge>
            )}
            {movie.japanese_box_office && (
              <Badge tone="gold">{movie.japanese_box_office}</Badge>
            )}
            {movie.not_for_faint_heart && (
              <Badge tone="crimson">Not for Mild Heart</Badge>
            )}
            {movie.audience_choice && (
              <Badge tone="gold">
                People&apos;s Choice ★{movie.reddit_mentions ? ` (${movie.reddit_mentions} mentions)` : ""}
              </Badge>
            )}
            {movie.is_religious_gore && (
              <Badge tone="gold">Religious / Cult Gore</Badge>
            )}
            {(movie.banned_countries_count ?? 0) > 0 && (
              <Badge tone="crimson">
                Banned in {movie.banned_countries_count} countr{movie.banned_countries_count === 1 ? "y" : "ies"}
              </Badge>
            )}
            {movie.is_oscar_winner && (
              <Badge tone="gold">
                <Award className="h-3 w-3" aria-hidden="true" />
                Oscar Winner
              </Badge>
            )}
            {movie.title_type && <Badge tone="info">{movie.title_type}</Badge>}
            <Badge tone="neutral">{movie.region}</Badge>
            <Badge tone="info">
              {movie.age_group === "whole-family" ? "Whole Family" : `Age ${movie.age_group}`}
            </Badge>
            {movie.franchise && (
              <Link href={`/browse?q=${encodeURIComponent(movie.franchise)}`}>
                <Badge tone="gold" className="hover:brightness-110">
                  Franchise: {movie.franchise}
                </Badge>
              </Link>
            )}
            {movie.runtime_minutes && <Badge tone="neutral">{movie.runtime_minutes} min</Badge>}
            <Link href={`/browse?year=${movie.release_year}`}>
              <Badge tone="neutral">Year: {movie.release_year}</Badge>
            </Link>
            {movie.genres.map((g) => (
              <Badge key={g} tone="neutral">{g}</Badge>
            ))}
          </div>

          <div>
            <h1 className="text-3xl font-bold text-[var(--km-text)] sm:text-4xl">
              {movie.title}{" "}
              <span className="font-normal text-[var(--km-text-subtle)]">({movie.release_year})</span>
            </h1>
            {movie.tagline && (
              <p className="mt-1 text-sm italic text-[var(--km-text-muted)]">{movie.tagline}</p>
            )}
          </div>

          {/* Scores Row — Critic Rating (KurScore) strictly separated from Audience Rating & TMDB */}
          <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4">
            <div className="flex items-center gap-3">
              <KurScoreRing score={movie.kur_score} size="md" />
              <div className="text-[11px] text-[var(--km-text-subtle)]">
                Critic Rating (KurScore)
              </div>
            </div>

            <div className="border-l border-[var(--km-border)] pl-5 leading-tight">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Audience Rating (1–5 ★)
              </div>
              <div className="mt-0.5 text-base font-bold text-[var(--km-text)]">
                {movie.member_rating_avg !== null ? `${movie.member_rating_avg}/5 ★` : "Be first to rate"}
              </div>
              <div className="text-[11px] text-[var(--km-text-subtle)]">
                {movie.member_rating_count} viewer review{movie.member_rating_count === 1 ? "" : "s"}
              </div>
            </div>

            <div className="border-l border-[var(--km-border)] pl-5 leading-tight">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--km-info)]">
                Audience Pulse
              </div>
              <div className="mt-0.5 text-base font-bold text-[var(--km-text)]">
                {movie.audience_pulse.is_visible && movie.audience_pulse.smoothed_average !== null
                  ? `${movie.audience_pulse.smoothed_average}/10`
                  : "Not enough ratings yet"}
              </div>
              <div className="text-[11px] text-[var(--km-text-subtle)]">
                {movie.audience_pulse.total_votes} votes
              </div>
            </div>

            {movie.tmdb_rating !== null && (
              <div className="border-l border-[var(--km-border)] pl-5 leading-tight">
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                  TMDB User Score
                </div>
                <div className="mt-0.5 text-base font-bold text-[var(--km-text)]">
                  {movie.tmdb_rating.toFixed(1)}/10
                </div>
                <div className="text-[11px] text-[var(--km-text-subtle)]">Credit: TMDB</div>
              </div>
            )}
          </div>

          <p className="text-sm leading-relaxed text-[var(--km-text-muted)] sm:text-base">
            {movie.synopsis}
          </p>

          {(movie.highlights?.length || movie.content_flags?.length || movie.awards?.length) ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {movie.highlights && movie.highlights.length > 0 && (
                <div className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-3.5 text-xs">
                  <div className="font-semibold text-[var(--km-accent)]">Best Points to Watch</div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--km-text-muted)]">
                    {movie.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-2 rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-3.5 text-xs">
                <div className="font-semibold text-[var(--km-text)]">
                  Content Advisories &amp; Age Suitability
                </div>
                <p className="text-[var(--km-text-muted)]">{movie.age_suitability_note}</p>
                {movie.content_flags && movie.content_flags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {movie.content_flags.map((cf) => (
                      <Badge
                        key={cf}
                        tone={
                          /18\+|gore|horror|sex|nc-17/i.test(cf)
                            ? "crimson"
                            : /thriller/i.test(cf)
                            ? "orange"
                            : /mind-bend/i.test(cf)
                            ? "indigo"
                            : /breathtaking|visual masterpiece/i.test(cf)
                            ? "teal"
                            : /underrated|hidden gem/i.test(cf)
                            ? "emerald"
                            : /anime|animation/i.test(cf)
                            ? "cyan"
                            : "neutral"
                        }
                      >
                        {cf}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="rounded-xl bg-[var(--km-bg-muted)] px-3.5 py-2.5 text-xs text-[var(--km-text-muted)]">
              <strong className="text-[var(--km-text)]">Age Suitability:</strong> {movie.age_suitability_note}
            </p>
          )}

          {(typeof movie.animation_score === "number" || movie.animation_reason) && (
            <div className="space-y-2 rounded-2xl border border-cyan-500/35 bg-[var(--km-cyan-soft)] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold uppercase tracking-wider text-[var(--km-cyan)]">
                  {movie.is_anime ? "Anime Mastery & Multi-Site Consensus" : "Animation Craft & Multi-Site Consensus"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {movie.animation_medium && <Badge tone="neutral">{movie.animation_medium}</Badge>}
                  {typeof movie.animation_score === "number" && (
                    <Badge tone="cyan">
                      {movie.is_anime ? "Anime" : "Animation"} Score: {movie.animation_score.toFixed(1)} / 10
                    </Badge>
                  )}
                </div>
              </div>
              {movie.animation_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-[var(--km-cyan)]">Why It Stands Among the Best: </strong>
                  {movie.animation_reason}
                </p>
              )}
            </div>
          )}

          {(typeof movie.indian_excellence_score === "number" || movie.indian_reason) && (
            <div className="space-y-2 rounded-2xl border border-orange-500/35 bg-orange-500/10 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold uppercase tracking-wider text-orange-300">
                  Indian Cinema Top 300 — National, Oscar &amp; Global Consensus
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {movie.indian_industry && <Badge tone="neutral">{movie.indian_industry}</Badge>}
                  {movie.is_national_award && <Badge tone="gold">National Film Award</Badge>}
                  {movie.is_oscar_entry && <Badge tone="gold">Oscar Entry / Honoree</Badge>}
                  {typeof movie.indian_excellence_score === "number" && (
                    <Badge tone="orange">
                      Indian Cinema Score: {movie.indian_excellence_score.toFixed(1)} / 10
                    </Badge>
                  )}
                </div>
              </div>
              {movie.indian_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-orange-300">Honors &amp; Critical Consensus: </strong>
                  {movie.indian_reason}
                </p>
              )}
              {movie.festival_awards && movie.festival_awards.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {movie.festival_awards.map((fa) => (
                    <Badge key={fa} tone="teal">{fa}</Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          {(typeof movie.korean_excellence_score === "number" || movie.korean_reason) && (
            <div className="space-y-2 rounded-2xl border border-indigo-500/35 bg-indigo-500/10 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold uppercase tracking-wider text-indigo-300">
                  Best Korean Cinema — Oscars, Cannes, Box Office &amp; Critical Consensus
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {movie.korean_category && <Badge tone="neutral">{movie.korean_category}</Badge>}
                  {movie.korean_admissions && <Badge tone="gold">{movie.korean_admissions}</Badge>}
                  {typeof movie.korean_excellence_score === "number" && (
                    <Badge tone="indigo">
                      Korean Cinema Score: {movie.korean_excellence_score.toFixed(1)} / 10
                    </Badge>
                  )}
                </div>
              </div>
              {movie.korean_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-indigo-300">Honors, Box Office &amp; Consensus: </strong>
                  {movie.korean_reason}
                </p>
              )}
              {!(typeof movie.indian_excellence_score === "number" || movie.indian_reason) && movie.festival_awards && movie.festival_awards.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {movie.festival_awards.map((fa) => (
                    <Badge key={fa} tone="teal">{fa}</Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          {(typeof movie.japanese_excellence_score === "number" || movie.japanese_reason) && (
            <div className="space-y-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold uppercase tracking-wider text-rose-300">
                  Best Japanese Cinema &amp; Anime — Oscars, Cannes, Japan Academy &amp; Box Office
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {movie.japanese_format && (
                    <Badge tone={movie.is_adult_cinema ? "crimson" : "info"}>{movie.japanese_format}</Badge>
                  )}
                  {movie.japanese_category && <Badge tone="neutral">{movie.japanese_category}</Badge>}
                  {movie.japanese_box_office && <Badge tone="gold">{movie.japanese_box_office}</Badge>}
                  {typeof movie.japanese_excellence_score === "number" && (
                    <Badge tone="crimson">
                      Japanese Cinema Score: {movie.japanese_excellence_score.toFixed(1)} / 10
                    </Badge>
                  )}
                </div>
              </div>
              {movie.japanese_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-rose-300">Honors, Box Office &amp; Consensus: </strong>
                  {movie.japanese_reason}
                </p>
              )}
              {!(typeof movie.indian_excellence_score === "number" || movie.indian_reason) &&
                !(typeof movie.korean_excellence_score === "number" || movie.korean_reason) &&
                movie.festival_awards &&
                movie.festival_awards.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {movie.festival_awards.map((fa) => (
                      <Badge key={fa} tone="teal">{fa}</Badge>
                    ))}
                  </div>
                )}
            </div>
          )}

          {(typeof movie.underrated_score === "number" || movie.underrated_reason) && (
            <div className="space-y-2 rounded-2xl border border-emerald-500/35 bg-[var(--km-emerald-soft)] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold uppercase tracking-wider text-[var(--km-emerald)]">
                  Underrated &amp; Overlooked Gem Consensus
                </div>
                {typeof movie.underrated_score === "number" && (
                  <Badge tone="emerald">
                    Underrated Score: {movie.underrated_score.toFixed(1)} / 10
                  </Badge>
                )}
              </div>
              {movie.underrated_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-[var(--km-emerald)]">Why It Belongs on Your Watchlist: </strong>
                  {movie.underrated_reason}
                </p>
              )}
            </div>
          )}

          {(typeof movie.thriller_score === "number" ||
            typeof movie.mind_bending_score === "number" ||
            movie.thriller_reason ||
            movie.mind_bending_reason) && (
            <div className="space-y-2 rounded-2xl border border-orange-500/35 bg-[var(--km-orange-soft)] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold uppercase tracking-wider text-[var(--km-orange)]">
                  Thriller &amp; Mind-Bending Architecture
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {movie.thriller_subgenre && <Badge tone="neutral">{movie.thriller_subgenre}</Badge>}
                  {typeof movie.thriller_score === "number" && (
                    <Badge tone="orange">Thriller: {movie.thriller_score.toFixed(1)} / 10</Badge>
                  )}
                  {typeof movie.mind_bending_score === "number" && (
                    <Badge tone="indigo">Mind-Bender: {movie.mind_bending_score.toFixed(1)} / 10</Badge>
                  )}
                </div>
              </div>
              {movie.thriller_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-[var(--km-orange)]">Suspense &amp; Tension Craft: </strong>
                  {movie.thriller_reason}
                </p>
              )}
              {movie.mind_bending_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-[var(--km-indigo)]">Puzzle, Timeline &amp; Twist Structure: </strong>
                  {movie.mind_bending_reason}
                </p>
              )}
            </div>
          )}

          {(typeof movie.visual_beauty_score === "number" || movie.visual_beauty_reason) && (
            <div className="space-y-2 rounded-2xl border border-teal-500/35 bg-[var(--km-teal-soft)] p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold uppercase tracking-wider text-[var(--km-teal)]">
                  Cinematography &amp; Visual Craft Highlights
                </div>
                {typeof movie.visual_beauty_score === "number" && (
                  <Badge tone="teal">
                    Visual Beauty: {movie.visual_beauty_score.toFixed(1)} / 10
                  </Badge>
                )}
              </div>
              {movie.visual_beauty_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-[var(--km-teal)]">Every-Frame-a-Painting Craft: </strong>
                  {movie.visual_beauty_reason}
                </p>
              )}
            </div>
          )}

          {(typeof movie.gore_level === "number" ||
            typeof movie.unsettlement_level === "number" ||
            movie.not_for_faint_heart ||
            (movie.banned_countries_count ?? 0) > 0 ||
            movie.gore_reason ||
            movie.ban_reason ||
            movie.unsettlement_reason) && (
            <div className="space-y-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold uppercase tracking-wider text-rose-300">
                  {typeof movie.gore_level === "number" && movie.gore_level >= 7.0
                    ? "Gore, Unsettlement & Ban Dossier (18+)"
                    : typeof movie.unsettlement_level === "number"
                    ? "Unsettlement, Bleakness & Censorship Dossier"
                    : "Global Ban & Censorship Dossier"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {typeof movie.unsettlement_level === "number" && (
                    <Badge tone="violet">
                      Unsettlement: {movie.unsettlement_level.toFixed(1)} / 10
                    </Badge>
                  )}
                  {typeof movie.gore_level === "number" && (
                    <Badge tone="crimson">
                      Gore Intensity: {movie.gore_level.toFixed(1)} / 10
                      {movie.not_for_faint_heart ? " · NOT FOR MILD HEART" : ""}
                    </Badge>
                  )}
                  {(movie.banned_countries_count ?? 0) > 0 && (
                    <Badge tone="crimson">
                      Banned in {movie.banned_countries_count} Countr{movie.banned_countries_count === 1 ? "y" : "ies"}
                    </Badge>
                  )}
                </div>
              </div>
              {movie.unsettlement_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-violet-300">Unsettlement / Scar-on-Memory Breakdown: </strong>
                  {movie.unsettlement_reason}
                </p>
              )}
              {movie.ban_reason && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-red-300">Ban / Censorship Reason: </strong>
                  {movie.ban_reason}
                </p>
              )}
              {movie.gore_reason &&
                movie.gore_reason !== movie.ban_reason &&
                (!movie.unsettlement_reason || !movie.gore_reason.startsWith(movie.unsettlement_reason)) && (
                  <p className="text-[var(--km-text)]">
                    <strong className="text-rose-200">
                      {movie.is_religious_gore ? "Religious / Cult & Gore Context: " : "Gore / Content Breakdown: "}
                    </strong>
                    {movie.gore_reason}
                  </p>
                )}
              {(movie.banned_countries_count ?? 0) > 0 && movie.banned_countries && (
                <p className="text-[var(--km-text)]">
                  <strong className="text-red-300">
                    Documented Bans / Censored Releases ({movie.banned_countries_count} countries):{" "}
                  </strong>
                  {movie.banned_countries.join(", ")}
                </p>
              )}
              {movie.audience_choice && (
                <p className="text-amber-300">
                  <strong>★ People&apos;s Choice (Reddit Consensus):</strong> Repeatedly cited across community discussions
                  {movie.reddit_mentions ? ` (${movie.reddit_mentions} indexed mentions)` : ""}.
                </p>
              )}
            </div>
          )}

          {movie.awards && movie.awards.length > 0 && (
            <div className="rounded-xl border border-[var(--km-border-strong)] bg-[rgba(229,169,60,0.08)] p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--km-accent)]">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                International Awards &amp; Honors
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {movie.awards.map((aw) => (
                  <Badge key={aw} tone="gold">{aw}</Badge>
                ))}
              </div>
            </div>
          )}

          {movie.tags && movie.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-semibold text-[var(--km-text-subtle)]">Search Tags:</span>
              {movie.tags.map((tg) => (
                <Link
                  key={tg}
                  href={`/browse?q=${encodeURIComponent(tg)}`}
                  className="rounded-full border border-[var(--km-border)] bg-[var(--km-bg-card)] px-2.5 py-0.5 text-[var(--km-text-muted)] hover:border-[var(--km-accent)] hover:text-[var(--km-accent)]"
                >
                  #{tg}
                </Link>
              ))}
            </div>
          )}

          {/* Actions, Seen-It 5-Star Prompt & Trailer */}
          <div className="flex flex-wrap items-center gap-3">
            <QuickRateButton
              movieId={movie.id}
              movieTitle={movie.title}
              releaseYear={movie.release_year}
              currentAvg={movie.member_rating_avg}
              currentCount={movie.member_rating_count}
              variant="button"
            />
            <MemberActionsBar movieId={movie.id} initialLists={memberLists} />
            <TrailerModalButton youtubeKey={movie.trailer_youtube_key} movieTitle={movie.title} />
          </div>

          {/* Where to Watch (JustWatch Credit) + Plain-text External Links */}
          <div className="space-y-2 border-t border-[var(--km-border)] pt-4">
            <div className="text-xs font-semibold text-[var(--km-text)]">
              Where to Watch (India · Data credited to JustWatch / TMDB)
            </div>
            {movie.watch_providers.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {movie.watch_providers.map((wp, idx) => (
                  <span
                    key={`${wp.provider_name}-${idx}`}
                    className="rounded-lg border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1 text-xs text-[var(--km-text)]"
                  >
                    {wp.provider_name} <span className="text-[var(--km-text-subtle)]">({wp.provider_type})</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--km-text-subtle)]">
                No streaming providers listed yet.
              </p>
            )}

            {/* Plain text outbound links only — never copy IMDb/RT/Google/Douban scores */}
            <div className="flex flex-wrap gap-4 pt-2 text-xs">
              <a
                href={
                  movie.imdb_id
                    ? `https://www.imdb.com/title/${movie.imdb_id}/`
                    : `https://www.imdb.com/find/?q=${encodeURIComponent(`${movie.title} ${movie.release_year}`)}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--km-text-muted)] hover:text-[var(--km-accent)] underline"
              >
                View on IMDb <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={
                  movie.rottentomatoes_slug
                    ? `https://www.rottentomatoes.com/m/${movie.rottentomatoes_slug}`
                    : `https://www.rottentomatoes.com/search?search=${encodeURIComponent(movie.title)}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--km-text-muted)] hover:text-[var(--km-accent)] underline"
              >
                Critics on Rotten Tomatoes <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(`${movie.title} ${movie.release_year} movie critic reviews`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--km-text-muted)] hover:text-[var(--km-accent)] underline"
              >
                Google Critics Reviews <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              {["zh", "cn", "yue"].includes(movie.original_language) && (
                <a
                  href={`https://search.douban.com/movie/subject_search?search_text=${encodeURIComponent(movie.original_title || movie.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--km-text-muted)] hover:text-[var(--km-accent)] underline"
                >
                  View on Douban <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
              <Link href="/copyright" className="text-[var(--km-text-subtle)] hover:text-[var(--km-accent)]">
                Report a copyright issue
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* KurScore Review + Parental Guide */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
          <h2 className="text-xl font-bold text-[var(--km-text)]">Raja&apos;s KurScore Review</h2>
          {movie.kur_review_verdict || movie.kur_review_body ? (
            <div className="mt-3 space-y-3 text-sm text-[var(--km-text-muted)]">
              {movie.kur_review_verdict && (
                <p className="rounded-xl border border-[var(--km-border-strong)] bg-[rgba(229,169,60,0.08)] p-3 font-medium text-[var(--km-text)]">
                  {movie.kur_review_verdict}
                </p>
              )}
              {movie.kur_review_story && <p><strong>Story:</strong> {movie.kur_review_story}</p>}
              {movie.kur_review_performances && <p><strong>Performances:</strong> {movie.kur_review_performances}</p>}
              {movie.kur_review_direction_music && <p><strong>Direction &amp; Music:</strong> {movie.kur_review_direction_music}</p>}
              {movie.kur_review_who_should_watch && <p><strong>Who Should Watch:</strong> {movie.kur_review_who_should_watch}</p>}
              {movie.kur_review_body && <p>{movie.kur_review_body}</p>}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[var(--km-text-subtle)]">
              Editorial review has not been written yet. Add Raja&apos;s original review from the Admin panel.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[var(--km-text)]">Parental Guide (Original)</h2>
            <Badge tone={movie.parental_guide.status === "approved" ? "emerald" : movie.parental_guide.status === "draft" ? "gold" : "neutral"}>
              {movie.parental_guide.status === "approved"
                ? `Min Age ${movie.parental_guide.suggested_min_age || "—"}`
                : movie.parental_guide.status === "draft"
                ? `DRAFT — Needs Review (Min Age ${movie.parental_guide.suggested_min_age || "18"})`
                : "Not reviewed yet"}
            </Badge>
          </div>

          {movie.parental_guide.status === "unreviewed" ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[var(--km-bg-muted)] p-4 text-xs text-[var(--km-text-muted)]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--km-accent)]" aria-hidden="true" />
              <span>
                Not reviewed yet. Unreviewed films are excluded from the Kids Safe section until Raja approves the guide in Admin.
              </span>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5 text-xs">
              {[
                { label: "Violence", value: movie.parental_guide.violence },
                { label: "Scary scenes", value: movie.parental_guide.scary_scenes },
                { label: "Language", value: movie.parental_guide.language },
                { label: "Romance & adult content", value: movie.parental_guide.romance_adult },
                { label: "Drugs & alcohol", value: movie.parental_guide.drugs_alcohol },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between rounded-lg bg-[var(--km-bg-muted)] px-3 py-2">
                  <span className="text-[var(--km-text-muted)]">{row.label}</span>
                  <span className="font-semibold text-[var(--km-text)]">{row.value}</span>
                </div>
              ))}
              {movie.parental_guide.original_note && (
                <p className="pt-1 text-[var(--km-text-muted)]">{movie.parental_guide.original_note}</p>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Cast & Crew */}
      {(movie.cast_members.length > 0 || movie.crew_members.length > 0) && (
        <section className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
          <h2 className="text-xl font-bold text-[var(--km-text)]">Cast &amp; Crew</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {movie.cast_members.map((c, idx) => (
              <div key={`${c.name}-${idx}`} className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-3 text-xs">
                <div className="font-semibold text-[var(--km-text)]">{c.name}</div>
                <div className="text-[var(--km-text-subtle)]">{c.character}</div>
              </div>
            ))}
            {movie.crew_members.map((c, idx) => (
              <div key={`${c.name}-crew-${idx}`} className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-3 text-xs">
                <div className="font-semibold text-[var(--km-text)]">{c.name}</div>
                <div className="text-[var(--km-accent)]">{c.job}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-[var(--km-text-subtle)]">Film credits data: TMDB</p>
        </section>
      )}

      {/* Audience Pulse + Member Reviews */}
      <div className="grid gap-6 lg:grid-cols-2">
        <AudiencePulseWidget movieId={movie.id} initialPulse={movie.audience_pulse} />
        <MemberReviewsSection movieId={movie.id} initialReviews={reviews} />
      </div>

      {/* Similar Movies */}
      {similarMovies.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[var(--km-text)]">Similar Movies</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {similarMovies.map((m) => (
              <MovieCard
                key={m.id}
                movie={m}
                initialWatchlisted={memberLists.watchlist.includes(m.id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
