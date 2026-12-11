import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { getEditorialLists } from "@/lib/catalog-service";

export const metadata: Metadata = {
  title: "Best-Of Editorial Lists",
  description: "KurMovie 100, Best by Genre, Best by Language, Oscar Winners, Kids & Families, and Hidden Gems.",
};

export const dynamic = "force-dynamic";

export default function ListsIndexPage() {
  const lists = getEditorialLists(true);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">Best-Of Editorial Lists</h1>
        <p className="mt-1 text-sm text-[var(--km-text-muted)]">
          Starter lists are generated from catalog ratings and marked <strong>DRAFT</strong> until Raja ranks, adds original reasons, and publishes them in Admin.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lists.map((list) => (
          <Link
            key={list.id}
            href={`/lists/${list.slug}`}
            className="flex flex-col justify-between rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5 hover:border-[var(--km-border-strong)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge tone={list.status === "published" ? "emerald" : "gold"}>
                  {list.status.toUpperCase()}
                </Badge>
                <span className="text-xs text-[var(--km-text-subtle)]">{list.items.length} films</span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-[var(--km-text)]">{list.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--km-text-muted)]">{list.description}</p>
            </div>
            <div className="mt-4 text-[11px] text-[var(--km-text-subtle)]">
              Updated {list.updated_at} · v{list.version}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
