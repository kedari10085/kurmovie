import Link from "next/link";
import { cookies } from "next/headers";
import { Award, Film, Flame, Search, ShieldAlert, ShieldCheck, Sparkles, Users } from "lucide-react";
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
  const gore100List = getEditorialListBySlug("top-100-gore-movies");
  const bannedList = getEditorialListBySlug("most-banned-movies");
  const horror100List = getEditorialListBySlug("best-100-horror-movies");
  const disturbingList = getEditorialListBySlug("most-disturbing-and-unsettling-movies");
  const breathtakingList = getEditorialListBySlug("most-beautiful-and-breathtaking-movies");
  const thrillerList = getEditorialListBySlug("best-thrillers-of-all-time");
  const mindBendingList = getEditorialListBySlug("best-mind-bending-movies");
  const underratedList = getEditorialListBySlug("best-underrated-movies");
  const bestAnimationList = getEditorialListBySlug("best-animation-movies");
  const bestAnimeList = getEditorialListBySlug("best-anime-movies");
  const bestIndianList = getEditorialListBySlug("best-indian-movies");
  const bestKoreanList = getEditorialListBySlug("best-korean-movies");
  const bestJapaneseList = getEditorialListBySlug("best-japanese-movies");
  const chineseShowcase = (chinese100List?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const martialShowcase = (martial100List?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const goreShowcase = (gore100List?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const bannedShowcase = (bannedList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const horrorShowcase = (horror100List?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const disturbingShowcase = (disturbingList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const breathtakingShowcase = (breathtakingList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const thrillerShowcase = (thrillerList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const mindBendingShowcase = (mindBendingList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const underratedShowcase = (underratedList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const animationShowcase = (bestAnimationList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const animeShowcase = (bestAnimeList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const indianShowcase = (bestIndianList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const koreanShowcase = (bestKoreanList?.items || [])
    .slice(0, 12)
    .map((it) => moviesById.get(it.movie_id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const japaneseShowcase = (bestJapaneseList?.items || [])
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
    { label: "Top Animation", href: "/lists/best-animation-movies" },
    { label: "Best Anime", href: "/lists/best-anime-movies" },
    { label: "Japanese Cinema", href: "/lists/best-japanese-movies" },
    { label: "Korean Cinema", href: "/lists/best-korean-movies" },
    { label: "Indian 300", href: "/lists/best-indian-movies" },
    { label: "Underrated Gems", href: "/lists/best-underrated-movies" },
    { label: "Oscar Winners", href: "/lists/best-oscar-winners" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:px-6 sm:py-8">
      {/* Unified Sleek Cinematic Hero ("Know Your Movies" + Quick Discovery + Spotlight) */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--km-border-strong)] bg-gradient-to-br from-[var(--km-bg-elevated)] via-[var(--km-bg-card)] to-[var(--km-bg)] p-6 shadow-xl sm:p-9">
        <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_0.95fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="gold">
                <Award className="h-3 w-3" aria-hidden="true" />
                KurMovie Cinema Intelligence
              </Badge>
              <Badge tone="info">{movies.length} Curated Films</Badge>
            </div>

            <div>
              <h1 className="text-4xl font-bold tracking-tight text-[var(--km-text)] sm:text-6xl">
                Know Your <span className="text-[var(--km-accent)]">Movies</span>
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--km-text-muted)] sm:text-base">
                Separate Critic (KurScore) and Audience ratings, international festival &amp; Oscar honors, release year tags, and transparent 18+, gore, horror, and romance advisories before you watch.
              </p>
            </div>

            <form action="/browse" method="get" className="flex max-w-xl gap-2" role="search">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--km-text-subtle)]" aria-hidden="true" />
                <input
                  type="search"
                  name="q"
                  placeholder="Search title, year (e.g. 2000), actor, Oscar, 18+, Gore..."
                  className="w-full rounded-xl border border-[var(--km-border-strong)] bg-[var(--km-bg)] py-2.5 pl-10 pr-3 text-sm text-[var(--km-text)] placeholder:text-[var(--km-text-subtle)] focus:border-[var(--km-accent)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[var(--km-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--km-accent-contrast)] hover:brightness-110 cursor-pointer"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { href: "/lists/best-thrillers-of-all-time", label: "Best Thrillers (240)" },
                { href: "/lists/best-mind-bending-movies", label: "Mind-Bending & Twists (137)" },
                { href: "/lists/most-beautiful-and-breathtaking-movies", label: "Most Beautiful & Breathtaking" },
                { href: "/lists/most-disturbing-and-unsettling-movies", label: "Most Disturbing & Unsettling" },
                { href: "/lists/most-banned-movies", label: "Most Banned Movies (By Country)" },
                { href: "/lists/best-100-horror-movies", label: "Best 100 Horror Movies" },
                { href: "/lists/top-100-gore-movies", label: "Top 100+ Gore Movies" },
                { href: "/lists/best-100-chinese-movies", label: "Best 100 Chinese Movies" },
                { href: "/lists/best-100-martial-arts-movies", label: "Best 100 Martial Arts" },
                { href: "/browse?tag=People%27s%20Choice", label: "★ People's Choice" },
                { href: "/browse?tag=Mind-Bending", label: "Mind-Benders" },
                { href: "/browse?tag=Breathtaking", label: "Breathtaking Visuals" },
                { href: "/browse?tag=Unsettling", label: "Unsettling / Bleak" },
              ].map((pill) => (
                <Link
                  key={pill.href}
                  href={pill.href}
                  className="rounded-full border border-[var(--km-border)] bg-[var(--km-bg-elevated)] px-3 py-1 font-medium text-[var(--km-text-muted)] hover:border-[var(--km-accent)] hover:text-[var(--km-accent)]"
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>

          {heroMovie && (
            <div className="grid items-center gap-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg)]/70 p-4 sm:grid-cols-[1fr_145px]">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone="crimson">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Raja&apos;s Spotlight
                  </Badge>
                  {heroMovie.is_oscar_winner && <Badge tone="gold">Oscar</Badge>}
                </div>
                <h2 className="text-xl font-bold leading-snug text-[var(--km-text)]">
                  {heroMovie.title}{" "}
                  <span className="text-sm font-normal text-[var(--km-text-subtle)]">
                    ({heroMovie.release_year})
                  </span>
                </h2>
                <p className="line-clamp-3 text-xs leading-relaxed text-[var(--km-text-muted)]">
                  {heroMovie.synopsis}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <KurScoreRing score={heroMovie.kur_score} size="sm" />
                  <Link
                    href={`/movies/${heroMovie.slug}`}
                    className="rounded-xl bg-[var(--km-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--km-accent-contrast)] hover:brightness-110"
                  >
                    Read Review &amp; Rate
                  </Link>
                </div>
              </div>

              <Link href={`/movies/${heroMovie.slug}`} className="mx-auto block w-32 sm:w-full">
                <MoviePoster movie={heroMovie} priority />
              </Link>
            </div>
          )}
        </div>
      </section>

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

      {goreShowcase.length > 0 && (
        <MovieRow
          title="Top 100+ Gore & Extreme Horror (18+ · Not for Mild Heart)"
          seeAllHref="/lists/top-100-gore-movies"
          items={goreShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {bannedShowcase.length > 0 && (
        <MovieRow
          title="Most Banned & Censored Movies Globally (By Country Count)"
          seeAllHref="/lists/most-banned-movies"
          items={bannedShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {horrorShowcase.length > 0 && (
        <MovieRow
          title="Best 100 Horror Movies of All Time — Essentials"
          seeAllHref="/lists/best-100-horror-movies"
          items={horrorShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {thrillerShowcase.length > 0 && (
        <MovieRow
          title="Best Thrillers & Suspense Classics — Every Twist & Tension"
          seeAllHref="/lists/best-thrillers-of-all-time"
          items={thrillerShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {mindBendingShowcase.length > 0 && (
        <MovieRow
          title="Mind-Bending Cinema — Puzzles, Time-Loops & Twists"
          seeAllHref="/lists/best-mind-bending-movies"
          items={mindBendingShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {animationShowcase.length > 0 && (
        <MovieRow
          title="Top Animation Films of All Time — FilmsGraph, IMDb, RT & Oscar Consensus"
          seeAllHref="/lists/best-animation-movies"
          items={animationShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {animeShowcase.length > 0 && (
        <MovieRow
          title="Best Anime Movies of All Time — Ghibli, Kon, Shinkai & Modern Classics"
          seeAllHref="/lists/best-anime-movies"
          items={animeShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {japaneseShowcase.length > 0 && (
        <MovieRow
          title="Best Japanese Cinema & Anime — Live-Action, Adults 18+, Manga & Box Office"
          seeAllHref="/lists/best-japanese-movies"
          items={japaneseShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {koreanShowcase.length > 0 && (
        <MovieRow
          title="Best Korean Cinema — Oscars, Cannes, 10M+ Box Office & Reddit Gems"
          seeAllHref="/lists/best-korean-movies"
          items={koreanShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {indianShowcase.length > 0 && (
        <MovieRow
          title="Best Indian Cinema (Top 300) — National Awards, Oscar Entries & Global Winners"
          seeAllHref="/lists/best-indian-movies"
          items={indianShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {underratedShowcase.length > 0 && (
        <MovieRow
          title="Most Underrated & Overlooked Gems — Good But Not Known to All"
          seeAllHref="/lists/best-underrated-movies"
          items={underratedShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {breathtakingShowcase.length > 0 && (
        <MovieRow
          title="Most Beautiful & Breathtaking Cinema — Every Frame a Painting"
          seeAllHref="/lists/most-beautiful-and-breathtaking-movies"
          items={breathtakingShowcase.map((movie) => ({ movie }))}
          watchlistIds={watchlistIds}
        />
      )}

      {disturbingShowcase.length > 0 && (
        <MovieRow
          title="Most Disturbing & Unsettling Movies — Scar on Memory"
          seeAllHref="/lists/most-disturbing-and-unsettling-movies"
          items={disturbingShowcase.map((movie) => ({ movie }))}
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
            { href: "/lists/best-japanese-movies", title: "Best Japanese Cinema & Anime", sub: "300 Kurosawa, Ozu, Kore-eda, 18+ New Wave, Live-Action Manga & Ghibli/Satoshi Kon/Box-Office classics", Icon: Award },
            { href: "/lists/best-korean-movies", title: "Best Korean Cinema of All Time", sub: "213+ Oscar, Cannes, Venice, Blue Dragon, Baeksang, 10M+ Box Office & Reddit gems", Icon: Award },
            { href: "/lists/best-indian-movies", title: "Best Indian Cinema of All Time (Top 300)", sub: "Strictly capped 300-film multi-language canon: National Awards, Oscar entries, Santosh & Cannes/Venice winners", Icon: Sparkles },
            { href: "/lists/best-animation-movies", title: "Best Animation Movies of All Time", sub: "168+ FilmsGraph, Oscar, Pixar, Ghibli, Stop-Motion, Donghua & Indian picks", Icon: Film },
            { href: "/lists/best-anime-movies", title: "Best Anime Movies of All Time", sub: "68+ Reddit, MAL, RT & BFI consensus anime masterworks with Oscar & mood tags", Icon: Sparkles },
            { href: "/lists/best-underrated-movies", title: "Most Underrated & Overlooked Gems", sub: "253+ vetted overlooked standouts from BuzzFeed, PureWow, RT, TIME & Reddit", Icon: Sparkles },
            { href: "/lists/best-thrillers-of-all-time", title: "Best Thrillers of All Time", sub: "240 Hitchcock, Neo-Noir, Korean, Indian & global suspense classics", Icon: Flame },
            { href: "/lists/best-mind-bending-movies", title: "Best Mind-Bending Cinema", sub: "137 puzzle-box, time-loop, unreliable narrator & twist picks", Icon: Sparkles },
            { href: "/lists/most-beautiful-and-breathtaking-movies", title: "Most Beautiful & Breathtaking", sub: "191 painterly, breathtaking & cinematography icons", Icon: Sparkles },
            { href: "/lists/most-disturbing-and-unsettling-movies", title: "Most Disturbing & Unsettling", sub: "156 scar-on-memory bleak, psychological & extreme picks", Icon: ShieldAlert },
            { href: "/lists/most-banned-movies", title: "Most Banned Movies Globally", sub: "98 films ranked by country bans (Religious, Political, Horror & More)", Icon: ShieldAlert },
            { href: "/lists/best-100-horror-movies", title: "Best 100 Horror Movies", sub: "100 classic, folk, supernatural, Asian & gore horror icons", Icon: Flame },
            { href: "/lists/top-100-gore-movies", title: "Top 100+ Gore Movies", sub: "182 extreme picks (High → Low), ★ People's Choice & bans", Icon: Flame },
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
