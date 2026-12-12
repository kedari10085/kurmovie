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
