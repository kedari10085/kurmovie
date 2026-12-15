"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Award, Search, Share2, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { KurScoreRing } from "@/components/ui/KurScoreRing";
import { MoviePoster, PeoplesChoiceStrip } from "@/components/movies/MoviePoster";
import { QuickRateButton } from "@/components/movies/QuickRateModal";
import { TrailerModalButton } from "@/components/movies/TrailerModalButton";
import type { EditorialListRecord, MovieRecord } from "@/types/kurmovie";

export function ListDetailClient({
  list,
  moviesById,
}: {
  list: EditorialListRecord;
  moviesById: Record<number, MovieRecord>;
}) {
  const [langFilter, setLangFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [sortBy, setSortBy] = useState("rank");
  const [searchText, setSearchText] = useState("");
  const [copied, setCopied] = useState(false);

  const entries = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const filtered = list.items
      .map((item) => ({ ...item, movie: moviesById[item.movie_id] }))
      .filter((entry) => Boolean(entry.movie))
      .filter((entry) => {
        const m = entry.movie;
        if (langFilter !== "all") {
          if (langFilter === "zh") {
            if (!["zh", "cn", "yue"].includes(m.original_language)) return false;
          } else if (m.original_language !== langFilter) {
            return false;
          }
        }
        if (yearFilter !== "all") {
          if (yearFilter === "2020s" && m.release_year < 2020) return false;
          else if (yearFilter === "2010s" && (m.release_year < 2010 || m.release_year > 2019)) return false;
          else if (yearFilter === "2000s" && (m.release_year < 2000 || m.release_year > 2009)) return false;
          else if (yearFilter === "1990s" && (m.release_year < 1990 || m.release_year > 1999)) return false;
          else if (yearFilter === "pre-1990" && m.release_year >= 1990) return false;
          else if (/^\d{4}$/.test(yearFilter) && m.release_year !== Number(yearFilter)) return false;
        }
        if (tagFilter === "oscar" && !m.is_oscar_winner && !(m.awards || []).some((a) => /oscar|academy/i.test(a))) return false;
        if (tagFilter === "award" && !(m.awards || []).length && !m.is_oscar_winner) return false;
        if (tagFilter === "18+" && m.age_group !== "18+") return false;
        if (tagFilter === "gore" && !(m.content_flags || []).some((f) => /gore|violence/i.test(f))) return false;
        if (tagFilter === "mild-heart" && !m.not_for_faint_heart) return false;
        if (tagFilter === "audience-choice" && !m.audience_choice) return false;
        if (tagFilter === "religious" && !m.is_religious_gore) return false;
        if (tagFilter === "banned" && !((m.banned_countries_count ?? 0) > 0)) return false;
        if (tagFilter === "unsettling" && !m.is_unsettling && typeof m.unsettlement_level !== "number") return false;
        if (tagFilter === "breathtaking" && !m.is_breathtaking && typeof m.visual_beauty_score !== "number") return false;
        if (tagFilter === "thriller" && !m.is_thriller_essential && typeof m.thriller_score !== "number") return false;
        if (tagFilter === "mind-bending" && !m.is_mind_bending && typeof m.mind_bending_score !== "number") return false;
        if (tagFilter === "underrated" && !m.is_underrated_gem && typeof m.underrated_score !== "number") return false;
        if (tagFilter === "anime" && !m.is_anime) return false;
        if (tagFilter === "animation" && !m.is_animation_essential && typeof m.animation_score !== "number" && !m.genres.includes("Animation")) return false;
        if (tagFilter === "indian" && !m.is_indian_essential && typeof m.indian_excellence_score !== "number") return false;
        if (tagFilter === "korean" && !m.is_korean_essential && typeof m.korean_excellence_score !== "number") return false;
        if (tagFilter === "japanese" && !m.is_japanese_essential && typeof m.japanese_excellence_score !== "number") return false;
        if (tagFilter === "ja-live-action" && !((m.is_japanese_essential || m.original_language === "ja") && m.japanese_format?.startsWith("Live-Action"))) return false;
        if (tagFilter === "ja-adults" && !(m.is_adult_cinema || (m.age_group === "18+" && (m.is_japanese_essential || m.original_language === "ja")))) return false;
        if (tagFilter === "ja-manga" && !m.is_manga_adaptation) return false;
        if (tagFilter === "ja-box-office" && !(m.japanese_box_office || (m.is_japanese_essential && m.is_box_office_hit))) return false;
        if (tagFilter === "10m-club" && !(m.korean_admissions && m.korean_admissions.includes("10M+"))) return false;
        if (tagFilter === "box-office" && !m.is_box_office_hit && !m.korean_admissions) return false;
        if (tagFilter === "national-award" && !m.is_national_award) return false;
        if (tagFilter === "oscar-entry" && !m.is_oscar_entry && !m.is_oscar_winner) return false;
        if (tagFilter === "festival-winner" && (!m.festival_awards || m.festival_awards.length === 0)) return false;
        if (tagFilter === "horror" && !m.genres.includes("Horror") && !(m.content_flags || []).some((f) => /horror/i.test(f))) return false;
        if (tagFilter === "romance" && !m.genres.includes("Romance") && !(m.content_flags || []).some((f) => /romanc|sex/i.test(f))) return false;
        if (q) {
          const blob = [
            m.title,
            m.original_title || "",
            String(m.release_year),
            m.region,
            m.title_type || "",
            m.franchise || "",
            m.gore_reason || "",
            m.ban_reason || "",
            m.unsettlement_reason || "",
            m.visual_beauty_reason || "",
            m.thriller_reason || "",
            m.thriller_subgenre || "",
            m.mind_bending_reason || "",
            m.underrated_reason || "",
            m.animation_reason || "",
            m.animation_medium || "",
            m.indian_reason || "",
            m.indian_industry || "",
            m.korean_reason || "",
            m.korean_category || "",
            m.korean_admissions || "",
            m.japanese_reason || "",
            m.japanese_category || "",
            m.japanese_format || "",
            m.japanese_box_office || "",
            ...(m.festival_awards || []),
            ...m.genres,
            ...(m.awards || []),
            ...(m.tags || []),
            ...(m.content_flags || []),
            ...(m.banned_countries || []),
            ...m.cast_members.map((c) => c.name),
            ...m.crew_members.map((c) => c.name),
          ]
            .join(" ")
            .toLowerCase();
          if (!blob.includes(q)) return false;
        }
        return true;
      });
    if (sortBy === "animation") {
      return [...filtered].sort(
        (a, b) =>
          (b.movie.animation_score ?? -1) - (a.movie.animation_score ?? -1) ||
          (b.movie.reddit_mentions ?? 0) - (a.movie.reddit_mentions ?? 0)
      );
    }
    if (sortBy === "indian") {
      return [...filtered].sort(
        (a, b) =>
          (b.movie.indian_excellence_score ?? -1) - (a.movie.indian_excellence_score ?? -1) ||
          (b.movie.festival_awards?.length ?? 0) - (a.movie.festival_awards?.length ?? 0) ||
          (b.movie.tmdb_rating ?? 0) - (a.movie.tmdb_rating ?? 0)
      );
    }
    if (sortBy === "korean") {
      return [...filtered].sort(
        (a, b) =>
          (b.movie.korean_excellence_score ?? -1) - (a.movie.korean_excellence_score ?? -1) ||
          (b.movie.is_box_office_hit ? 1 : 0) - (a.movie.is_box_office_hit ? 1 : 0) ||
          (b.movie.festival_awards?.length ?? 0) - (a.movie.festival_awards?.length ?? 0) ||
          (b.movie.tmdb_rating ?? 0) - (a.movie.tmdb_rating ?? 0)
      );
    }
    if (sortBy === "japanese") {
      return [...filtered].sort(
        (a, b) =>
          (b.movie.japanese_excellence_score ?? -1) - (a.movie.japanese_excellence_score ?? -1) ||
          (b.movie.is_box_office_hit ? 1 : 0) - (a.movie.is_box_office_hit ? 1 : 0) ||
          (b.movie.festival_awards?.length ?? 0) - (a.movie.festival_awards?.length ?? 0) ||
          (b.movie.tmdb_rating ?? 0) - (a.movie.tmdb_rating ?? 0)
      );
    }
    if (sortBy === "underrated") {
      return [...filtered].sort(
        (a, b) =>
          (b.movie.underrated_score ?? -1) - (a.movie.underrated_score ?? -1) ||
          (b.movie.reddit_mentions ?? 0) - (a.movie.reddit_mentions ?? 0)
      );
    }
    if (sortBy === "thriller") {
      return [...filtered].sort(
        (a, b) => (b.movie.thriller_score ?? -1) - (a.movie.thriller_score ?? -1)
      );
    }
    if (sortBy === "mind-bending") {
      return [...filtered].sort(
        (a, b) => (b.movie.mind_bending_score ?? -1) - (a.movie.mind_bending_score ?? -1)
      );
    }
    if (sortBy === "breathtaking") {
      return [...filtered].sort(
        (a, b) => (b.movie.visual_beauty_score ?? -1) - (a.movie.visual_beauty_score ?? -1)
      );
    }
    if (sortBy === "unsettlement") {
      return [...filtered].sort(
        (a, b) => (b.movie.unsettlement_level ?? -1) - (a.movie.unsettlement_level ?? -1)
      );
    }
    if (sortBy === "gore") {
      return [...filtered].sort((a, b) => (b.movie.gore_level ?? -1) - (a.movie.gore_level ?? -1));
    }
    if (sortBy === "mentions") {
      return [...filtered].sort((a, b) => (b.movie.reddit_mentions ?? 0) - (a.movie.reddit_mentions ?? 0));
    }
    if (sortBy === "banned") {
      return [...filtered].sort(
        (a, b) => (b.movie.banned_countries_count ?? 0) - (a.movie.banned_countries_count ?? 0)
      );
    }
    if (sortBy === "rating") {
      return [...filtered].sort(
        (a, b) => (b.movie.kur_score ?? b.movie.tmdb_rating ?? 0) - (a.movie.kur_score ?? a.movie.tmdb_rating ?? 0)
      );
    }
    return filtered;
  }, [list.items, moviesById, langFilter, tagFilter, yearFilter, sortBy, searchText]);

  const availableLangs = useMemo(() => {
    const set = new Set<string>();
    list.items.forEach((it) => {
      const m = moviesById[it.movie_id];
      if (m) set.add(m.original_language);
    });
    return [...set];
  }, [list.items, moviesById]);

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: list.title, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--km-text-subtle)]" aria-hidden="true" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter title, award, gore..."
              className="w-48 rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] py-1.5 pl-8 pr-2.5 text-xs text-[var(--km-text)]"
            />
          </div>

          <label htmlFor="list-lang-filter" className="text-xs font-semibold text-[var(--km-text)]">
            Language:
          </label>
          <select
            id="list-lang-filter"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
          >
            <option value="all">All ({list.items.length})</option>
            {availableLangs.map((code) => (
              <option key={code} value={code}>{code.toUpperCase()}</option>
            ))}
          </select>

          <select
            aria-label="Filter by award or content tag"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
          >
            <option value="all">All Awards &amp; Types</option>
            <option value="oscar">Oscar Winners / Nominees</option>
            <option value="award">International Award Winners</option>
            <option value="18+">Adults 18+</option>
            <option value="mild-heart">Not for Mild Heart</option>
            <option value="audience-choice">★ People&apos;s Choice (Reddit)</option>
            <option value="indian">Indian Cinema Top 300</option>
            <option value="korean">Korean Cinema Canon</option>
            <option value="japanese">Japanese Cinema &amp; Anime</option>
            <option value="ja-live-action">Japanese Live-Action Only</option>
            <option value="ja-adults">Japanese Adults (18+ / New Wave)</option>
            <option value="ja-manga">Live-Action Manga Adaptations</option>
            <option value="ja-box-office">Japan Box Office Giants (¥B)</option>
            <option value="10m-club">10M+ Box Office Club</option>
            <option value="box-office">Korean Box Office Hits</option>
            <option value="national-award">National Film Award Winners</option>
            <option value="oscar-entry">Oscar Submissions &amp; Honorees</option>
            <option value="festival-winner">International Festival Winners</option>
            <option value="anime">Anime Masterpieces</option>
            <option value="animation">All Animation (2D, CG, Stop-Motion)</option>
            <option value="underrated">Underrated &amp; Overlooked Gems</option>
            <option value="thriller">Best Thrillers &amp; Suspense</option>
            <option value="mind-bending">Mind-Benders &amp; Twists</option>
            <option value="breathtaking">Breathtaking / Every Frame a Painting</option>
            <option value="religious">Religious / Cult Gore</option>
            <option value="unsettling">Unsettling / Scar on Memory</option>
            <option value="banned">Banned / Censored Films</option>
            <option value="gore">Gore / Violence Warning</option>
            <option value="horror">Horror</option>
            <option value="romance">Romance / Adult Romance</option>
          </select>

          <select
            aria-label="Sort list items"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
          >
            <option value="rank">Order: List Rank</option>
            <option value="indian">Sort: Indian Cinema Score (High → Low)</option>
            <option value="korean">Sort: Korean Cinema Score (High → Low)</option>
            <option value="japanese">Sort: Japanese Cinema Score (High → Low)</option>
            <option value="animation">Sort: Animation &amp; Anime Score (High → Low)</option>
            <option value="underrated">Sort: Underrated Gem Score (High → Low)</option>
            <option value="thriller">Sort: Thriller Intensity (High → Low)</option>
            <option value="mind-bending">Sort: Mind-Bending Level (High → Low)</option>
            <option value="breathtaking">Sort: Visual Beauty (High → Low)</option>
            <option value="unsettlement">Sort: Unsettlement (High → Low)</option>
            <option value="gore">Sort: Gore Level (High → Low)</option>
            <option value="mentions">Sort: Reddit Mentions (People&apos;s Choice)</option>
            <option value="banned">Sort: Most Banned Countries</option>
            <option value="rating">Sort: Highest Rated</option>
          </select>

          <select
            aria-label="Filter by release year or decade"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
          >
            <option value="all">All Years</option>
            <option value="2020s">2020s</option>
            <option value="2010s">2010s</option>
            <option value="2000s">2000s</option>
            <option value="1990s">1990s</option>
            <option value="pre-1990">Pre-1990</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--km-text)] cursor-pointer"
        >
          <Share2 className="h-3.5 w-3.5 text-[var(--km-accent)]" aria-hidden="true" />
          {copied ? "Link Copied!" : "Share List"}
        </button>
      </div>

      <ol className="space-y-4">
        {entries.map(({ rank, movie, reason }) => (
          <li
            key={movie.id}
            className="grid items-center gap-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4 sm:grid-cols-[56px_100px_1fr_auto]"
          >
            <div className="text-2xl font-bold text-[var(--km-accent)]">#{rank}</div>

            <Link href={`/movies/${movie.slug}`} className="w-24">
              <MoviePoster movie={movie} />
              <PeoplesChoiceStrip visible={Boolean(movie.audience_choice)} />
            </Link>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/movies/${movie.slug}`} className="text-lg font-bold text-[var(--km-text)] hover:text-[var(--km-accent)]">
                  {movie.title} ({movie.release_year})
                </Link>
                {movie.franchise && <Badge tone="info">{movie.franchise}</Badge>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Link href={`/browse?year=${movie.release_year}`}>
                  <Badge tone="neutral">{movie.release_year}</Badge>
                </Link>
                <Badge tone="neutral">{movie.region}</Badge>
                {movie.title_type && <Badge tone="info">{movie.title_type}</Badge>}
                {movie.is_oscar_winner && (
                  <Badge tone="gold">
                    <Award className="h-3 w-3" aria-hidden="true" /> Oscar Winner
                  </Badge>
                )}
                {(movie.awards || []).slice(0, 2).map((aw) => (
                  <Badge key={aw} tone="gold">{aw}</Badge>
                ))}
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
                  <Badge tone="orange">Indian Cinema {movie.indian_excellence_score.toFixed(1)}/10</Badge>
                )}
                {movie.indian_industry && <Badge tone="neutral">{movie.indian_industry}</Badge>}
                {movie.is_national_award && <Badge tone="gold">National Award</Badge>}
                {movie.is_oscar_entry && <Badge tone="gold">Oscar Selection</Badge>}
                {typeof movie.korean_excellence_score === "number" && (
                  <Badge tone="indigo">Korean Cinema {movie.korean_excellence_score.toFixed(1)}/10</Badge>
                )}
                {movie.korean_category && <Badge tone="neutral">{movie.korean_category}</Badge>}
                {movie.korean_admissions && <Badge tone="gold">{movie.korean_admissions}</Badge>}
                {typeof movie.japanese_excellence_score === "number" && (
                  <Badge tone="crimson">Japanese Cinema {movie.japanese_excellence_score.toFixed(1)}/10</Badge>
                )}
                {movie.japanese_format && (
                  <Badge tone={movie.is_adult_cinema ? "crimson" : "info"}>{movie.japanese_format}</Badge>
                )}
                {movie.japanese_box_office && <Badge tone="gold">{movie.japanese_box_office}</Badge>}
                {movie.not_for_faint_heart && (
                  <Badge tone="crimson">Not for Mild Heart</Badge>
                )}
                {movie.audience_choice && (
                  <Badge tone="gold">
                    People&apos;s Choice ★{movie.reddit_mentions ? ` (${movie.reddit_mentions})` : ""}
                  </Badge>
                )}
                {movie.is_religious_gore && (
                  <Badge tone="gold">Religious / Cult</Badge>
                )}
                {(movie.banned_countries_count ?? 0) > 0 && (
                  <Badge tone="crimson">
                    Banned: {movie.banned_countries_count} countr{movie.banned_countries_count === 1 ? "y" : "ies"}
                  </Badge>
                )}
                {(movie.content_flags || [])
                  .filter((cf) => !/not for mild heart|gore level|banned\/censored|religious|unsettlement|unsettling|breathtaking|visual masterpiece|thriller essential|thriller \d|mind-bending|mind-bender|underrated gem|underrated \d|animation \d|animation essential|anime masterpiece|indian cinema 300|national film award|oscar selection|international festival winner|korean cinema|korean & global award winner|underrated korean gem|10m\+ admissions club|korean box office hit|korean animation|japanese cinema|japanese live-action|japanese anime|japan box office hit|japan & global award winner|oscar honoree \/ submission|underrated japanese gem|live-action|anime|manga adaptation|adults 18\+|people's choice/i.test(cf))
                  .slice(0, 2)
                  .map((cf) => (
                    <Badge key={cf} tone={/18\+|gore|horror|sex/i.test(cf) ? "crimson" : "neutral"}>{cf}</Badge>
                  ))}
                {movie.genres.map((g) => (
                  <Badge key={g} tone="neutral">{g}</Badge>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-[var(--km-text-muted)]">
                {movie.synopsis}
              </p>
              {movie.highlights && movie.highlights.length > 0 && (
                <p className="text-[11px] text-[var(--km-accent)]">
                  Why watch: {movie.highlights[0]}
                </p>
              )}
              {movie.animation_reason && (
                <div className="rounded-xl border border-cyan-500/30 bg-[var(--km-cyan-soft)] px-3 py-2 text-[11px] text-[var(--km-text-muted)]">
                  <strong className="text-[var(--km-cyan)]">
                    {movie.is_anime ? "Anime Consensus: " : "Animation Consensus: "}
                  </strong>
                  {movie.animation_reason}
                </div>
              )}
              {movie.indian_reason && (
                <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 px-3 py-2 text-[11px] text-[var(--km-text-muted)]">
                  <strong className="text-orange-300">
                    Indian Cinema &amp; Award Honors{movie.indian_industry ? ` (${movie.indian_industry})` : ""}:{" "}
                  </strong>
                  {movie.indian_reason}
                  {movie.festival_awards && movie.festival_awards.length > 0 && (
                    <div className="mt-1 text-[10px] text-amber-300">
                      Festival &amp; Global Honors: {movie.festival_awards.join(" · ")}
                    </div>
                  )}
                </div>
              )}
              {movie.korean_reason && (
                <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-[11px] text-[var(--km-text-muted)]">
                  <strong className="text-indigo-300">
                    Korean Cinema &amp; Box Office{movie.korean_category ? ` (${movie.korean_category})` : ""}:{" "}
                  </strong>
                  {movie.korean_reason}
                  {movie.korean_admissions && (
                    <span className="ml-2 font-semibold text-amber-300">[{movie.korean_admissions}]</span>
                  )}
                  {!movie.indian_reason && movie.festival_awards && movie.festival_awards.length > 0 && (
                    <div className="mt-1 text-[10px] text-amber-300">
                      Honors &amp; Festival Awards: {movie.festival_awards.join(" · ")}
                    </div>
                  )}
                </div>
              )}
              {movie.japanese_reason && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-[var(--km-text-muted)]">
                  <strong className="text-rose-300">
                    Japanese Cinema{movie.japanese_format ? ` [${movie.japanese_format}]` : ""}{movie.japanese_category ? ` (${movie.japanese_category})` : ""}:{" "}
                  </strong>
                  {movie.japanese_reason}
                  {movie.japanese_box_office && (
                    <span className="ml-2 font-semibold text-amber-300">[{movie.japanese_box_office}]</span>
                  )}
                  {!movie.indian_reason && !movie.korean_reason && movie.festival_awards && movie.festival_awards.length > 0 && (
                    <div className="mt-1 text-[10px] text-amber-300">
                      Honors &amp; Festival Awards: {movie.festival_awards.join(" · ")}
                    </div>
                  )}
                </div>
              )}
              {movie.underrated_reason && (
                <div className="rounded-xl border border-emerald-500/30 bg-[var(--km-emerald-soft)] px-3 py-2 text-[11px] text-[var(--km-text-muted)]">
                  <strong className="text-[var(--km-emerald)]">Underrated &amp; Overlooked Consensus: </strong>
                  {movie.underrated_reason}
                </div>
              )}
              {(movie.thriller_reason || movie.mind_bending_reason) && (
                <div className="rounded-xl border border-orange-500/30 bg-orange-500/5 px-3 py-2 text-[11px] text-[var(--km-text-muted)]">
                  {movie.thriller_reason && (
                    <div>
                      <strong className="text-[var(--km-orange)]">
                        {movie.thriller_subgenre ? `${movie.thriller_subgenre} Hook: ` : "Thriller Hook: "}
                      </strong>
                      {movie.thriller_reason}
                    </div>
                  )}
                  {movie.mind_bending_reason && (
                    <div className={movie.thriller_reason ? "mt-0.5" : ""}>
                      <strong className="text-[var(--km-indigo)]">Mind-Bending Twist / Structure: </strong>
                      {movie.mind_bending_reason}
                    </div>
                  )}
                </div>
              )}
              {movie.visual_beauty_reason && (
                <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 px-3 py-2 text-[11px] text-[var(--km-text-muted)]">
                  <strong className="text-[var(--km-teal)]">Visual Craft &amp; Cinematography: </strong>
                  {movie.visual_beauty_reason}
                </div>
              )}
              {(movie.ban_reason ||
                movie.unsettlement_reason ||
                movie.gore_reason ||
                (movie.banned_countries && movie.banned_countries.length > 0)) && (
                <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 px-3 py-2 text-[11px] text-[var(--km-text-muted)]">
                  {movie.unsettlement_reason && (
                    <div>
                      <strong className="text-violet-300">Unsettlement / Scar Reason: </strong>
                      {movie.unsettlement_reason}
                    </div>
                  )}
                  {movie.ban_reason && (
                    <div className={movie.unsettlement_reason ? "mt-0.5" : ""}>
                      <strong className="text-red-300">Ban / Censorship Reason: </strong>
                      {movie.ban_reason}
                    </div>
                  )}
                  {movie.gore_reason &&
                    movie.gore_reason !== movie.ban_reason &&
                    (!movie.unsettlement_reason || !movie.gore_reason.startsWith(movie.unsettlement_reason)) && (
                      <div className={movie.ban_reason || movie.unsettlement_reason ? "mt-0.5" : ""}>
                        <strong className="text-rose-300">
                          {movie.is_religious_gore ? "Religious / Gore Trigger: " : "Gore Intensity Reason: "}
                        </strong>
                        {movie.gore_reason}
                      </div>
                    )}
                  {movie.banned_countries && movie.banned_countries.length > 0 && (
                    <div className="mt-0.5">
                      <strong className="text-red-300">
                        Banned / Censored Countries ({movie.banned_countries_count}):{" "}
                      </strong>
                      {movie.banned_countries.join(", ")}
                    </div>
                  )}
                </div>
              )}
              {movie.tags && movie.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {movie.tags.slice(0, 6).map((tg) => (
                    <Link
                      key={tg}
                      href={`/browse?q=${encodeURIComponent(tg)}`}
                      className="rounded-md bg-[var(--km-bg-muted)] px-1.5 py-0.5 text-[10px] text-[var(--km-text-muted)] hover:text-[var(--km-accent)]"
                    >
                      #{tg}
                    </Link>
                  ))}
                </div>
              )}
              <p className="text-[11px] text-[var(--km-text-subtle)]">
                {reason || "Raja's reason: Pending editorial note (edit in Admin)."}
              </p>
              {movie.watch_providers.length > 0 && (
                <div className="text-[11px] text-[var(--km-text-subtle)]">
                  Watch on: {movie.watch_providers.map((w) => w.provider_name).join(", ")} (JustWatch)
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:flex-col sm:items-end">
              <div className="flex items-center gap-2">
                <KurScoreRing score={movie.kur_score} size="sm" />
                {movie.tmdb_rating !== null && (
                  <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2 py-1 text-[11px] font-semibold text-sky-300">
                    TMDB {movie.tmdb_rating.toFixed(1)}
                  </span>
                )}
              </div>
              {movie.member_rating_avg !== null && (
                <div className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                  Audience {movie.member_rating_avg}/5 ({movie.member_rating_count})
                </div>
              )}
              <div className="flex flex-wrap items-center justify-end gap-2">
                <TrailerModalButton youtubeKey={movie.trailer_youtube_key} movieTitle={movie.title} />
                <QuickRateButton
                  movieId={movie.id}
                  movieTitle={movie.title}
                  releaseYear={movie.release_year}
                  currentAvg={movie.member_rating_avg}
                  currentCount={movie.member_rating_count}
                />
                <Link
                  href={`/movies/${movie.slug}`}
                  className="rounded-xl border border-[var(--km-border)] px-3 py-1.5 text-xs font-semibold text-[var(--km-text)] hover:border-[var(--km-border-strong)]"
                >
                  Details &amp; Reviews
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
