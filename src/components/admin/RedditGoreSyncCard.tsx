"use client";

import { useState } from "react";
import { Flame, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface SyncSummary {
  live_feed_status: "fetched" | "blocked_or_unavailable" | "skipped";
  live_http_status: number | null;
  live_posts_checked: number;
  pasted_text_checked: boolean;
  matched_movies: Array<{
    movie_id: number;
    title: string;
    release_year: number;
    previous_mentions: number;
    new_mentions_found: number;
    total_mentions: number;
    audience_choice_promoted: boolean;
    gore_level: number | null;
  }>;
  updated_count: number;
  promoted_audience_choice_count: number;
  top_audience_choice_titles: Array<{
    title: string;
    gore_level: number | null;
    reddit_mentions: number;
  }>;
}

export function RedditGoreSyncCard({ onStatus }: { onStatus?: (msg: string) => void }) {
  const [rawText, setRawText] = useState("");
  const [tryLiveFeed, setTryLiveFeed] = useState(true);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState<SyncSummary | null>(null);

  async function runSync(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sync_reddit_gore",
          try_live_feed: tryLiveFeed,
          raw_text: rawText,
        }),
      });
      const data = await res.json();
      if (res.ok && data.summary) {
        setSummary(data.summary as SyncSummary);
        onStatus?.(
          `r/Goremovies check finished: ${data.summary.updated_count} titles matched, ${data.summary.promoted_audience_choice_count} newly promoted to Audience Choice.`
        );
      } else {
        onStatus?.(data.error || "r/Goremovies sync failed");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={runSync}
      className="space-y-3 rounded-2xl border border-rose-500/30 bg-[var(--km-bg-card)] p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-rose-400" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[var(--km-text)]">
            Reddit Scanner &amp; ★ People&apos;s Choice Promoter (r/Goremovies &amp; Banned Films)
          </h3>
        </div>
        <Badge tone="crimson">Community Signal</Badge>
      </div>

      <p className="text-xs text-[var(--km-text-muted)]">
        Checks public Reddit feeds (<code>r/Goremovies</code>, <code>banned movie</code>, <code>most disturbing / unsettling</code>, <code>most beautiful / breathtaking cinema</code>, &amp; <code>best mind-bending thrillers</code>) when permitted (or paste thread titles/comments below if Reddit blocks unauthenticated JSON with HTTP 403) and promotes repeated picks (&ge;12 total mentions or &ge;3 repeats) to <strong>People&apos;s Choice ★</strong>.
      </p>

      <label className="flex items-center gap-2 text-xs text-[var(--km-text-muted)]">
        <input
          type="checkbox"
          checked={tryLiveFeed}
          onChange={(e) => setTryLiveFeed(e.target.checked)}
        />
        Attempt live check on r/Goremovies &amp; Reddit search JSON feeds (respects HTTP responses without bypassing blocks)
      </label>

      <textarea
        rows={4}
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
        placeholder="Paste Reddit banned movie or gore thread titles/comments here (e.g. 'Cannibal Holocaust, A Clockwork Orange, Lightyear, Martyrs, Life of Brian...')"
        className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
      />

      <Button type="submit" size="sm" disabled={busy}>
        <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} aria-hidden="true" />
        {busy ? "Scanning Reddit Signals..." : "Scan & Promote People's Choice ★"}
      </Button>

      {summary && (
        <div className="space-y-2 rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <Badge tone={summary.live_feed_status === "fetched" ? "emerald" : "gold"}>
              Reddit Feed: {summary.live_feed_status}
              {summary.live_http_status ? ` (HTTP ${summary.live_http_status})` : ""}
            </Badge>
            <Badge tone="info">Posts checked: {summary.live_posts_checked}</Badge>
            <Badge tone="crimson">Matched: {summary.updated_count}</Badge>
            <Badge tone="gold">Promoted: {summary.promoted_audience_choice_count}</Badge>
          </div>

          {summary.matched_movies.length > 0 && (
            <div className="space-y-1">
              <div className="font-semibold text-[var(--km-text)]">Updated Titles:</div>
              <div className="flex flex-wrap gap-1.5">
                {summary.matched_movies.slice(0, 12).map((m) => (
                  <Badge key={m.movie_id} tone={m.audience_choice_promoted ? "gold" : "neutral"}>
                    {m.title} (+{m.new_mentions_found} → {m.total_mentions})
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {summary.top_audience_choice_titles.length > 0 && (
            <div className="space-y-1">
              <div className="font-semibold text-[var(--km-text)]">Top People&apos;s Choice ★ Leaderboard:</div>
              <div className="text-[11px] text-[var(--km-text-muted)]">
                {summary.top_audience_choice_titles
                  .slice(0, 10)
                  .map((t) => `${t.title} (${t.reddit_mentions})`)
                  .join(" · ")}
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
