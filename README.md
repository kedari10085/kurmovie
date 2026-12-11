# KurMovie (`kurmovie.com`)

Independent film culture, **KurScore** editorial reviews, **Audience Pulse** feedback, age-suitability guides (Ages 1–3 through 18+), and multi-language cinema discovery.

> Current Branch: `phase-1-movie-platform` (Phase 1 complete; `main` holds the initial domain placeholder until Vercel deployment).

## Phase 1 Folder Structure

```text
kurmovie/
├── docs/ci-workflow-template.yml    # GitHub Actions CI template (enable via Actions UI)
├── docs/decisions.md                # Architectural & legal compliance ADRs
├── public/ads.txt                   # AdSense verification file
├── scripts/generate-licenses.mjs    # Auto-generates open-source notice for /credits
├── supabase/migrations/             # PostgreSQL schema + RLS policies
│   └── 001_phase1_core.sql
├── src/
│   ├── app/                         # Next.js App Router pages & API route handlers
│   │   ├── api/                     # /api/movies, /pulse, /reviews, /lists/member, /taste, /terms, /copyright, /promotions, /admin
│   │   ├── movies/[slug]/           # Movie detail, KurScore, Parental Guide, Audience Pulse, Reviews
│   │   ├── lists/[slug]/            # Ranked editorial lists (DRAFT until published)
│   │   ├── browse/                  # Filterable & sortable grid + mobile bottom-sheet filters
│   │   ├── reviews/, upcoming/, ott-this-week/, search/, profile/, login/, signup/, admin/
│   │   └── about/, privacy/, terms/, contact/, copyright/, credits/
│   ├── components/                  # Reusable UI library, layout, movie & admin modules
│   ├── data/seed/                   # 28 curated starter films + DRAFT Best-Of lists
│   ├── lib/                         # TMDB client, Supabase helpers, Audience Pulse math, queries
│   ├── styles/tokens.css            # Dark-first & Light design tokens
│   └── types/kurmovie.ts            # TypeScript domain contracts
└── .env.example                     # Environment variable template
```

## Accounts & API Keys Needed (Where to Put Them)

1. **Supabase** (`https://supabase.com`) — Create a free project:
   - Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - Copy **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Copy **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`
   - Run `supabase/migrations/001_phase1_core.sql` in **Supabase → SQL Editor**.
2. **TMDB** (`https://www.themoviedb.org/settings/api`) — Create an API key / v4 Read Access Token:
   - Put in `TMDB_API_KEY` / `TMDB_API_READ_TOKEN` (server-side only; never prefix with `NEXT_PUBLIC_`).
   - *Important:* Free TMDB keys are for non-commercial use. Obtain a commercial licence from TMDB before monetising with ads or sponsored content.
3. **Vercel** (`https://vercel.com`) — Connect your `kedari10085/kurmovie` GitHub repo and paste the `.env.local` keys into **Vercel → Project Settings → Environment Variables**.

Copy `.env.example` to `.env.local` inside `c:\Users\kedar\Downloads\kurmovie` and fill in your values. Until keys are added, KurMovie runs locally in preview mode using the curated seed catalog and cookie-backed lists.

## Local Development & Verification

```powershell
npm install
npm run typecheck
npm run lint
npm run build
npm run dev
```

Open `http://localhost:3000`.

## KurMovie MCP Server (`https://kurmovie.com/mcp`)

KurMovie exposes a Streamable HTTP MCP server at `/mcp` (`src/app/mcp/route.ts`) built with `@modelcontextprotocol/sdk`:

- **Auth & Safety:** Set `KURMOVIE_MCP_TOKEN` (a 32+ character secret) in Vercel Environment Variables and `.env.local`. All write tools save as **DRAFT** by default (`confirm: true` required to publish/hide), every call is rate-limited and logged to the MCP Audit Log, and visitor comments are marked untrusted data.
- **20 Tools:** `search_movies`, `get_movie`, `add_movie_from_tmdb`, `set_kurscore_and_review`, `update_movie_tags`, `list_pending_comments`, `approve_comment`, `reject_comment`, `reply_to_comment`, `create_collection`, `add_to_collection`, `create_promotion`, `list_copyright_reports`, `hide_image`, `get_site_stats`, `create_list`, `add_to_list`, `reorder_list`, `set_list_reason`, `publish_list`.

### Test with MCP Inspector
```powershell
npx @modelcontextprotocol/inspector
```
Choose **Streamable HTTP**, set URL to `https://kurmovie.com/mcp` (or `http://localhost:3000/mcp`), and add header `Authorization: Bearer <YOUR_KURMOVIE_MCP_TOKEN>`.

### Connect to Antigravity & Gemini CLI
Add to `C:\Users\kedar\.gemini\config\mcp_config.json` (or run `agy mcp add --type http -H "Authorization: Bearer <TOKEN>" kurmovie https://kurmovie.com/mcp`):
```json
{
  "mcpServers": {
    "kurmovie": {
      "serverUrl": "https://kurmovie.com/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_KURMOVIE_MCP_TOKEN"
      }
    }
  }
}
```

### Connect to Gemini Web App
1. Open `https://gemini.google.com` → **Settings → Connected Apps → Add a custom app** *(note: availability depends on Google's regional/personal account rollout)*.
2. Paste `https://kurmovie.com/mcp`, authenticate/save, and invoke `@kurmovie` in chat.

## Deploying to Vercel (`kurmovie.com`)

1. Merge `phase-1-movie-platform` into `main` once ready to switch off the static GitHub Pages placeholder.
2. Import `kedari10085/kurmovie` into **Vercel**, add your environment variables, and add custom domain `kurmovie.com`.
3. Update GoDaddy DNS (`A` `@` and `CNAME` `www`) to the exact records Vercel displays.
4. Have a lawyer review the **DRAFT** Terms of Use, Privacy Policy, and Copyright Takedown pages before public launch.
