import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { MovieCard } from "@/components/movies/MovieCard";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";

export const metadata: Metadata = {
  title: "New on OTT This Week",
  description: "Movies newly available on streaming platforms in India this week with TMDB & JustWatch credits.",
};

export const dynamic = "force-dynamic";

export default async function OttThisWeekPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang } = await searchParams;
  const activeLang = lang || "all";
  const movies = await getHydratedMovies();
  const ottMovies = movies
    .filter((m) => m.is_ott_new_this_week || m.ott_released_at)
    .filter((m) => (activeLang === "all" ? true : m.original_language === activeLang));

  const rajasPickOfWeek = ottMovies.find((m) => m.is_rajas_pick) || ottMovies[0];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">New on OTT This Week (India)</h1>
        <p className="mt-1 text-sm text-[var(--km-text-muted)]">
          Streaming platform availability data credited to TMDB &amp; JustWatch.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { code: "all", label: "All" },
          { code: "en", label: "English" },
          { code: "hi", label: "Hindi" },
          { code: "te", label: "Telugu" },
          { code: "ta", label: "Tamil" },
          { code: "ja", label: "Japanese" },
        ].map((item) => (
          <Link
            key={item.code}
            href={item.code === "all" ? "/ott-this-week" : `/ott-this-week?lang=${item.code}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
              activeLang === item.code
                ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)]"
                : "border-[var(--km-border)] bg-[var(--km-bg-elevated)] text-[var(--km-text-muted)]"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {rajasPickOfWeek && (
        <section className="rounded-2xl border border-[var(--km-border-strong)] bg-[var(--km-bg-elevated)] p-5">
          <Badge tone="crimson">Raja&apos;s OTT Pick of the Week</Badge>
          <h2 className="mt-2 text-xl font-bold text-[var(--km-text)]">{rajasPickOfWeek.title}</h2>
          <p className="mt-1 text-sm text-[var(--km-text-muted)]">{rajasPickOfWeek.synopsis}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {rajasPickOfWeek.watch_providers.map((wp, idx) => (
              <Badge key={idx} tone="info">{wp.provider_name}</Badge>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {ottMovies.map((m) => (
          <MovieCard key={m.id} movie={m} />
        ))}
      </div>
    </div>
  );
}
