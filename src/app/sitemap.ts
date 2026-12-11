import type { MetadataRoute } from "next";
import { getEditorialLists, getMovies } from "@/lib/catalog-service";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kurmovie.com";
  const now = new Date();

  const staticRoutes = [
    "",
    "/browse",
    "/lists",
    "/reviews",
    "/upcoming",
    "/ott-this-week",
    "/search",
    "/about",
    "/privacy",
    "/terms",
    "/contact",
    "/copyright",
    "/credits",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: path === "" ? 1.0 : 0.8,
  }));

  const movieRoutes = getMovies().map((m) => ({
    url: `${baseUrl}/movies/${m.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const listRoutes = getEditorialLists(true).map((l) => ({
    url: `${baseUrl}/lists/${l.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...movieRoutes, ...listRoutes];
}
