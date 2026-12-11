import type { AudiencePulseSummary } from "@/types/kurmovie";

export interface PulseVoteInput {
  score: number;
  tags: string[];
  would_rewatch: boolean | null;
  viewer_type: string;
}

const PRIOR_MEAN = 7.2;
const SMOOTHING_WEIGHT = 3;
export const MIN_PULSE_VOTES = 5;
export const MIN_VIEWER_TYPE_BREAKDOWN_VOTES = 10;

/**
 * Computes a smoothed Audience Pulse score (1-10) so early sparse votes
 * cannot swing the score disproportionately, hiding the aggregate below 5 votes.
 */
export function computeAudiencePulse(votes: PulseVoteInput[]): AudiencePulseSummary {
  const histogram: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
    10: 0,
  };

  if (votes.length === 0) {
    return {
      total_votes: 0,
      smoothed_average: null,
      is_visible: false,
      histogram,
      rewatch_yes_pct: null,
      top_tags: [],
      by_viewer_type: [],
    };
  }

  let sum = 0;
  let rewatchAnswered = 0;
  let rewatchYes = 0;
  const tagCounts = new Map<string, number>();
  const viewerGroups = new Map<string, { sum: number; count: number }>();

  for (const v of votes) {
    const clamped = Math.min(10, Math.max(1, Math.round(v.score)));
    sum += clamped;
    histogram[clamped] += 1;

    if (v.would_rewatch !== null) {
      rewatchAnswered += 1;
      if (v.would_rewatch) rewatchYes += 1;
    }

    for (const tag of v.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }

    const vt = v.viewer_type || "General viewer";
    const group = viewerGroups.get(vt) || { sum: 0, count: 0 };
    group.sum += clamped;
    group.count += 1;
    viewerGroups.set(vt, group);
  }

  const totalVotes = votes.length;
  const isVisible = totalVotes >= MIN_PULSE_VOTES;
  const smoothed = (sum + SMOOTHING_WEIGHT * PRIOR_MEAN) / (totalVotes + SMOOTHING_WEIGHT);

  const topTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag]) => tag);

  const byViewerType =
    totalVotes >= MIN_VIEWER_TYPE_BREAKDOWN_VOTES
      ? [...viewerGroups.entries()]
          .filter(([, g]) => g.count >= 2)
          .map(([viewer_type, g]) => ({
            viewer_type,
            average: Number((g.sum / g.count).toFixed(1)),
            count: g.count,
          }))
          .sort((a, b) => b.count - a.count)
      : [];

  return {
    total_votes: totalVotes,
    smoothed_average: isVisible ? Number(smoothed.toFixed(1)) : null,
    is_visible: isVisible,
    histogram,
    rewatch_yes_pct: rewatchAnswered > 0 ? Math.round((rewatchYes / rewatchAnswered) * 100) : null,
    top_tags: topTags,
    by_viewer_type: byViewerType,
  };
}
