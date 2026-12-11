# Project Instructions: KurMovie (kurmovie.com)

You are building and maintaining **KurMovie** (`https://kurmovie.com`), a production full-stack film culture, review, Script Hub, and crew platform.

## 1. Tech Stack & Deployment Architecture

- **Framework:** Next.js (App Router) with TypeScript and Tailwind CSS
- **UI & Motion:** Reusable component primitives in `src/components/ui/`, Lucide icons (`lucide-react`), optional reduced-motion-safe animations
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, Auth, Private Storage for Phase 2 scripts)
- **External Data:** TMDB API (server-side only via `TMDB_API_KEY` / `TMDB_API_READ_TOKEN`, cached in Postgres; never expose server keys in `NEXT_PUBLIC_*`)
- **Hosting:** Vercel (`kurmovie.com` DNS points to Vercel once Phase 1 is ready to promote from the `main` placeholder)
- **Git Workflow:** Protect `main`; develop each phase on a dedicated branch (e.g., `phase-1-movie-platform`) and never commit `.env.local`, real user data, or secrets.

## 2. Non-Negotiable Legal, Copyright & Content Rules

- **Original Scores Only:** Only display `KurScore` (admin 0-10), `Audience Pulse` (members 1-10 smoothed, hidden below 5 votes), and `TMDB` user rating (with TMDB credit). Never copy, scrape, or display IMDb ratings/reviews or Rotten Tomatoes scores/logos unless `licensed_ratings` is enabled with a written licence. Plain-text outbound links (`View on IMDb`, `View on Rotten Tomatoes`) are permitted.
- **Image Provenance (`movie_images`):** Every image must store `image_url`, `image_source` (`tmdb`, `itunes`, `sponsor`, `owned`), `credit_text`, `licence_note`, `added_by`, and `added_at` (plus `source_link` when `itunes`). Show TMDB posters at `w500` unaltered (or Apple iTunes fallback artwork only with a direct Apple TV store link), with KurScore/Raja's Pick badges placed *beside* (never overlaid on) the poster. Never offer poster downloads.
- **Sponsored Content:** Always label paid promotions `Sponsored`, keep them separate from `KurScore` reviews, require sponsor-supplied artwork + recorded warranty (`sponsor_warranty_accepted = true`) before publishing, and disclose affiliate links.
- **Copyright Takedowns:** Keep the footer link `Report a copyright issue` (`/copyright`), auto-hide reported images until reviewed, and support one-click `Hide image` in `/admin`.
- **Terms & Privacy:** Show first-visit bottom consent banner (non-blocking for crawlers), require checkbox acceptance on signup / script submission / director reading, and store acceptance records with document version and salted IP hash (max 90 days retention). Keep all legal texts labeled `DRAFT` in `/admin` until lawyer review.

## 3. Quality Gate Before Every Commit/Push

- `npx tsc --noEmit` and `npm run lint` and `npm run build` pass with zero errors.
- Mobile-first check (`360px`, `768px`, `1440px`): zero horizontal overflow, WCAG AA contrast in both Dark (default) and Light themes, proper alt text and labels.
- Verify `git diff --cached --name-only` contains no `.env.local` or sensitive data.
