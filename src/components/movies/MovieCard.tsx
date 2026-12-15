"use client";

import Link from "next/link";
import { Award, Bookmark, Check, Sparkles, Star } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { MoviePoster, PeoplesChoiceStrip } from "@/components/movies/MoviePoster";
import { QuickRateButton } from "@/components/movies/QuickRateModal";
import type { MovieRecord } from "@/types/kurmovie";

interface MovieCardProps {
  movie: MovieRecord;
  reasonLine?: string;
  initialWatchlisted?: boolean;
}

export function MovieCard({ movie, reasonLine, initialWatchlisted = false }: MovieCardProps) {
  const [watchlisted, setWatchlisted] = useState(initialWatchlisted);
  const [busy, setBusy] = useState(false);
  const [audienceAvg, setAudienceAvg] = useState<number | null>(movie.member_rating_avg);
  const [audienceCount, setAudienceCount] = useState<number>(movie.member_rating_count);

  async function toggleWatchlist(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setBusy(true);
    try {
      const res = await fetch("/api/lists/member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movie_id: movie.id, list_type: "watchlist" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { lists: { watchlist: number[] } };
        setWatchlisted(data.lists.watchlist.includes(movie.id));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group flex w-full flex-col rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-2.5 transition-transform duration-150 hover:-translate-y-0.5 hover:border-[var(--km-border-strong)]">
      <Link href={`/movies/${movie.slug}`} className="block">
        <MoviePoster movie={movie} />
        <PeoplesChoiceStrip visible={Boolean(movie.audience_choice)} />
      </Link>

      {/* Scores stay strictly below poster; Critic/TMDB rating and Audience rating stay visibly separate */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1">
          {movie.kur_score !== null ? (
            <Badge tone="gold" className="font-semibold">
              Critic {movie.kur_score.toFixed(1)}
            </Badge>
          ) : movie.tmdb_rating !== null ? (
            <Badge tone="info" className="font-semibold">
              TMDB {movie.tmdb_rating.toFixed(1)}
            </Badge>
          ) : null}

          {audienceAvg !== null && (
            <Badge tone="emerald">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              {audienceAvg} ({audienceCount})
            </Badge>
          )}

          {movie.is_rajas_pick && (
            <Badge tone="crimson">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Pick
            </Badge>
          )}

          {typeof movie.gore_level === "number" && (
            <Badge tone="crimson" className="font-semibold">
              Gore {movie.gore_level.toFixed(1)}/10
            </Badge>
          )}

          {typeof movie.unsettlement_level === "number" && (
            <Badge tone="violet" className="font-semibold">
              Unsettling {movie.unsettlement_level.toFixed(1)}/10
            </Badge>
          )}

          {typeof movie.visual_beauty_score === "number" && (
            <Badge tone="teal" className="font-semibold">
              Breathtaking {movie.visual_beauty_score.toFixed(1)}/10
            </Badge>
          )}

          {typeof movie.thriller_score === "number" && (
            <Badge tone="orange" className="font-semibold">
              Thriller {movie.thriller_score.toFixed(1)}/10
            </Badge>
          )}

          {typeof movie.mind_bending_score === "number" && (
            <Badge tone="indigo" className="font-semibold">
              Mind-Bender {movie.mind_bending_score.toFixed(1)}/10
            </Badge>
          )}

          {typeof movie.underrated_score === "number" && (
            <Badge tone="emerald" className="font-semibold">
              Underrated {movie.underrated_score.toFixed(1)}/10
            </Badge>
          )}

          {typeof movie.animation_score === "number" && (
            <Badge tone="cyan" className="font-semibold">
              {movie.is_anime ? "Anime" : "Animation"} {movie.animation_score.toFixed(1)}/10
            </Badge>
          )}

          {typeof movie.indian_excellence_score === "number" && (
            <Badge tone="orange" className="font-semibold">
              Indian {movie.indian_excellence_score.toFixed(1)}/10
            </Badge>
          )}
          {movie.is_national_award && <Badge tone="gold">National Award</Badge>}

          {typeof movie.korean_excellence_score === "number" && (
            <Badge tone="indigo" className="font-semibold">
              Korean {movie.korean_excellence_score.toFixed(1)}/10
            </Badge>
          )}
          {movie.korean_admissions && (
            <Badge tone="gold">
              {movie.korean_admissions.includes("10M+") ? "10M+ Box Office" : "Box Office Hit"}
            </Badge>
          )}

          {typeof movie.japanese_excellence_score === "number" && (
            <Badge tone="crimson" className="font-semibold">
              Japanese {movie.japanese_excellence_score.toFixed(1)}/10
            </Badge>
          )}
          {movie.japanese_format && (
            <Badge tone={movie.is_adult_cinema ? "crimson" : "info"}>
              {movie.japanese_format}
            </Badge>
          )}
          {movie.japanese_box_office && (
            <Badge tone="gold">{movie.japanese_box_office}</Badge>
          )}

          {movie.is_oscar_winner ? (
            <Badge tone="gold">
              <Award className="h-3 w-3" aria-hidden="true" />
              Oscar
            </Badge>
          ) : movie.awards && movie.awards.length > 0 ? (
            <Badge tone="info">
              <Award className="h-3 w-3" aria-hidden="true" />
              Award
            </Badge>
          ) : null}
        </div>

        <div className="flex items-center gap-1">
          <QuickRateButton
            movieId={movie.id}
            movieTitle={movie.title}
            releaseYear={movie.release_year}
            currentAvg={audienceAvg}
            currentCount={audienceCount}
            onRated={(avg, cnt) => {
              setAudienceAvg(avg);
              setAudienceCount(cnt);
            }}
          />
          <button
            type="button"
            onClick={toggleWatchlist}
            disabled={busy}
            aria-label={watchlisted ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs transition-colors cursor-pointer ${
              watchlisted
                ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)]"
                : "border-[var(--km-border)] bg-[var(--km-bg-muted)] text-[var(--km-text-muted)] hover:text-[var(--km-text)]"
            }`}
          >
            {watchlisted ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <Link href={`/movies/${movie.slug}`} className="mt-2 block">
        <h3 className="line-clamp-1 text-sm font-semibold text-[var(--km-text)] group-hover:text-[var(--km-accent)]">
          {movie.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--km-text-subtle)]">
          {movie.release_year} · {movie.region} · {movie.age_group === "whole-family" ? "Family" : movie.age_group}
        </p>
      </Link>

      {(movie.title_type ||
        movie.not_for_faint_heart ||
        movie.is_religious_gore ||
        (movie.banned_countries_count ?? 0) > 0 ||
        (movie.content_flags && movie.content_flags.length > 0)) && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {movie.title_type && (
            <span className="line-clamp-1 rounded-md bg-[var(--km-bg-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--km-text-muted)]">
              {movie.title_type}
            </span>
          )}
          {movie.not_for_faint_heart && (
            <span className="line-clamp-1 rounded-md border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
              Not for Mild Heart
            </span>
          )}
          {movie.is_religious_gore && (
            <span className="line-clamp-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
              Religious / Cult
            </span>
          )}
          {(movie.banned_countries_count ?? 0) > 0 && (
            <span className="line-clamp-1 rounded-md border border-red-500/40 bg-red-500/15 px-1.5 py-0.5 text-[10px] font-medium text-red-300">
              Banned: {movie.banned_countries_count}
            </span>
          )}
          {(() => {
            const flag = movie.content_flags?.find(
              (f) =>
                /gore|sex|horror|nc-17|adult/i.test(f) &&
                !/not for mild heart|gore level|banned\/censored|religious|unsettlement|underrated|animation \d|anime masterpiece/i.test(f)
            );
            return flag ? (
              <span className="line-clamp-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-300">
                {flag}
              </span>
            ) : null;
          })()}
        </div>
      )}

      {reasonLine && (
        <p className="mt-1.5 line-clamp-2 rounded-lg bg-[var(--km-bg-muted)] px-2 py-1 text-[11px] text-[var(--km-text-muted)]">
          {reasonLine}
        </p>
      )}

      {movie.poster_image?.image_source === "itunes" && movie.poster_image.source_link && (
        <a
          href={movie.poster_image.source_link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1.5 block truncate text-[10px] text-[var(--km-text-subtle)] underline hover:text-[var(--km-accent)]"
        >
          Courtesy of iTunes · View on Apple TV
        </a>
      )}
    </article>
  );
}
