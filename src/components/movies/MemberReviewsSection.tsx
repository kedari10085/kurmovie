"use client";

import { useState } from "react";
import { Flag, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { MemberReviewRecord } from "@/types/kurmovie";

export function MemberReviewsSection({
  movieId,
  initialReviews,
}: {
  movieId: number;
  initialReviews: MemberReviewRecord[];
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [authorName, setAuthorName] = useState("");
  const [stars, setStars] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [containsSpoilers, setContainsSpoilers] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<number, boolean>>({});
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movie_id: movieId,
          author_name: authorName,
          stars,
          title,
          body,
          contains_spoilers: containsSpoilers,
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(data.error || "Could not post review.");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setTitle("");
      setBody("");
      setStatus("Review posted!");
    } finally {
      setSubmitting(false);
    }
  }

  async function reportReview(reviewId: number) {
    await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "report", review_id: reviewId }),
    });
    setStatus("Review flagged for admin moderation.");
  }

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
        <h3 className="text-lg font-bold text-[var(--km-text)]">Write a Member Review (1–5 Stars)</h3>
        <form onSubmit={handleCreate} className="mt-4 space-y-3">
          {/* Honeypot field hidden from human users */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`rev-name-${movieId}`} className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">
                Display Name
              </label>
              <input
                id={`rev-name-${movieId}`}
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
              />
            </div>
            <div>
              <span className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Star Rating</span>
              <div className="flex items-center gap-1.5 py-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStars(s)}
                    aria-label={`${s} star${s > 1 ? "s" : ""}`}
                    className="cursor-pointer"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        s <= stars ? "fill-[var(--km-accent)] text-[var(--km-accent)]" : "text-[var(--km-text-subtle)]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor={`rev-title-${movieId}`} className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">
              Headline
            </label>
            <input
              id={`rev-title-${movieId}`}
              required
              minLength={2}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="One-line summary"
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
          </div>

          <div>
            <label htmlFor={`rev-body-${movieId}`} className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">
              Your Review
            </label>
            <textarea
              id={`rev-body-${movieId}`}
              required
              minLength={10}
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share what worked or didn't work for you..."
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[var(--km-text-muted)] cursor-pointer">
              <input
                type="checkbox"
                checked={containsSpoilers}
                onChange={(e) => setContainsSpoilers(e.target.checked)}
              />
              Contains spoilers
            </label>
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? "Posting..." : "Post Review"}
            </Button>
          </div>

          {status && (
            <p className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2 text-xs text-[var(--km-text)]">
              {status}
            </p>
          )}
        </form>
      </div>

      <div className="space-y-3">
        {reviews.length === 0 ? (
          <p className="text-sm text-[var(--km-text-muted)]">No member reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((r) => {
            const hiddenSpoiler = r.contains_spoilers && !revealedSpoilers[r.id];
            return (
              <article key={r.id} className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--km-text)]">{r.title}</span>
                      <Badge tone="gold">{r.stars}/5 ★</Badge>
                      {r.contains_spoilers && <Badge tone="crimson">Spoiler</Badge>}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--km-text-subtle)]">
                      By {r.author_name} · {r.created_at.slice(0, 10)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => reportReview(r.id)}
                    aria-label="Report review"
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-[var(--km-text-subtle)] hover:bg-[var(--km-bg-muted)] hover:text-[var(--km-text)] cursor-pointer"
                  >
                    <Flag className="h-3 w-3" aria-hidden="true" />
                    Report
                  </button>
                </div>

                {hiddenSpoiler ? (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setRevealedSpoilers((prev) => ({ ...prev, [r.id]: true }))}
                      className="rounded-lg border border-[var(--km-border)] px-3 py-1.5 text-xs text-[var(--km-accent)] cursor-pointer"
                    >
                      Show spoiler review
                    </button>
                  </div>
                ) : (
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--km-text-muted)]">{r.body}</p>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
