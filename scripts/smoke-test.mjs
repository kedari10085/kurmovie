#!/usr/bin/env node
/**
 * Automated HTTP & compliance smoke tests for KurMovie Phase 1.
 * Usage: node scripts/smoke-test.mjs [baseUrl]
 */
const base = (process.argv[2] || "http://localhost:3099").replace(/\/$/, "");

async function run() {
  const routes = [
    "/",
    "/?tab=te",
    "/?tab=world&sub=ko",
    "/browse",
    "/browse?age=kids",
    "/movies/inception-2010",
    "/movies/rrr-2022",
    "/lists",
    "/lists/kurmovie-100",
    "/reviews",
    "/upcoming",
    "/ott-this-week",
    "/search?q=Telugu",
    "/profile",
    "/login",
    "/signup",
    "/admin",
    "/about",
    "/privacy",
    "/terms",
    "/contact",
    "/copyright",
    "/credits",
    "/robots.txt",
    "/sitemap.xml",
    "/ads.txt",
  ];

  for (const route of routes) {
    const res = await fetch(`${base}${route}`);
    if (res.status !== 200) {
      throw new Error(`Expected 200 for ${route}, got ${res.status}`);
    }
  }

  // 1. Kids safety check: must never return 18+ or adult titles
  const kidsRes = await fetch(`${base}/api/movies?age=kids`);
  const kidsJson = await kidsRes.json();
  if (kidsJson.movies.some((m) => m.age_group === "18+" || m.is_adult || m.parental_guide.status !== "approved")) {
    throw new Error("Kids safety gate failed: unapproved or 18+ title returned.");
  }

  // 2. Sponsor warranty gate check: must reject publishing without warranty checkbox
  const promoFail = await fetch(`${base}/api/admin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "create_promotion",
      title: "Warranty Enforcement Test",
      target_url: "https://example.com",
      placement: "home_spotlight",
      is_affiliate: false,
      start_date: "2026-12-11",
      end_date: "2027-01-11",
      sponsor_image_url: "https://example.com/banner.jpg",
      sponsor_name: "Sponsor Test",
      sponsor_contact: "sponsor@example.com",
      sponsor_warranty_accepted: false,
      publish: true,
    }),
  });
  if (promoFail.status !== 400) {
    throw new Error(`Expected 400 when sponsor_warranty_accepted is false, got ${promoFail.status}`);
  }

  // 3. Audience Pulse hiding rule below 5 votes (movie 10 has 0 votes)
  const pulseMovieRes = await fetch(`${base}/api/movies?q=Shaun`);
  const pulseMovieJson = await pulseMovieRes.json();
  const shaun = pulseMovieJson.movies[0];
  if (!shaun || shaun.audience_pulse.is_visible !== false) {
    throw new Error("Audience Pulse score must remain hidden when total_votes < 5");
  }

  console.log(`PASS: Verified ${routes.length} routes (200 OK), Kids safe mode (${kidsJson.count} films), Sponsor warranty gate (400), and Audience Pulse threshold.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
