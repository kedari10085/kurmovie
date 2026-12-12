"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Award, Search, Share2, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { KurScoreRing } from "@/components/ui/KurScoreRing";
import { MoviePoster } from "@/components/movies/MoviePoster";
import { QuickRateButton } from "@/components/movies/QuickRateModal";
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
  const [searchText, setSearchText] = useState("");
  const [copied, setCopied] = useState(false);

  const entries = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return list.items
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
            ...m.genres,
            ...(m.awards || []),
            ...(m.tags || []),
            ...(m.content_flags || []),
            ...m.cast_members.map((c) => c.name),
            ...m.crew_members.map((c) => c.name),
          ]
            .join(" ")
            .toLowerCase();
          if (!blob.includes(q)) return false;
        }
        return true;
      });
  }, [list.items, moviesById, langFilter, tagFilter, yearFilter, searchText]);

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
            <option value="gore">Gore / Violence Warning</option>
            <option value="horror">Horror</option>
            <option value="romance">Romance / Adult Romance</option>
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
                {(movie.content_flags || []).slice(0, 3).map((cf) => (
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
              <div className="flex items-center gap-2">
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
