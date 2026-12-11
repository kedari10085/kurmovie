"use client";

import { useState } from "react";
import { Play, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function TrailerModalButton({
  youtubeKey,
  movieTitle,
}: {
  youtubeKey: string | null;
  movieTitle: string;
}) {
  const [open, setOpen] = useState(false);

  if (!youtubeKey) {
    return null;
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <Play className="h-3.5 w-3.5" aria-hidden="true" />
        Watch Trailer
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${movieTitle} official trailer`}
        >
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)]">
            <div className="flex items-center justify-between border-b border-[var(--km-border)] px-4 py-3">
              <span className="text-sm font-semibold text-[var(--km-text)]">
                {movieTitle} — Official Trailer (YouTube)
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close trailer"
                className="rounded-full p-1 text-[var(--km-text-muted)] hover:bg-[var(--km-bg-muted)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${encodeURIComponent(youtubeKey)}?autoplay=1&rel=0`}
                title={`${movieTitle} trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
