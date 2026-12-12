"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface QuickRateButtonProps {
  movieId: number;
  movieTitle: string;
  releaseYear: number;
  currentAvg?: number | null;
  currentCount?: number;
  variant?: "compact" | "button";
  onRated?: (avg: number, count: number) => void;
}

export function QuickRateButton({
  movieId,
  movieTitle,
  releaseYear,
  currentAvg = null,
  currentCount = 0,
  variant = "compact",
  onRated,
}: QuickRateButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(5);
  const [authorName, setAuthorName] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    setSubmitting(true);
    setStatus(null);
    try {
      const cleanTitle = title.trim() || `${stars}/5 Audience Verdict`;
      const cleanBody = body.trim() || `Watched ${movieTitle} (${releaseYear}) and rated it ${stars}/5 stars.`;
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movie_id: movieId,
          author_name: authorName.trim() || "KurMovie Viewer",
          stars,
          title: cleanTitle,
          body: cleanBody,
          contains_spoilers: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(data.error || "Could not submit your rating.");
        return;
      }
      const nextCount = currentCount + 1;
      const prevTotal = (currentAvg ?? 0) * currentCount;
      const nextAvg = Number(((prevTotal + stars) / nextCount).toFixed(1));
      onRated?.(nextAvg, nextCount);
      setStatus(`Saved your ${stars}★ Audience Rating!`);
      setTimeout(() => {
        setOpen(false);
        setTitle("");
        setBody("");
        setStatus(null);
        router.refresh();
      }, 800);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {variant === "compact" ? (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
          aria-label={`Seen ${movieTitle}? Rate 1 to 5 stars`}
          className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--km-border)] bg-[var(--km-bg-muted)] px-2 text-[11px] font-semibold text-[var(--km-text-muted)] transition-colors hover:border-[var(--km-accent)] hover:text-[var(--km-accent)] cursor-pointer"
        >
          <Star className="h-3 w-3 text-[var(--km-accent)]" aria-hidden="true" />
          Rate
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--km-border-strong)] bg-[rgba(229,169,60,0.12)] px-3.5 py-2 text-xs font-semibold text-[var(--km-accent)] transition-colors hover:brightness-110 cursor-pointer"
        >
          <Star className="h-3.5 w-3.5 fill-[var(--km-accent)]" aria-hidden="true" />
          Seen it? Rate 1–5 ★ &amp; Story
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Rate ${movieTitle}`}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[var(--km-border-strong)] bg-[var(--km-bg-elevated)] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--km-accent)]">
                  Audience Rating (Separate from Critic Rating)
                </div>
                <h3 className="mt-0.5 text-lg font-bold text-[var(--km-text)]">
                  Have you seen {movieTitle} ({releaseYear})?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close rating prompt"
                className="rounded-full p-1 text-[var(--km-text-muted)] hover:text-[var(--km-text)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <span className="mb-1.5 block font-semibold text-[var(--km-text)]">
                  Your Audience Rating (1–5 Stars)
                </span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStars(s)}
                      aria-label={`${s} star${s > 1 ? "s" : ""}`}
                      className="cursor-pointer rounded-lg p-1 hover:bg-[var(--km-bg-muted)]"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          s <= stars
                            ? "fill-[var(--km-accent)] text-[var(--km-accent)]"
                            : "text-[var(--km-text-subtle)]"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-[var(--km-accent)]">{stars} / 5 ★</span>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-medium text-[var(--km-text-muted)]">Your Name</label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Optional (e.g. Kiran)"
                    className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-[var(--km-text-muted)]">One-Line Headline</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Iconic action choreography"
                    className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-[var(--km-text-muted)]">
                  Your Reaction / Story Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Share what stood out in the story, acting, or action..."
                  className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
                />
              </div>

              {status && (
                <p className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2 font-medium text-[var(--km-emerald)]">
                  {status}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" size="sm" variant="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={submitting}>
                  {submitting ? "Saving..." : "Submit Audience Rating"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
