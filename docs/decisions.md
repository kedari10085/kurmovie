# KurMovie Architectural Decisions

## ADR-001: Hosting Transition (GitHub Pages Static -> Next.js + Vercel + Supabase)
- **Date:** 2026-12-11
- **Decision:** Keep the `main` branch GitHub Pages verification stub intact while developing Phase 1 (`phase-1-movie-platform` branch) on **Next.js App Router + TypeScript + Tailwind CSS + Supabase + TMDB**. Once ready to deploy Phase 1, connect `kedari10085/kurmovie` to Vercel and update GoDaddy DNS records to Vercel.
- **Reason:** Server-side TMDB caching (protecting `TMDB_API_KEY`), Supabase RLS + private Script Hub PDF storage (Phase 2), and Streamable HTTP `/mcp` server (Phase 4) require server routes unavailable on pure static GitHub Pages.

## ADR-002: Ratings & Legal Attribution Separation
- **Decision:** Display only `KurScore` (admin 0-10), `Audience Pulse` (1-10 smoothed score, hidden under 5 votes), and `TMDB` user rating (with credit). Keep `licensed_ratings` feature flag `false` by default; provide outbound plain-text links to IMDb and Rotten Tomatoes only.
- **Reason:** Respect third-party trademark and content restrictions while keeping all editorial scores original.

## ADR-003: Image Provenance & Auto-Hide Takedown
- **Decision:** Enforce `image_source`, `credit_text`, `licence_note`, `added_by`, and `added_at` on every `movie_images` row, display `w500` posters unaltered with badges placed beside them, block TMDB posters from paid promotions without a signed sponsor warranty, and auto-hide any reported image pending admin review.
