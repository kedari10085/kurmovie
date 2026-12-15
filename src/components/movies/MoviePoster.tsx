"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import { useState } from "react";
import { optimizePosterUrl } from "@/lib/tmdb";
import type { MovieRecord } from "@/types/kurmovie";

interface MoviePosterProps {
  movie: Pick<
    MovieRecord,
    "title" | "release_year" | "region" | "original_language" | "poster_image" | "age_group"
  >;
  priority?: boolean;
  className?: string;
}

/**
 * Displays an unaltered TMDB w342 / verified poster with zero overlaid badges or
 * download helpers, or a neutral title+year card if the poster is hidden or absent.
 */
export function MoviePoster({ movie, priority = false, className = "" }: MoviePosterProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const image = movie.poster_image;
  const resolvedUrl = image?.image_url ? optimizePosterUrl(image.image_url) : "";
  const showImage = Boolean(image && !image.is_hidden && resolvedUrl && !imgFailed);

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-muted)] select-none ${className}`}
    >
      {showImage && image ? (
        <Image
          src={resolvedUrl}
          alt={`${movie.title} (${movie.release_year}) poster`}
          fill
          sizes="(max-width: 640px) 42vw, (max-width: 1024px) 22vw, 190px"
          priority={priority}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          unoptimized
          onError={() => setImgFailed(true)}
          draggable={false}
          className="object-cover pointer-events-none"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[var(--km-bg-card)] via-[var(--km-bg-muted)] to-[var(--km-bg)] p-2.5 sm:p-3.5 text-left"
          role="img"
          aria-label={`${movie.title} (${movie.release_year})`}
        >
          <div className="flex items-center justify-between gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--km-text-subtle)]">
            <span className="truncate">{movie.region}</span>
            <span className="shrink-0">{movie.release_year}</span>
          </div>
          <div>
            <div className="line-clamp-4 text-base font-bold leading-snug text-[var(--km-text)]">
              {movie.title}
            </div>
            <div className="mt-2 h-0.5 w-8 rounded-full bg-[var(--km-accent)]" />
          </div>
          <div className="text-[10px] uppercase tracking-wider text-[var(--km-text-subtle)]">
            {image?.is_hidden ? "Image hidden" : "Film Card"}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Signature Amazon's-Choice-style banner rendered strictly below/at the end of
 * the poster frame (never overlaying the TMDB artwork) with a filled star mark.
 */
export function PeoplesChoiceStrip({
  visible,
  mentions,
}: {
  visible?: boolean;
  mentions?: number;
}) {
  if (!visible) return null;
  return (
    <div
      className="mt-1 flex items-center justify-between gap-1.5 rounded-lg border border-amber-400/50 bg-[#0f172a] px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-xs"
      title={
        mentions
          ? `People's Choice · Repeatedly recommended across ${mentions} community discussions`
          : "People's Choice"
      }
    >
      <span className="truncate">
        People&apos;s <span className="text-amber-400">Choice</span>
        {typeof mentions === "number" && mentions > 0 ? (
          <span className="ml-1 font-normal text-slate-300">({mentions})</span>
        ) : null}
      </span>
      <Star className="h-3 w-3 shrink-0 fill-amber-400 text-amber-400" aria-hidden="true" />
    </div>
  );
}
