# Changelog

## [0.2.0] - 2026-12-12 (KurMovie MCP Server)
- Added Streamable HTTP MCP server at `/mcp` (`@modelcontextprotocol/sdk`) with 20 Zod-validated tools, Bearer token auth (`KURMOVIE_MCP_TOKEN`), rate limiting, draft-by-default writes (`confirm=true` guard), untrusted comment labeling, and audit logging.
- Added `supabase/migrations/002_phase4_mcp_audit.sql` and `/admin` MCP Audit Log tab.

## [0.1.0] - 2026-12-11 (Phase 1)
- Initialized Next.js App Router + TypeScript + Tailwind CSS architecture on branch `phase-1-movie-platform`.
- Created Supabase SQL schema and RLS policies in `supabase/migrations/001_phase1_core.sql`.
- Built dark-first + light-mode design token system and reusable UI primitives (`src/components/ui/`).
- Implemented Home with 7 URL-synced language tabs (`en`, `hi`, `te`, `ta`, `ml`, `kn`, `world`), Taste Onboarding + "For You" feed, Kids Safe zone, Browse filters + mobile bottom sheet, Movie detail with KurScore, Audience Pulse (smoothed 1-10), Member Reviews, Parental Guide, and Watchlist/Watched/Favourites.
- Added DRAFT Best-Of lists (`KurMovie 100`, genre, language, Oscar, age, hidden gems), `/reviews`, `/upcoming`, `/ott-this-week`, `/admin` (including TMDB import, Sponsor Warranty gate, Copyright Takedown queue), and legal/trust pages (`/about`, `/privacy`, `/terms`, `/contact`, `/copyright`, `/credits`).
