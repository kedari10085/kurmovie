#!/usr/bin/env node
/**
 * Automated HTTP, compliance & MCP smoke tests for KurMovie.
 * Usage: node scripts/smoke-test.mjs [baseUrl] [mcpToken]
 */
const base = (process.argv[2] || "http://localhost:3099").replace(/\/$/, "");
const mcpToken = process.argv[3] || process.env.KURMOVIE_MCP_TOKEN || "";

async function run() {
  const routes = [
    "/",
    "/?tab=te",
    "/?tab=zh",
    "/?tab=world&sub=ko",
    "/browse",
    "/browse?age=kids",
    "/browse?award=oscar",
    "/movies/inception-2010",
    "/movies/rrr-2022",
    "/lists",
    "/lists/kurmovie-100",
    "/lists/best-100-chinese-movies",
    "/lists/best-100-martial-arts-movies",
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
      throw new Error(`Route ${route} returned ${res.status}`);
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

  // 3. Audience Pulse hiding rule below 5 votes
  const pulseMovieRes = await fetch(`${base}/api/movies?q=Shaun`);
  const pulseMovieJson = await pulseMovieRes.json();
  const shaun = pulseMovieJson.movies[0];
  if (!shaun || shaun.audience_pulse.is_visible !== false) {
    throw new Error("Audience Pulse score must remain hidden when total_votes < 5");
  }

  // 3b. Know Your Movies hero, Awards & Tag search verification
  const homeHtml = await (await fetch(`${base}/`)).text();
  if (!homeHtml.includes("Know Your Movies")) {
    throw new Error("Homepage missing main Know Your Movies heading");
  }
  const oscarJson = await (await fetch(`${base}/api/movies?award=oscar`)).json();
  if (!oscarJson.count || oscarJson.count < 10) {
    throw new Error(`Expected >= 10 Oscar films, got ${oscarJson.count}`);
  }
  const maJson = await (await fetch(`${base}/api/movies?tag=Martial%20Arts`)).json();
  if (!maJson.count || maJson.count < 80) {
    throw new Error(`Expected >= 80 Martial Arts tagged films, got ${maJson.count}`);
  }
  const goreJson = await (await fetch(`${base}/api/movies?q=Gore`)).json();
  if (!goreJson.count || goreJson.count < 5) {
    throw new Error(`Expected >= 5 Gore advisory films in search, got ${goreJson.count}`);
  }
  const year2000Json = await (await fetch(`${base}/api/movies?year=2000`)).json();
  if (!year2000Json.count || year2000Json.count < 2) {
    throw new Error(`Expected >= 2 films for year=2000, got ${year2000Json.count}`);
  }

  // Gore Top 100+ & r/Goremovies filter verification
  const goreListRes = await fetch(`${base}/lists/top-100-gore-movies`);
  if (goreListRes.status !== 200) {
    throw new Error(`/lists/top-100-gore-movies returned HTTP ${goreListRes.status}`);
  }
  const goreListHtml = await goreListRes.text();
  if (!goreListHtml.includes("Martyrs") || !goreListHtml.includes("Not for Mild Heart")) {
    throw new Error("/lists/top-100-gore-movies missing expected Gore titles/badges");
  }
  const goreSortedJson = await (await fetch(`${base}/api/movies?sort=gore`)).json();
  if (!goreSortedJson.count || goreSortedJson.count < 200 || (goreSortedJson.movies?.[0]?.gore_level || 0) < 9.5) {
    throw new Error(`Expected >= 200 movies with sort=gore top >= 9.5`);
  }
  const relGoreJson = await (await fetch(`${base}/api/movies?tag=Religious%20Gore`)).json();
  if (!relGoreJson.count || relGoreJson.count < 30) {
    throw new Error(`Expected >= 30 Religious Gore films, got ${relGoreJson.count}`);
  }
  const bannedGoreJson = await (await fetch(`${base}/api/movies?tag=Banned%20Film`)).json();
  if (!bannedGoreJson.count || bannedGoreJson.count < 20) {
    throw new Error(`Expected >= 20 Banned films, got ${bannedGoreJson.count}`);
  }
  const audienceGoreJson = await (await fetch(`${base}/api/movies?tag=People%27s%20Choice`)).json();
  if (!audienceGoreJson.count || audienceGoreJson.count < 100) {
    throw new Error(`Expected >= 100 People's Choice films, got ${audienceGoreJson.count}`);
  }

  // Most Banned Worldwide & Best 100 Horror list checks
  const bannedListRes = await fetch(`${base}/lists/most-banned-movies`);
  if (bannedListRes.status !== 200) {
    throw new Error(`/lists/most-banned-movies returned HTTP ${bannedListRes.status}`);
  }
  const bannedListHtml = await bannedListRes.text();
  if (!bannedListHtml.includes("Lightyear") || !bannedListHtml.includes("People&#x27;s")) {
    throw new Error("/lists/most-banned-movies missing expected banned films or People's Choice strip");
  }
  const bannedSortedJson = await (await fetch(`${base}/api/movies?sort=banned`)).json();
  if (!bannedSortedJson.count || (bannedSortedJson.movies?.[0]?.banned_countries_count || 0) < 10) {
    throw new Error("Expected sort=banned top item to have >= 10 banned countries");
  }
  const horrorListRes = await fetch(`${base}/lists/best-100-horror-movies`);
  if (horrorListRes.status !== 200) {
    throw new Error(`/lists/best-100-horror-movies returned HTTP ${horrorListRes.status}`);
  }
  const horrorListHtml = await horrorListRes.text();
  if (!horrorListHtml.includes("The Shining") || !horrorListHtml.includes("Psycho")) {
    throw new Error("/lists/best-100-horror-movies missing expected Horror classics");
  }
  const disturbingListRes = await fetch(`${base}/lists/most-disturbing-and-unsettling-movies`);
  if (disturbingListRes.status !== 200) {
    throw new Error(`/lists/most-disturbing-and-unsettling-movies returned HTTP ${disturbingListRes.status}`);
  }
  const disturbingListHtml = await disturbingListRes.text();
  if (!disturbingListHtml.includes("Come and See") || !disturbingListHtml.includes("Unsettling")) {
    throw new Error("/lists/most-disturbing-and-unsettling-movies missing expected Unsettling titles/badges");
  }
  const unsettleSortedJson = await (await fetch(`${base}/api/movies?sort=unsettlement&tag=Unsettling`)).json();
  if (!unsettleSortedJson.count || unsettleSortedJson.count < 140 || (unsettleSortedJson.movies?.[0]?.unsettlement_level || 0) < 9.8) {
    throw new Error(`Expected >= 140 Unsettling films with top unsettlement >= 9.8, got ${unsettleSortedJson.count}`);
  }
  const visualListRes = await fetch(`${base}/lists/most-beautiful-and-breathtaking-movies`);
  if (visualListRes.status !== 200) {
    throw new Error(`/lists/most-beautiful-and-breathtaking-movies returned HTTP ${visualListRes.status}`);
  }
  const visualListHtml = await visualListRes.text();
  if (!visualListHtml.includes("The Fall") || !visualListHtml.includes("Breathtaking")) {
    throw new Error("/lists/most-beautiful-and-breathtaking-movies missing expected Visual Beauty titles/badges");
  }
  const visualSortedJson = await (await fetch(`${base}/api/movies?sort=breathtaking&tag=Breathtaking`)).json();
  if (!visualSortedJson.count || visualSortedJson.count < 180 || (visualSortedJson.movies?.[0]?.visual_beauty_score || 0) < 9.9) {
    throw new Error(`Expected >= 180 Breathtaking films with top score >= 9.9, got ${visualSortedJson.count}`);
  }
  const thrillerListRes = await fetch(`${base}/lists/best-thrillers-of-all-time`);
  if (thrillerListRes.status !== 200) {
    throw new Error(`/lists/best-thrillers-of-all-time returned HTTP ${thrillerListRes.status}`);
  }
  const thrillerListHtml = await thrillerListRes.text();
  if (!thrillerListHtml.includes("The Silence of the Lambs") || !thrillerListHtml.includes("Thriller")) {
    throw new Error("/lists/best-thrillers-of-all-time missing expected Thriller titles/badges");
  }
  const mindListRes = await fetch(`${base}/lists/best-mind-bending-movies`);
  if (mindListRes.status !== 200) {
    throw new Error(`/lists/best-mind-bending-movies returned HTTP ${mindListRes.status}`);
  }
  const mindListHtml = await mindListRes.text();
  if (!mindListHtml.includes("Memento") || !mindListHtml.includes("Mind-Bender")) {
    throw new Error("/lists/best-mind-bending-movies missing expected Mind-Bender titles/badges");
  }
  const thrillerApiJson = await (await fetch(`${base}/api/movies?sort=thriller&tag=Thriller`)).json();
  if (!thrillerApiJson.count || thrillerApiJson.count < 220 || (thrillerApiJson.movies?.[0]?.thriller_score || 0) < 9.9) {
    throw new Error(`Expected >= 220 Thriller essentials with top score >= 9.9, got ${thrillerApiJson.count}`);
  }
  const mindApiJson = await (await fetch(`${base}/api/movies?sort=mind-bending&tag=Mind-Bending`)).json();
  if (!mindApiJson.count || mindApiJson.count < 130 || (mindApiJson.movies?.[0]?.mind_bending_score || 0) < 9.9) {
    throw new Error(`Expected >= 130 Mind-Benders with top score >= 9.9, got ${mindApiJson.count}`);
  }
  const underratedListRes = await fetch(`${base}/lists/best-underrated-movies`);
  if (underratedListRes.status !== 200) {
    throw new Error(`/lists/best-underrated-movies returned HTTP ${underratedListRes.status}`);
  }
  const underratedListHtml = await underratedListRes.text();
  if (!underratedListHtml.includes("Coherence") || !underratedListHtml.includes("Underrated")) {
    throw new Error("/lists/best-underrated-movies missing expected Underrated titles/badges");
  }
  const underratedApiJson = await (await fetch(`${base}/api/movies?sort=underrated&tag=Underrated`)).json();
  if (!underratedApiJson.count || underratedApiJson.count < 245 || (underratedApiJson.movies?.[0]?.underrated_score || 0) < 9.0) {
    throw new Error(`Expected >= 245 Underrated gems with top score >= 9.0, got ${underratedApiJson.count}`);
  }
  const animListRes = await fetch(`${base}/lists/best-animation-movies`);
  if (animListRes.status !== 200) {
    throw new Error(`/lists/best-animation-movies returned HTTP ${animListRes.status}`);
  }
  const animListHtml = await animListRes.text();
  if (!animListHtml.includes("Spirited Away") || !animListHtml.includes("The Lion King")) {
    throw new Error("/lists/best-animation-movies missing expected Animation titles");
  }
  const animeListRes = await fetch(`${base}/lists/best-anime-movies`);
  if (animeListRes.status !== 200) {
    throw new Error(`/lists/best-anime-movies returned HTTP ${animeListRes.status}`);
  }
  const animeListHtml = await animeListRes.text();
  if (!animeListHtml.includes("Grave of the Fireflies") || !animeListHtml.includes("Anime")) {
    throw new Error("/lists/best-anime-movies missing expected Anime titles/badges");
  }
  const animApiJson = await (await fetch(`${base}/api/movies?sort=animation&tag=Animation`)).json();
  if (!animApiJson.count || animApiJson.count < 165 || (animApiJson.movies?.[0]?.animation_score || 0) < 9.5) {
    throw new Error(`Expected >= 165 Animation essentials with top score >= 9.5, got ${animApiJson.count}`);
  }
  const animeApiJson = await (await fetch(`${base}/api/movies?sort=animation&tag=Anime`)).json();
  if (!animeApiJson.count || animeApiJson.count < 65 || (animeApiJson.movies?.[0]?.animation_score || 0) < 9.5) {
    throw new Error(`Expected >= 65 Anime essentials with top score >= 9.5, got ${animeApiJson.count}`);
  }
  const indianListRes = await fetch(`${base}/lists/best-indian-movies`);
  if (indianListRes.status !== 200) {
    throw new Error(`/lists/best-indian-movies returned HTTP ${indianListRes.status}`);
  }
  const indianListHtml = await indianListRes.text();
  if (!indianListHtml.includes("Santosh") || !indianListHtml.includes("All We Imagine as Light")) {
    throw new Error("/lists/best-indian-movies missing expected Santosh / Cannes / National Award titles");
  }
  const santoshRes = await fetch(`${base}/movies/santosh-2024`);
  if (santoshRes.status !== 200) {
    throw new Error(`/movies/santosh-2024 returned HTTP ${santoshRes.status}`);
  }
  const santoshHtml = await santoshRes.text();
  if (!santoshHtml.includes("Asian Film Awards") || !santoshHtml.includes("BIFA") || !santoshHtml.includes("Camerimage")) {
    throw new Error("/movies/santosh-2024 missing expected international festival/award citations");
  }
  const indianApiJson = await (await fetch(`${base}/api/movies?sort=indian&tag=Indian+Cinema+300`)).json();
  if (!indianApiJson.count || indianApiJson.count > 300 || indianApiJson.count < 290) {
    throw new Error(`Expected strictly <= 300 Indian Cinema canon (around 300), got ${indianApiJson.count}`);
  }

  const koreanListRes = await fetch(`${base}/lists/best-korean-movies`);
  if (koreanListRes.status !== 200) {
    throw new Error(`/lists/best-korean-movies returned HTTP ${koreanListRes.status}`);
  }
  const koreanListHtml = await koreanListRes.text();
  if (!koreanListHtml.includes("Parasite") || !koreanListHtml.includes("No Other Choice")) {
    throw new Error("/lists/best-korean-movies missing expected Parasite / No Other Choice titles");
  }
  const nocRes = await fetch(`${base}/movies/no-other-choice-2025`);
  if (nocRes.status !== 200) {
    throw new Error(`/movies/no-other-choice-2025 returned HTTP ${nocRes.status}`);
  }
  const nocHtml = await nocRes.text();
  if (!nocHtml.includes("46th Blue Dragon Best Film") || !nocHtml.includes("98th Oscar International Shortlist")) {
    throw new Error("/movies/no-other-choice-2025 missing expected Blue Dragon / Oscar citations");
  }
  const koreanApiJson = await (await fetch(`${base}/api/movies?sort=korean&tag=Korean+Cinema`)).json();
  if (!koreanApiJson.count || koreanApiJson.count < 210) {
    throw new Error(`Expected >= 210 Korean Cinema canon films, got ${koreanApiJson.count}`);
  }

  const japaneseListRes = await fetch(`${base}/lists/best-japanese-movies`);
  if (japaneseListRes.status !== 200) {
    throw new Error(`/lists/best-japanese-movies returned HTTP ${japaneseListRes.status}`);
  }
  const japaneseListHtml = await japaneseListRes.text();
  if (!japaneseListHtml.includes("Seven Samurai") || !japaneseListHtml.includes("Kokuho")) {
    throw new Error("/lists/best-japanese-movies missing expected Seven Samurai / Kokuho titles");
  }
  const kokuhoRes = await fetch(`${base}/movies/kokuho-2025`);
  if (kokuhoRes.status !== 200) {
    throw new Error(`/movies/kokuho-2025 returned HTTP ${kokuhoRes.status}`);
  }
  const kokuhoHtml = await kokuhoRes.text();
  if (!kokuhoHtml.includes("49th Japan Academy Picture of the Year") || !kokuhoHtml.includes("w342")) {
    throw new Error("/movies/kokuho-2025 missing expected Japan Academy citation or optimized w342 poster");
  }
  const japaneseApiJson = await (await fetch(`${base}/api/movies?sort=japanese&tag=Japanese+Cinema`)).json();
  if (!japaneseApiJson.count || japaneseApiJson.count < 295) {
    throw new Error(`Expected >= 295 Japanese Cinema canon films, got ${japaneseApiJson.count}`);
  }

  // 4. MCP Auth gate: unauthenticated POST to /mcp must NEVER succeed (must return 401 or 503)
  const unauthMcp = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  if (unauthMcp.status !== 401 && unauthMcp.status !== 503) {
    throw new Error(`Unauthenticated /mcp should return 401 or 503, got ${unauthMcp.status}`);
  }

  let mcpTested = false;
  if (mcpToken) {
    const listRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${mcpToken}`,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
    });
    if (listRes.status !== 200) {
      throw new Error(`Authenticated /mcp tools/list returned ${listRes.status}`);
    }
    const listJson = await listRes.json();
    const toolCount = listJson.result?.tools?.length || 0;
    if (toolCount !== 20) {
      throw new Error(`Expected 20 MCP tools, found ${toolCount}`);
    }

    // Test search_movies call
    const callRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${mcpToken}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: "search_movies", arguments: { language: "te", limit: 5 } },
      }),
    });
    if (callRes.status !== 200) {
      throw new Error(`MCP search_movies returned ${callRes.status}`);
    }

    // Test draft-by-default / confirm=true enforcement on set_kurscore_and_review
    const blockedPub = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${mcpToken}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: {
          name: "set_kurscore_and_review",
          arguments: { movie_id: 1, score: 9.2, publish: true, confirm: false },
        },
      }),
    });
    const blockedJson = await blockedPub.json();
    if (!blockedJson.result?.isError) {
      throw new Error("Expected set_kurscore_and_review(publish=true, confirm=false) to block!");
    }
    mcpTested = true;
  }

  console.log(
    `PASS: Verified ${routes.length} routes (200 OK), Kids safe mode (${kidsJson.count} films), Sponsor warranty gate (400), Pulse threshold, and /mcp auth (${unauthMcp.status}${mcpTested ? ", 20 tools + confirm guard verified" : ""}).`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
