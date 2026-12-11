import type { Metadata } from "next";
import { UpcomingClient } from "@/components/movies/UpcomingClient";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";

export const metadata: Metadata = {
  title: "Upcoming Releases",
  description: "Track upcoming releases across English, Hindi, Telugu, Tamil, Malayalam, Kannada, and world cinema.",
};

export const dynamic = "force-dynamic";

export default async function UpcomingPage() {
  const movies = await getHydratedMovies();
  const upcoming = movies.filter((m) => m.is_upcoming);
  // eslint-disable-next-line react-hooks/purity
  const nowMs = Date.now();

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">Upcoming Releases</h1>
        <p className="mt-1 text-sm text-[var(--km-text-muted)]">
          Defaults to India release calendar. Connect TMDB API in <code>.env.local</code> for live theatrical dates.
        </p>
      </div>
      <UpcomingClient movies={upcoming} nowMs={nowMs} />
    </div>
  );
}
