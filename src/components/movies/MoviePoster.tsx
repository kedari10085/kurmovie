"use client";

import Image from "next/image";
import { useState } from "react";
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
 * Displays an unaltered TMDB w500 / verified poster with zero overlaid badges or
 * download helpers, or a neutral title+year card if the poster is hidden or absent.
 */
export function MoviePoster({ movie, priority = false, className = "" }: MoviePosterProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const image = movie.poster_image;
  const showImage = Boolean(image && !image.is_hidden && image.image_url && !imgFailed);

  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-muted)] select-none ${className}`}
    >
      {showImage && image ? (
        <Image
          src={image.image_url}
          alt={`${movie.title} (${movie.release_year}) poster`}
          fill
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 25vw, 210px"
          priority={priority}
          unoptimized={
            !image.image_url.includes("image.tmdb.org") && !image.image_url.includes("mzstatic.com")
          }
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
