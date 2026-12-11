# Project Instructions: kurmovie.com

You are building and maintaining **kurmovie.com**, a fast static web application hosted on GitHub Pages (`https://kurmovie.com`) with DNS managed on GoDaddy.

> Note: This project uses the domain **kurmovie.com** and repository **kedari10085/kurmovie** (not `kumovie.com`). Any initial placeholder `index.html` in the root is strictly a domain-verification stub—replace it completely when implementing the movie website UI.

## 1. Hosting & Deployment Architecture (Fixed Technical Stack)

- **Host:** GitHub Pages deployed from branch `main` at `/ (root)` of repo `kedari10085/kurmovie` (or target remote configured in git).
- **Custom Domain:** `kurmovie.com` (`CNAME` file at repo root must always contain `kurmovie.com`; `.nojekyll` empty file at repo root for fast static deploys).
- **Static Architecture:** All core pages, interactive tools, routing links, and scripts must work as pure client-side static HTML/CSS/JS on GitHub Pages (never claim or fake server-side Node/AI backends if running statically; any dynamic APIs must use explicit CORS-enabled serverless endpoints or official client-side data/APIs).
- **Asset Cache-Busting:** Always version `<link>` and `<script>` references (e.g., `style.css?v=YYYYMMDD`) when modifying shared CSS/JS so GitHub Pages Fastly CDN updates atomically with HTML.

## 2. Required Infrastructure & Trust Files

Always maintain these root files accurately:

- `CNAME` -> `kurmovie.com`
- `.nojekyll` -> empty file
- `.gitignore` -> must exclude `.env`, `.env.local`, `node_modules/`, `__pycache__/`, `*.zip`, `*.pickle`, `client_secret*.json`, large temporary media/logs, and never stage secrets or tokens into Git.
- `robots.txt` -> allows `Googlebot`, `Mediapartners-Google`, `Bingbot`, `*`, and links `Sitemap: https://kurmovie.com/sitemap.xml`.
- `sitemap.xml` -> lists ONLY canonical, high-value, indexable `200 OK` HTML URLs (exclude `404.html`, `noindex` stubs, and empty utility screens).
- `ads.txt` -> keep AdSense publisher record valid if AdSense is enabled (`google.com, pub-6486100564395126, DIRECT, f08c47fec0942fa0`).
- **Governance pages** (`about.html`, `contact.html`, `privacy.html`, `terms.html`, `disclaimer.html`, `404.html`) -> authentic publisher/editorial info with zero fabricated statistics or fake reviews.

## 3. SEO, Accessibility & AdSense Quality Gate (Enforce Before Every `git push`)

Before declaring any feature or page complete:

1. Verify every HTML page has unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, and **exactly one `<h1>`**.
2. Verify zero horizontal overflow (`scrollWidth <= clientWidth`) at both desktop (`1366px`) and mobile (`<= 504px` / `390px`) widths in headless Chrome, and zero invisible text (never leave light `#fff` text over light backgrounds).
3. Verify no blocking fullscreen page loaders (`#page-loader`) delay First Contentful Paint.
4. Keep `adsbygoogle.js` off sparse interactive/redirect/utility/legal/404 pages; every ad-eligible page must contain substantial, original, authoritative content.
5. Check `git diff --cached --name-only` before pushing so no `.env`, zips, videos, or scratch scripts ever get committed to public GitHub.

## 4. UI & Domain Features Prompt

Visual layout, theme, and movie-domain functionality remain completely open to the user's explicit UI/product prompt.
