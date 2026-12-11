"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { AudiencePulseSummary } from "@/types/kurmovie";

const QUICK_TAGS = [
  "Story",
  "Acting",
  "Music",
  "Emotional",
  "Funny",
  "Scary",
  "Family-safe",
  "Rewatchable",
];

const VIEWER_TYPES = [
  "General viewer",
  "Family viewers",
  "Horror fans",
  "Drama fans",
  "Action fans",
];

export function AudiencePulseWidget({
  movieId,
  initialPulse,
}: {
  movieId: number;
  initialPulse: AudiencePulseSummary;
}) {
  const [pulse, setPulse] = useState<AudiencePulseSummary>(initialPulse);
  const [score, setScore] = useState(8);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [wouldRewatch, setWouldRewatch] = useState<boolean | null>(true);
  const [viewerType, setViewerType] = useState("General viewer");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  function toggleTag(tag: string) {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/pulse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          movie_id: movieId,
          score,
          tags: selectedTags,
          would_rewatch: wouldRewatch,
          viewer_type: viewerType,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not submit your Pulse rating.");
        return;
      }
      setPulse(data.audience_pulse);
      setFeedback(
        data.comment_held_for_moderation
          ? "Rating saved! Your short comment is held for moderation."
          : "Audience Pulse rating saved."
      );
      setComment("");
    } finally {
      setSubmitting(false);
    }
  }

  const maxHist = Math.max(1, ...Object.values(pulse.histogram));

  return (
    <section className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[var(--km-text)]">Audience Pulse</h3>
          <p className="text-xs text-[var(--km-text-subtle)]">
            Visitor rating (1–10 whole numbers) · Strictly separate from Raja&apos;s KurScore
          </p>
        </div>
        <div className="text-right">
          {pulse.is_visible && pulse.smoothed_average !== null ? (
            <div>
              <span className="text-2xl font-bold text-[var(--km-info)]">
                {pulse.smoothed_average.toFixed(1)}
              </span>
              <span className="text-xs text-[var(--km-text-subtle)]"> / 10</span>
              <div className="text-[11px] text-[var(--km-text-muted)]">
                {pulse.total_votes} ratings (smoothed)
              </div>
            </div>
          ) : (
            <Badge tone="neutral">
              Not enough ratings yet ({pulse.total_votes}/5)
            </Badge>
          )}
        </div>
      </div>

      {/* 1..10 Histogram */}
      <div className="mt-4">
        <div className="grid grid-cols-10 items-end gap-1.5 h-16">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
            const count = pulse.histogram[num] || 0;
            const heightPct = Math.round((count / maxHist) * 100);
            return (
              <div key={num} className="flex h-full flex-col items-center justify-end gap-1">
                <div
                  className="w-full rounded-t bg-[var(--km-info)]/70 transition-all"
                  style={{ height: `${count > 0 ? Math.max(12, heightPct) : 4}%` }}
                  title={`${num}/10: ${count} votes`}
                />
                <span className="text-[10px] text-[var(--km-text-subtle)]">{num}</span>
              </div>
            );
          })}
        </div>
      </div>

      {pulse.top_tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pulse.top_tags.map((tag) => (
            <Badge key={tag} tone="neutral">{tag}</Badge>
          ))}
          {pulse.rewatch_yes_pct !== null && (
            <Badge tone="emerald">{pulse.rewatch_yes_pct}% would rewatch</Badge>
          )}
        </div>
      )}

      {pulse.by_viewer_type.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--km-border)] pt-3 text-xs text-[var(--km-text-muted)]">
          {pulse.by_viewer_type.map((g) => (
            <span key={g.viewer_type} className="rounded-lg bg-[var(--km-bg-muted)] px-2.5 py-1">
              {g.viewer_type}: <strong>{g.average}/10</strong> ({g.count})
            </span>
          ))}
        </div>
      )}

      {/* Rating Form */}
      <form onSubmit={handleSubmit} className="mt-5 space-y-3 border-t border-[var(--km-border)] pt-4">
        <div className="flex items-center justify-between">
          <label htmlFor={`pulse-slider-${movieId}`} className="text-sm font-semibold text-[var(--km-text)]">
            Your Pulse Score: <span className="text-[var(--km-accent)]">{score} / 10</span>
          </label>
          <select
            aria-label="Viewer type"
            value={viewerType}
            onChange={(e) => setViewerType(e.target.value)}
            className="rounded-lg border border-[var(--km-border)] bg-[var(--km-bg)] px-2.5 py-1 text-xs text-[var(--km-text)]"
          >
            {VIEWER_TYPES.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>

        <input
          id={`pulse-slider-${movieId}`}
          type="range"
          min={1}
          max={10}
          step={1}
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          className="w-full accent-[var(--km-accent)] cursor-pointer"
        />

        <div className="flex flex-wrap gap-1.5">
          {QUICK_TAGS.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-2.5 py-1 text-xs cursor-pointer ${
                  active
                    ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)] font-semibold"
                    : "border-[var(--km-border)] bg-[var(--km-bg-muted)] text-[var(--km-text-muted)]"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--km-text-muted)]">
          <span>Would you watch it again?</span>
          <button
            type="button"
            onClick={() => setWouldRewatch(true)}
            className={`rounded-lg border px-2.5 py-1 cursor-pointer ${
              wouldRewatch === true ? "border-[var(--km-emerald)] text-[var(--km-emerald)]" : "border-[var(--km-border)]"
            }`}
          >
            Yes
          </button>
          <button
            type="button"
            onClick={() => setWouldRewatch(false)}
            className={`rounded-lg border px-2.5 py-1 cursor-pointer ${
              wouldRewatch === false ? "border-[var(--km-secondary)] text-[var(--km-secondary)]" : "border-[var(--km-border)]"
            }`}
          >
            No
          </button>
        </div>

        <textarea
          maxLength={500}
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional short note (up to 500 chars, held for moderation)..."
          className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] text-[var(--km-text-subtle)]">One vote per device/member (updatable anytime)</span>
          <Button type="submit" size="sm" disabled={submitting}>
            {submitting ? "Saving..." : "Submit Pulse"}
          </Button>
        </div>

        {feedback && (
          <p className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2 text-xs text-[var(--km-text)]">
            {feedback}
          </p>
        )}
      </form>
    </section>
  );
}
