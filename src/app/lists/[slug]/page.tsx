import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { ListDetailClient } from "@/components/movies/ListDetailClient";
import { getEditorialListBySlug } from "@/lib/catalog-service";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";
import { compactMovieForGrid } from "@/lib/movie-queries";
import type { MovieRecord } from "@/types/kurmovie";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const list = getEditorialListBySlug(slug);
  if (!list) return { title: "List Not Found" };
  return {
    title: list.title,
    description: list.description,
  };
}

export default async function ListDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const list = getEditorialListBySlug(slug);
  if (!list) notFound();

  const movies = await getHydratedMovies();
  const neededIds = new Set(list.items.map((it) => it.movie_id));
  const moviesById: Record<number, MovieRecord> = {};
  for (const m of movies) {
    if (neededIds.has(m.id)) {
      moviesById[m.id] = compactMovieForGrid(m, true);
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: list.title,
    description: list.description,
    numberOfItems: list.items.length,
    itemListElement: list.items
      .map((it) => ({ rank: it.rank, movie: moviesById[it.movie_id] }))
      .filter((x) => Boolean(x.movie))
      .map((x) => ({
        "@type": "ListItem",
        position: x.rank,
        name: x.movie.title,
        url: `https://kurmovie.com/movies/${x.movie.slug}`,
      })),
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={list.status === "published" ? "emerald" : "gold"}>
            {list.status.toUpperCase()}
          </Badge>
          <span className="text-xs text-[var(--km-text-subtle)]">
            Updated {list.updated_at} · v{list.version}
          </span>
        </div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">{list.title}</h1>
        <p className="text-sm text-[var(--km-text-muted)]">{list.description}</p>
      </div>

      <ListDetailClient list={list} moviesById={moviesById} />
    </div>
  );
}
