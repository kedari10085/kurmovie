import Link from "next/link";
import { cookies } from "next/headers";
import { Award, Film, Flame, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { KurScoreRing } from "@/components/ui/KurScoreRing";
import { MoviePoster } from "@/components/movies/MoviePoster";
import { MovieRow } from "@/components/movies/MovieRow";
import { SponsoredSpotlight } from "@/components/movies/SponsoredSpotlight";
import { TasteOnboardingCard } from "@/components/movies/TasteOnboardingCard";
import { getEditorialListBySlug, getLanguageTabs, getMemberLists, getPromotions, getTasteProfile } from "@/lib/catalog-service";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";
import { DEVICE_COOKIE_NAME, TASTE_COOKIE_NAME } from "@/lib/constants";
import { buildForYouFeed, buildLanguageSlates } from "@/lib/movie-queries";
import type { TasteProfile } from "@/types/kurmovie";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; sub?: string }>;
}) {
  const { tab, sub } = await searchParams;
  const activeTab = tab || "en";
  const worldSub = sub || "all";

  const movies = await getHydratedMovies();
  const tabs = getLanguageTabs();
  const promotions = getPromotions(false);

  const cookieStore = await cookies();
  const deviceId = cookieStore.get(DEVICE_COOKIE_NAME)?.value || "";
  const watchlistIds = deviceId ? getMemberLists(deviceId).watchlist : [];

  let taste: TasteProfile | null = null;
  const rawTaste = cookieStore.get(TASTE_COOKIE_NAME)?.value;
  if (rawTaste) {
    try {
      taste = JSON.parse(rawTaste) as TasteProfile;
    } catch {
      taste = null;
    }
  } else if (deviceId) {
    taste = getTasteProfile(deviceId);
  }

  const heroMovie =
    movies.find((m) => m.is_featured_hero && m.original_language === activeTab) ||
    movies.find((m) => m.is_featured_hero) ||
    movies[0];

  const forYouItems = buildForYouFeed(movies, taste);
  const slates = buildLanguageSlates(movies, activeTab, worldSub);
  const activeTabMeta = tabs.find((t) => t.code === activeTab) || tabs[0];

  const moviesById = new Map(movies.map((m) => [m.id, m]));
  const chinese100List = getEditorialListBySlug("best-100-chinese-movies");
  const martial100List = getEditorialListBySlug("best-100-martial-arts-movies");
  const chineseShowcase = (chinese100List?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const martialShowcase = (martial100List?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));

  const kidsAndFamily = movies
    .filter((m) => ["1-3", "4-6", "7-12", "whole-family"].includes(m.age_group) && m.parental_guide.status === "approved")
    .slice(0, 12);

  const moods = [
    { label: "Feel-Good", href: "/browse?genre=Comedy" },
    { label: "Thrilling", href: "/browse?genre=Thriller" },
    { label: "Emotional", href: "/browse?genre=Drama" },
    { label: "Mind-Bending", href: "/browse?genre=Mystery" },
    { label: "Kids Safe (1–12)", href: "/browse?age=kids" },
    { label: "Teens (13–17)", href: "/browse?age=13-17" },
    { label: "Whole Family", href: "/browse?age=whole-family" },
    { label: "Oscar Winners", href: "/lists/best-oscar-winners" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:px-6 sm:py-8">
      {/* Main Hero Masthead */}
      <section className="rounded-3xl border border-[var(--km-border)] bg-gradient-to-r from-[var(--km-bg-elevated)] via-[var(--km-bg-card)] to-[var(--km-bg)] px-6 py-7 sm:px-10 sm:py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <Badge tone="gold">
              <Award className="h-3 w-3" aria-hidden="true" />
              Original Cinema Guide &amp; Discovery
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight text-[var(--km-text)] sm:text-5xl">
              Know Your Movies
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--km-text-muted)]">
              Curated film discovery across world and Indian cinema with KurScore ratings, international festival &amp; Oscar honors, franchise links, and clear 18+, gore, horror, and romance content advisories.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/lists/best-100-chinese-movies"
              className="rounded-xl border border-[var(--km-border-strong)] bg-[var(--km-bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--km-accent)] hover:bg-[var(--km-bg-muted)]"
            >
              Best 100 Chinese Movies →
            </Link>
            <Link
              href="/lists/best-100-martial-arts-movies"
              className="rounded-xl border border-[var(--km-border-strong)] bg-[var(--km-bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--km-accent)] hover:bg-[var(--km-bg-muted)]"
            >
              Best 100 Martial Arts Movies →
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Spotlight */}
      {heroMovie && (
        <section className="relative overflow-hidden rounded-3xl border border-[var(--km-border)] bg-gradient-to-br from-[var(--km-bg-elevated)] via-[var(--km-bg-card)] to-[var(--km-bg)] p-6 sm:p-10">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_220px]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="crimson">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Raja&apos;s Spotlight
                </Badge>
                <Badge tone="neutral">{heroMovie.region}</Badge>
                <Badge tone="info">{heroMovie.age_group === "whole-family" ? "Whole Family" : `Age ${heroMovie.age_group}`}</Badge>
                {heroMovie.is_oscar_winner && <Badge tone="gold">Oscar Winner</Badge>}
              </div>

              <h2 className="text-3xl font-bold leading-tight text-[var(--km-text)] sm:text-4xl">
                {heroMovie.title}{" "}
                <span className="text-xl font-normal text-[var(--km-text-subtle)] sm:text-2xl">
                  ({heroMovie.release_year})
                </span>
              </h2>

              <p className="max-w-2xl text-sm leading-relaxed text-[var(--km-text-muted)] sm:text-base">
                {heroMovie.synopsis}
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <KurScoreRing score={heroMovie.kur_score} size="md" />
                {heroMovie.audience_pulse.is_visible && heroMovie.audience_pulse.smoothed_average && (
                  <div className="sm:border-l sm:border-[var(--km-border)] sm:pl-4 leading-tight">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--km-info)]">
                      Audience Pulse
                    </div>
                    <div className="text-lg font-bold text-[var(--km-text)]">
                      {heroMovie.audience_pulse.smoothed_average}/10
                      <span className="ml-1.5 text-xs font-normal text-[var(--km-text-subtle)]">
                        ({heroMovie.audience_pulse.total_votes} votes)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/movies/${heroMovie.slug}`}
                  className="rounded-xl bg-[var(--km-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--km-accent-contrast)] hover:brightness-110"
                >
                  Read Full Review &amp; Guide
                </Link>
                <Link
                  href="/browse"
                  className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] px-5 py-2.5 text-sm font-medium text-[var(--km-text)] hover:border-[var(--km-border-strong)]"
                >
                  Explore All Films
                </Link>
              </div>
            </div>

            <div className="mx-auto w-44 sm:w-52">
              <Link href={`/movies/${heroMovie.slug}`}>
                <MoviePoster movie={heroMovie} priority />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* One-time Taste Onboarding */}
      <TasteOnboardingCard catalogMovies={movies} initialTaste={taste} />

      {/* For You Personalized Slate (First Slate when configured) */}
      {forYouItems.length > 0 && (
        <MovieRow
          title="For You — Based on Your Taste"
          seeAllHref="/profile"
          items={forYouItems.map((r) => ({ movie: r.movie, reason: r.reason }))}
          watchlistIds={watchlistIds}
        />
      )}

      {/* Sponsored Slot (Visible only when an admin-published, warranty-verified promotion exists) */}
      {promotions.length > 0 && <SponsoredSpotlight promotion={promotions[0]} />}

      {/* 7 Language Tabs (URL-synced for sharing & SEO) */}
      <section aria-label="Cinema by language" className="space-y-6">
        <div className="flex flex-col gap-3 border-b border-[var(--km-border)] pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="km-hide-scrollbar flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Language tabs">
            {tabs.map((t) => {
              const selected = t.code === activeTab;
              return (
                <Link
                  key={t.code}
                  href={`/?tab=${encodeURIComponent(t.code)}`}
                  role="tab"
                  aria-selected={selected}
                  className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    selected
                      ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)]"
                      : "border-[var(--km-border)] bg-[var(--km-bg-elevated)] text-[var(--km-text-muted)] hover:text-[var(--km-text)]"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </div>
          <span className="text-[11px] text-[var(--km-text-subtle)]">
            Quality threshold: min {activeTabMeta?.min_vote_count || 300} TMDB votes
          </span>
        </div>

        {/* World & Oscar Sub-tabs */}
        {activeTab === "world" && (
          <div className="flex flex-wrap gap-2">
            {[
              { code: "all", label: "All World & Oscar" },
              { code: "ko", label: "Korean" },
              { code: "ja", label: "Japanese & Anime" },
              { code: "oscar", label: "Oscar Winners" },
              { code: "other", label: "French, Iranian & Global" },
            ].map((st) => (
              <Link
                key={st.code}
                href={`/?tab=world&sub=${st.code}`}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
                  worldSub === st.code
                    ? "border-[var(--km-accent)] bg-[rgba(229,169,60,0.16)] text-[var(--km-accent)]"
                    : "border-[var(--km-border)] bg-[var(--km-bg-card)] text-[var(--km-text-muted)]"
                }`}
              >
                {st.label}
              </Link>
            ))}
          </div>
        )}

        {/* Language Slates */}
        <div className="space-y-9">
          {slates.map((slate) => (
            <MovieRow
              key={slate.key}
              title={`${activeTabMeta?.label || "Cinema"} · ${slate.title}`}
              seeAllHref={`/browse?lang=${encodeURIComponent(activeTab)}&list=${encodeURIComponent(slate.key)}`}
              items={slate.movies.map((movie) => ({ movie }))}
              watchlistIds={watchlistIds}
            />
          ))}
        </div>
      </section>

      {/* Curated 100 Showcases (Best 100 Chinese + Best 100 Martial Arts) */}
      {chineseShowcase.length > 0 && (
        <MovieRow
          title="Best 100 Chinese Movies — Starter Draft Highlights"
          seeAllHref="/lists/best-100-chinese-movies"
          items={chineseShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {martialShowcase.length > 0 && (
        <MovieRow
          title="Best 100 Martial Arts Movies — Starter Draft Highlights"
          seeAllHref="/lists/best-100-martial-arts-movies"
          items={martialShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {/* Best Of Strip (Section 14) */}
      <section className="rounded-3xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--km-text)]">Best-Of Editorial Lists</h2>
            <p className="text-xs text-[var(--km-text-muted)]">
              Original KurMovie lists — drafted from catalog ratings and published after Raja&apos;s review.
            </p>
          </div>
          <Link href="/lists" className="text-xs font-semibold text-[var(--km-accent)] hover:underline">
            View all lists →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/lists/best-100-chinese-movies", title: "Best 100 Chinese Movies", sub: "Mainland, Hong Kong & Taiwan classics", Icon: Award },
            { href: "/lists/best-100-martial-arts-movies", title: "Best 100 Martial Arts Movies", sub: "Wuxia, Kung Fu, Samurai & action canons", Icon: Flame },
            { href: "/lists/kurmovie-100", title: "KurMovie 100", sub: "All-time draft across languages", Icon: Film },
            { href: "/lists/best-oscar-winners", title: "Best Oscar Winners", sub: "Academy Award picks", Icon: Award },
            { href: "/lists/best-for-kids-and-families", title: "Kids & Families", sub: "Verified safe watches", Icon: Users },
            { href: "/lists/hidden-gems", title: "Hidden Gems", sub: "High craft, underseen", Icon: Flame },
          ].map(({ href, title, sub: subtitle, Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-start gap-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4 hover:border-[var(--km-border-strong)]"
            >
              <div className="rounded-xl bg-[var(--km-bg-muted)] p-2 text-[var(--km-accent)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[var(--km-text)]">{title}</div>
                <div className="text-xs text-[var(--km-text-subtle)]">{subtitle}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Mood & Age Discovery Pills */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--km-text)]">Browse by Mood &amp; Age Suitability</h2>
        <div className="flex flex-wrap gap-2">
          {moods.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="rounded-full border border-[var(--km-border)] bg-[var(--km-bg-card)] px-4 py-2 text-xs font-medium text-[var(--km-text-muted)] hover:border-[var(--km-border-strong)] hover:text-[var(--km-text)]"
            >
              {m.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Kids & Whole Family Safe Zone */}
      {kidsAndFamily.length > 0 && (
        <section className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[var(--km-kids-accent)]" aria-hidden="true" />
              <div>
                <h2 className="text-xl font-bold text-[var(--km-text)]">Kids &amp; Whole Family Verified</h2>
                <p className="text-xs text-[var(--km-text-muted)]">
                  Only approved, age-verified titles appear here — adult-flagged films are strictly excluded.
                </p>
              </div>
            </div>
            <Link href="/browse?age=kids" className="text-xs font-semibold text-[var(--km-kids-accent)] hover:underline">
              Explore Kids Safe Zone →
            </Link>
          </div>

          <MovieRow
            title="Approved Kids & Family Picks"
            items={kidsAndFamily.map((movie) => ({ movie }))}
            watchlistIds={watchlistIds}
          />
        </section>
      )}
    </div>
  );
}
