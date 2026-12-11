import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { KurScoreRing } from "@/components/ui/KurScoreRing";
import { getMovieReviews } from "@/lib/catalog-service";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";

export const metadata: Metadata = {
  title: "Reviews Hub",
  description: "Latest KurScore editorial reviews, Review of the Week, and member reviews across languages.",
};

export const dynamic = "force-dynamic";

export default async function ReviewsHubPage() {
  const movies = await getHydratedMovies();
  const memberReviews = getMovieReviews();
  const kurReviews = movies.filter((m) => m.kur_score !== null).sort((a, b) => (b.kur_score || 0) - (a.kur_score || 0));
  const reviewOfTheWeek = kurReviews.find((m) => m.kur_review_verdict) || kurReviews[0];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">Reviews Hub</h1>
        <p className="mt-1 text-sm text-[var(--km-text-muted)]">
          Original KurScore verdicts separated clearly from community Audience Pulse and Member Reviews.
        </p>
      </div>

      {reviewOfTheWeek && (
        <section className="rounded-3xl border border-[var(--km-border-strong)] bg-[var(--km-bg-elevated)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <Badge tone="crimson">Review of the Week</Badge>
              <h2 className="text-2xl font-bold text-[var(--km-text)]">
                {reviewOfTheWeek.title} ({reviewOfTheWeek.release_year})
              </h2>
              <p className="text-sm text-[var(--km-text-muted)]">
                {reviewOfTheWeek.kur_review_verdict || reviewOfTheWeek.synopsis}
              </p>
              <p className="text-xs text-[var(--km-text-subtle)]">
                Age suitability: {reviewOfTheWeek.age_suitability_note}
              </p>
              <Link
                href={`/movies/${reviewOfTheWeek.slug}`}
                className="inline-block pt-1 text-xs font-semibold text-[var(--km-accent)] hover:underline"
              >
                Read full breakdown →
              </Link>
            </div>
            <KurScoreRing score={reviewOfTheWeek.kur_score} size="lg" />
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[var(--km-text)]">Latest KurScore Reviews</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {kurReviews.slice(0, 8).map((m) => (
            <Link
              key={m.id}
              href={`/movies/${m.slug}`}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4 hover:border-[var(--km-border-strong)]"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[var(--km-text)]">{m.title}</span>
                  <Badge tone="neutral">{m.region}</Badge>
                </div>
                <p className="line-clamp-2 text-xs text-[var(--km-text-muted)]">
                  {m.kur_review_verdict || m.synopsis}
                </p>
              </div>
              <KurScoreRing score={m.kur_score} size="sm" />
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[var(--km-text)]">Recent Community Reviews</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {memberReviews.map((rev) => {
            const movie = movies.find((m) => m.id === rev.movie_id);
            return (
              <article key={rev.id} className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--km-text)]">{rev.title}</span>
                  <Badge tone="gold">{rev.stars}/5 ★</Badge>
                </div>
                {movie && (
                  <Link href={`/movies/${movie.slug}`} className="text-xs text-[var(--km-accent)] hover:underline">
                    {movie.title} ({movie.release_year})
                  </Link>
                )}
                <p className="mt-2 text-xs leading-relaxed text-[var(--km-text-muted)]">{rev.body}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
