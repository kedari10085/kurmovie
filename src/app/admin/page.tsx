import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import {
  getAggregatedAdminStats,
  getCopyrightReports,
  getEditorialLists,
  getMcpAuditLogs,
  getMovieReviews,
  getPromotions,
} from "@/lib/catalog-service";
import { getHydratedMovies } from "@/lib/tmdb-hydrate";
import { isTmdbConfigured } from "@/lib/tmdb";

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const initial = {
    stats: getAggregatedAdminStats(),
    movies: await getHydratedMovies(true),
    lists: getEditorialLists(true),
    reviews: getMovieReviews(undefined, true),
    promotions: getPromotions(true),
    copyright_reports: getCopyrightReports(),
    mcp_audit_logs: getMcpAuditLogs(25),
    tmdb_configured: isTmdbConfigured(),
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">KurMovie Admin Panel</h1>
        <p className="mt-1 text-sm text-[var(--km-text-muted)]">
          Manage KurScore reviews, Parental Guides, Best-Of lists, Sponsored promotions, Copyright takedowns, and TMDB imports.
        </p>
      </div>
      <AdminDashboardClient initial={initial} />
    </div>
  );
}
