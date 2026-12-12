"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, EyeOff, Search, ShieldAlert, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RedditGoreSyncCard } from "@/components/admin/RedditGoreSyncCard";
import type {
  CopyrightReportRecord,
  EditorialListRecord,
  McpAuditLogEntry,
  MemberReviewRecord,
  MovieRecord,
  SponsoredPromotion,
} from "@/types/kurmovie";

interface AdminInitialData {
  stats: {
    total_movies: number;
    rajas_picks: number;
    published_lists: number;
    draft_lists: number;
    total_pulses: number;
    total_reviews: number;
    open_copyright_reports: number;
    taste_profiles_count: number;
    terms_acceptances_count: number;
    licensed_ratings: boolean;
  };
  movies: MovieRecord[];
  lists: EditorialListRecord[];
  reviews: MemberReviewRecord[];
  promotions: SponsoredPromotion[];
  copyright_reports: CopyrightReportRecord[];
  mcp_audit_logs?: McpAuditLogEntry[];
  tmdb_configured: boolean;
}

export function AdminDashboardClient({ initial }: { initial: AdminInitialData }) {
  const [tab, setTab] = useState<"movies" | "guides" | "lists" | "reviews" | "promos" | "copyright" | "tmdb" | "mcp">("movies");
  const [movies, setMovies] = useState(initial.movies);
  const [lists, setLists] = useState(initial.lists);
  const [reviews, setReviews] = useState(initial.reviews);
  const [promos, setPromos] = useState(initial.promotions);
  const [reports, setReports] = useState(initial.copyright_reports);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Selected movie for KurScore or Parental Guide editing
  const [selectedMovieId, setSelectedMovieId] = useState<number>(movies[0]?.id || 1);
  const selectedMovie = movies.find((m) => m.id === selectedMovieId) || movies[0];

  const [kurScore, setKurScore] = useState(selectedMovie?.kur_score?.toString() || "");
  const [isRajasPick, setIsRajasPick] = useState(Boolean(selectedMovie?.is_rajas_pick));
  const [isFeaturedHero, setIsFeaturedHero] = useState(Boolean(selectedMovie?.is_featured_hero));
  const [verdict, setVerdict] = useState(selectedMovie?.kur_review_verdict || "");
  const [reviewBody, setReviewBody] = useState(selectedMovie?.kur_review_body || "");
  const [reviewStatus, setReviewStatus] = useState<"draft" | "published">(selectedMovie?.kur_review_status || "draft");
  const [ageGroup, setAgeGroup] = useState<MovieRecord["age_group"]>(selectedMovie?.age_group || "18+");

  // Parental Guide state
  const [violence, setViolence] = useState(selectedMovie?.parental_guide.violence || "None");
  const [scary, setScary] = useState(selectedMovie?.parental_guide.scary_scenes || "None");
  const [language, setLanguage] = useState(selectedMovie?.parental_guide.language || "None");
  const [romance, setRomance] = useState(selectedMovie?.parental_guide.romance_adult || "None");
  const [drugs, setDrugs] = useState(selectedMovie?.parental_guide.drugs_alcohol || "None");
  const [minAge, setMinAge] = useState(selectedMovie?.parental_guide.suggested_min_age?.toString() || "");
  const [guideNote, setGuideNote] = useState(selectedMovie?.parental_guide.original_note || "");
  const [guideStatus, setGuideStatus] = useState<"draft" | "approved">(
    selectedMovie?.parental_guide.status === "approved" ? "approved" : "draft"
  );

  // Promotions state
  const [promoTitle, setPromoTitle] = useState("");
  const [promoUrl, setPromoUrl] = useState("");
  const [promoImageUrl, setPromoImageUrl] = useState("");
  const [sponsorName, setSponsorName] = useState("");
  const [sponsorContact, setSponsorContact] = useState("");
  const [warrantyChecked, setWarrantyChecked] = useState(false);
  const [isAffiliate, setIsAffiliate] = useState(false);

  // TMDB Search & Manual Poster Fallback state
  const [tmdbQuery, setTmdbQuery] = useState("");
  const [tmdbResults, setTmdbResults] = useState<Array<{ id: number; title: string; release_date: string; vote_average: number }>>([]);
  const [manualPosterUrl, setManualPosterUrl] = useState("");
  const [manualPosterCredit, setManualPosterCredit] = useState("Supplied licensed artwork");
  const [manualPosterLicence, setManualPosterLicence] = useState("Admin owned / written studio licence");
  const [manualPosterSource, setManualPosterSource] = useState<"owned" | "sponsor">("owned");

  function selectMovie(id: number) {
    setSelectedMovieId(id);
    const m = movies.find((item) => item.id === id);
    if (!m) return;
    setKurScore(m.kur_score !== null ? String(m.kur_score) : "");
    setIsRajasPick(m.is_rajas_pick);
    setIsFeaturedHero(m.is_featured_hero);
    setVerdict(m.kur_review_verdict || "");
    setReviewBody(m.kur_review_body || "");
    setReviewStatus(m.kur_review_status);
    setAgeGroup(m.age_group);
    setViolence(m.parental_guide.violence);
    setScary(m.parental_guide.scary_scenes);
    setLanguage(m.parental_guide.language);
    setRomance(m.parental_guide.romance_adult);
    setDrugs(m.parental_guide.drugs_alcohol);
    setMinAge(m.parental_guide.suggested_min_age ? String(m.parental_guide.suggested_min_age) : "");
    setGuideNote(m.parental_guide.original_note || "");
    setGuideStatus(m.parental_guide.status === "approved" ? "approved" : "draft");
  }

  async function saveKurScore(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_kurscore",
        movie_id: selectedMovieId,
        kur_score: kurScore === "" ? null : Number(kurScore),
        is_rajas_pick: isRajasPick,
        is_featured_hero: isFeaturedHero,
        kur_review_verdict: verdict,
        kur_review_body: reviewBody,
        kur_review_status: reviewStatus,
        age_group: ageGroup,
      }),
    });
    const data = await res.json();
    if (res.ok && data.movie) {
      setMovies((prev) => prev.map((m) => (m.id === data.movie.id ? data.movie : m)));
      setStatusMsg(`Saved KurScore & metadata for ${data.movie.title}`);
    } else {
      setStatusMsg(data.error || "Update failed");
    }
  }

  async function saveGuide(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_guide",
        movie_id: selectedMovieId,
        violence,
        scary_scenes: scary,
        language,
        romance_adult: romance,
        drugs_alcohol: drugs,
        suggested_min_age: minAge ? Number(minAge) : null,
        original_note: guideNote,
        status: guideStatus,
      }),
    });
    const data = await res.json();
    if (res.ok && data.movie) {
      setMovies((prev) => prev.map((m) => (m.id === data.movie.id ? data.movie : m)));
      setStatusMsg(`Updated Parental Guide (${guideStatus}) for ${data.movie.title}`);
    }
  }

  async function toggleListStatus(listId: number, nextStatus: "draft" | "published") {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_list_status", list_id: listId, status: nextStatus }),
    });
    const data = await res.json();
    if (res.ok && data.list) {
      setLists((prev) => prev.map((l) => (l.id === listId ? data.list : l)));
      setStatusMsg(`List "${data.list.title}" set to ${nextStatus.toUpperCase()}`);
    }
  }

  async function moderateReview(reviewId: number, status: "approved" | "hidden") {
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: status, review_id: reviewId }),
    });
    if (res.ok) {
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, moderation_status: status } : r)));
      setStatusMsg(`Review #${reviewId} marked ${status}`);
    }
  }

  async function submitPromo(publish: boolean) {
    const today = new Date().toISOString().slice(0, 10);
    const nextMonth = new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10);
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_promotion",
        title: promoTitle,
        target_url: promoUrl,
        placement: "home_spotlight",
        is_affiliate: isAffiliate,
        start_date: today,
        end_date: nextMonth,
        sponsor_image_url: promoImageUrl,
        sponsor_name: sponsorName,
        sponsor_contact: sponsorContact,
        sponsor_warranty_accepted: warrantyChecked,
        publish,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "Could not create promotion.");
      return;
    }
    setPromos((prev) => [data.promotion, ...prev]);
    setStatusMsg(`Promotion "${data.promotion.title}" saved as ${data.promotion.status.toUpperCase()}`);
  }

  async function hideReportedImage(movieId: number | null, reportId: number) {
    if (!movieId) return;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "hide_image", movie_id: movieId, report_id: reportId }),
    });
    if (res.ok) {
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status: "resolved" } : r)));
      setStatusMsg(`Image hidden and copyright report #${reportId} resolved.`);
    }
  }

  async function handleTmdbSearch(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "tmdb_search", query: tmdbQuery }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "TMDB search failed");
      return;
    }
    setTmdbResults(data.results || []);
  }

  async function handleTmdbImport(tmdbId: number) {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "tmdb_import", tmdb_id: tmdbId }),
    });
    const data = await res.json();
    if (res.ok && data.movie) {
      setMovies((prev) => [data.movie, ...prev.filter((m) => m.id !== data.movie.id)]);
      setStatusMsg(`Imported "${data.movie.title}" from TMDB with verified w500 image provenance.`);
    } else {
      setStatusMsg(data.error || "TMDB import failed");
    }
  }

  async function handleTmdbSyncAll() {
    setStatusMsg("Syncing catalog posters (TMDB primary + Apple iTunes legal fallback)...");
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "tmdb_sync_all", force: true }),
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data.movies)) {
      setMovies(data.movies);
      setStatusMsg(
        `Synced posters: ${data.posters_ready}/${data.total} catalog movies ready (${data.tmdb_count ?? 0} TMDB · ${data.itunes_count ?? 0} iTunes fallback).`
      );
    } else {
      setStatusMsg(data.error || "Catalog poster sync failed");
    }
  }

  async function handleManualPosterSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "set_manual_poster",
        movie_id: selectedMovieId,
        image_url: manualPosterUrl,
        image_source: manualPosterSource,
        credit_text: manualPosterCredit,
        licence_note: manualPosterLicence,
      }),
    });
    const data = await res.json();
    if (res.ok && data.movie) {
      setMovies((prev) => prev.map((m) => (m.id === data.movie.id ? data.movie : m)));
      setManualPosterUrl("");
      setStatusMsg(`Saved verified ${manualPosterSource} poster fallback for "${data.movie.title}".`);
    } else {
      setStatusMsg(data.error || "Could not save manual poster fallback");
    }
  }

  return (
    <div className="space-y-6">
      {/* Legal Draft Notice (Section 10) */}
      <div className="flex flex-wrap items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-[var(--km-text)]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
        <div>
          <strong>Legal Texts Status: DRAFT.</strong> Terms of Use, Privacy Policy, and Copyright Takedown pages are marked <strong>DRAFT</strong> and must be reviewed by a qualified lawyer in India before public commercial launch. Feature flag <code>licensed_ratings</code> is currently <strong>OFF</strong>.
        </div>
      </div>

      {/* Aggregated Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {[
          { label: "Movies", val: movies.length },
          { label: "Raja's Picks", val: movies.filter((m) => m.is_rajas_pick).length },
          { label: "Published Lists", val: lists.filter((l) => l.status === "published").length },
          { label: "Draft Lists", val: lists.filter((l) => l.status === "draft").length },
          { label: "Member Reviews", val: reviews.length },
          { label: "Copyright Reports", val: reports.length },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4">
            <div className="text-2xl font-bold text-[var(--km-accent)]">{card.val}</div>
            <div className="text-xs text-[var(--km-text-muted)]">{card.label}</div>
          </div>
        ))}
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--km-border-strong)] bg-[var(--km-bg-elevated)] px-4 py-2.5 text-xs text-[var(--km-text)]">
          <CheckCircle2 className="h-4 w-4 text-[var(--km-emerald)]" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--km-border)] pb-3">
        {[
          { id: "movies", label: "KurScore & Movies" },
          { id: "guides", label: "Parental Guides" },
          { id: "lists", label: "Curated Lists" },
          { id: "reviews", label: "Moderation" },
          { id: "promos", label: "Sponsored Promos" },
          { id: "copyright", label: "Copyright Queue" },
          { id: "tmdb", label: "TMDB Import" },
          { id: "mcp", label: "MCP Audit Log" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === item.id
                ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)]"
                : "border-[var(--km-border)] bg-[var(--km-bg-elevated)] text-[var(--km-text-muted)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "movies" && (
        <form onSubmit={saveKurScore} className="space-y-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="adm-movie" className="mb-1 block text-xs font-semibold text-[var(--km-text)]">Select Movie</label>
              <select
                id="adm-movie"
                value={selectedMovieId}
                onChange={(e) => selectMovie(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
              >
                {movies.map((m) => (
                  <option key={m.id} value={m.id}>{m.title} ({m.release_year})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-kurscore" className="mb-1 block text-xs font-semibold text-[var(--km-text)]">KurScore (0–10)</label>
                <input
                  id="adm-kurscore"
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  value={kurScore}
                  onChange={(e) => setKurScore(e.target.value)}
                  className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
                />
              </div>
              <div>
                <label htmlFor="adm-age" className="mb-1 block text-xs font-semibold text-[var(--km-text)]">Age Group</label>
                <select
                  id="adm-age"
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value as MovieRecord["age_group"])}
                  className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
                >
                  <option value="1-3">1–3</option>
                  <option value="4-6">4–6</option>
                  <option value="7-12">7–12</option>
                  <option value="13-17">13–17</option>
                  <option value="18+">18+</option>
                  <option value="whole-family">Whole Family</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-[var(--km-text)]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isRajasPick} onChange={(e) => setIsRajasPick(e.target.checked)} />
              <Sparkles className="h-3.5 w-3.5 text-[var(--km-secondary)]" aria-hidden="true" /> Raja&apos;s Pick Badge
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isFeaturedHero} onChange={(e) => setIsFeaturedHero(e.target.checked)} />
              Feature on Home Hero
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              Status:
              <select
                value={reviewStatus}
                onChange={(e) => setReviewStatus(e.target.value as "draft" | "published")}
                className="rounded-lg border border-[var(--km-border)] bg-[var(--km-bg)] px-2 py-1 text-xs"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
          </div>

          <div>
            <label htmlFor="adm-verdict" className="mb-1 block text-xs font-semibold text-[var(--km-text)]">One-line Verdict</label>
            <input
              id="adm-verdict"
              value={verdict}
              onChange={(e) => setVerdict(e.target.value)}
              placeholder="Original verdict..."
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
          </div>

          <div>
            <label htmlFor="adm-body" className="mb-1 block text-xs font-semibold text-[var(--km-text)]">Full Editorial Review</label>
            <textarea
              id="adm-body"
              rows={4}
              value={reviewBody}
              onChange={(e) => setReviewBody(e.target.value)}
              placeholder="Write your original KurMovie review here..."
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
          </div>

          <Button type="submit" size="sm">Save KurScore &amp; Review</Button>
        </form>
      )}

      {tab === "guides" && (
        <form onSubmit={saveGuide} className="space-y-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
          <div>
            <label htmlFor="g-movie" className="mb-1 block text-xs font-semibold text-[var(--km-text)]">Movie</label>
            <select
              id="g-movie"
              value={selectedMovieId}
              onChange={(e) => selectMovie(Number(e.target.value))}
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            >
              {movies.map((m) => (
                <option key={m.id} value={m.id}>{m.title} ({m.parental_guide.status})</option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Violence", val: violence, set: setViolence },
              { label: "Scary Scenes", val: scary, set: setScary },
              { label: "Language", val: language, set: setLanguage },
              { label: "Romance & Adult", val: romance, set: setRomance },
              { label: "Drugs & Alcohol", val: drugs, set: setDrugs },
            ].map((field) => (
              <div key={field.label}>
                <label className="mb-1 block text-xs text-[var(--km-text-muted)]">{field.label}</label>
                <select
                  value={field.val}
                  onChange={(e) => field.set(e.target.value as typeof violence)}
                  className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
                >
                  <option value="None">None</option>
                  <option value="Mild">Mild</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Strong">Strong</option>
                </select>
              </div>
            ))}
            <div>
              <label htmlFor="g-minage" className="mb-1 block text-xs text-[var(--km-text-muted)]">Suggested Min Age</label>
              <input
                id="g-minage"
                type="number"
                min={1}
                max={21}
                value={minAge}
                onChange={(e) => setMinAge(e.target.value)}
                className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
              />
            </div>
          </div>

          <textarea
            rows={2}
            value={guideNote}
            onChange={(e) => setGuideNote(e.target.value)}
            placeholder="Original parental suitability note (never copy third-party guides)..."
            className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
          />

          <div className="flex items-center gap-3">
            <select
              value={guideStatus}
              onChange={(e) => setGuideStatus(e.target.value as "draft" | "approved")}
              className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
            >
              <option value="draft">DRAFT (needs review)</option>
              <option value="approved">Approved (unlocks Kids Safe section)</option>
            </select>
            <Button type="submit" size="sm">Save Parental Guide</Button>
          </div>
        </form>
      )}

      {tab === "lists" && (
        <div className="space-y-3">
          {lists.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--km-text)]">{l.title}</span>
                  <Badge tone={l.status === "published" ? "emerald" : "gold"}>{l.status.toUpperCase()}</Badge>
                </div>
                <div className="text-xs text-[var(--km-text-subtle)]">{l.items.length} movies · v{l.version}</div>
              </div>
              <Button
                size="sm"
                variant={l.status === "published" ? "secondary" : "primary"}
                onClick={() => toggleListStatus(l.id, l.status === "published" ? "draft" : "published")}
              >
                {l.status === "published" ? "Revert to Draft" : "Publish List"}
              </Button>
            </div>
          ))}
        </div>
      )}

      {tab === "reviews" && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--km-text)]">{r.title}</span>
                  <Badge tone={r.moderation_status === "approved" ? "emerald" : "crimson"}>
                    {r.moderation_status}
                  </Badge>
                  {r.report_count > 0 && <Badge tone="crimson">{r.report_count} reports</Badge>}
                </div>
                <p className="text-xs text-[var(--km-text-muted)]">{r.body}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => moderateReview(r.id, "approved")}>Approve</Button>
                <Button size="sm" variant="danger" onClick={() => moderateReview(r.id, "hidden")}>Hide</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "promos" && (
        <div className="space-y-5">
          <div className="space-y-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
            <h3 className="text-base font-bold text-[var(--km-text)]">Create Sponsored Promotion (Sponsor Artwork Required)</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={promoTitle} onChange={(e) => setPromoTitle(e.target.value)} placeholder="Promotion title" className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]" />
              <input value={promoUrl} onChange={(e) => setPromoUrl(e.target.value)} placeholder="https://partner-link.example" className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]" />
              <input value={promoImageUrl} onChange={(e) => setPromoImageUrl(e.target.value)} placeholder="Sponsor-supplied artwork URL (never TMDB)" className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]" />
              <input value={sponsorName} onChange={(e) => setSponsorName(e.target.value)} placeholder="Sponsor name / company" className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]" />
              <input value={sponsorContact} onChange={(e) => setSponsorContact(e.target.value)} placeholder="Sponsor contact email/phone" className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]" />
            </div>

            <label className="flex items-start gap-2 text-xs text-[var(--km-text-muted)] cursor-pointer">
              <input type="checkbox" checked={warrantyChecked} onChange={(e) => setWarrantyChecked(e.target.checked)} className="mt-0.5" />
              <span>Sponsor Warranty: I own or have the licence to this material and authorise KurMovie to display it (required before publishing).</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[var(--km-text-muted)] cursor-pointer">
              <input type="checkbox" checked={isAffiliate} onChange={(e) => setIsAffiliate(e.target.checked)} />
              <span>Contains affiliate link (shows affiliate disclosure)</span>
            </label>

            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => submitPromo(false)}>Save as Draft</Button>
              <Button size="sm" onClick={() => submitPromo(true)}>Publish Promotion</Button>
            </div>
          </div>

          {promos.map((p) => (
            <div key={p.id} className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4 text-xs">
              <div className="flex items-center justify-between">
                <strong>{p.title}</strong>
                <Badge tone={p.status === "published" ? "emerald" : "gold"}>{p.status}</Badge>
              </div>
              <div className="mt-1 text-[var(--km-text-subtle)]">
                Sponsor: {p.sponsor_name} · Impressions: {p.impressions} · Clicks: {p.clicks}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "copyright" && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-6 text-xs text-[var(--km-text-muted)]">
              No open copyright takedown requests. Reports submitted via <code>/copyright</code> appear here and auto-hide linked images.
            </div>
          ) : (
            reports.map((rep) => (
              <div key={rep.id} className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-[var(--km-secondary)]" aria-hidden="true" />
                    <strong>{rep.work_concerned}</strong>
                    <Badge tone={rep.status === "resolved" ? "emerald" : "crimson"}>{rep.status}</Badge>
                  </div>
                  <div>Reporter: {rep.reporter_name} ({rep.reporter_email})</div>
                  <div className="text-[var(--km-text-subtle)]">Page: {rep.page_url}</div>
                  <p className="text-[var(--km-text-muted)]">{rep.statement_of_ownership}</p>
                </div>
                {rep.movie_id && rep.status !== "resolved" && (
                  <Button size="sm" variant="danger" onClick={() => hideReportedImage(rep.movie_id, rep.id)}>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Hide image
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "tmdb" && (
        <div className="space-y-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--km-text-muted)]">
            <div>
              TMDB API Status:{" "}
              <Badge tone={initial.tmdb_configured ? "emerald" : "gold"}>
                {initial.tmdb_configured
                  ? "Connected (Apple iTunes fallback armed)"
                  : "Using Apple iTunes fallback (add TMDB keys for full sync)"}
              </Badge>
            </div>
            <Button size="sm" variant="secondary" onClick={handleTmdbSyncAll}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Sync All Posters (TMDB + Fallback)
            </Button>
          </div>
          <form onSubmit={handleTmdbSearch} className="flex gap-2">
            <input
              value={tmdbQuery}
              onChange={(e) => setTmdbQuery(e.target.value)}
              placeholder="Search TMDB movie title..."
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
            <Button type="submit" size="sm">
              <Search className="h-3.5 w-3.5" aria-hidden="true" /> Search TMDB
            </Button>
          </form>

          <div className="space-y-2">
            {tmdbResults.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-3 text-xs">
                <div>
                  <strong>{r.title}</strong> ({r.release_date?.slice(0, 4) || "TBA"}) · TMDB #{r.id}
                </div>
                <Button size="sm" onClick={() => handleTmdbImport(r.id)}>Import to Catalog</Button>
              </div>
            ))}
          </div>

          <form onSubmit={handleManualPosterSave} className="space-y-3 border-t border-[var(--km-border)] pt-4">
            <h3 className="text-sm font-bold text-[var(--km-text)]">
              Verified Manual Poster Fallback (Owned / Sponsor Artwork)
            </h3>
            <p className="text-xs text-[var(--km-text-muted)]">
              Attach an owned or sponsor-licensed poster URL for the selected film if TMDB/iTunes lacks artwork (auto-sync never overwrites owned or sponsor artwork).
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={selectedMovieId}
                onChange={(e) => selectMovie(Number(e.target.value))}
                className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
              >
                {movies.map((m) => (
                  <option key={m.id} value={m.id}>{m.title} ({m.release_year})</option>
                ))}
              </select>
              <select
                value={manualPosterSource}
                onChange={(e) => setManualPosterSource(e.target.value as "owned" | "sponsor")}
                className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
              >
                <option value="owned">owned (Licensed / Admin Owned)</option>
                <option value="sponsor">sponsor (Supplied by Rights Holder)</option>
              </select>
            </div>
            <input
              type="url"
              required
              value={manualPosterUrl}
              onChange={(e) => setManualPosterUrl(e.target.value)}
              placeholder="https://... verified poster URL"
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                value={manualPosterCredit}
                onChange={(e) => setManualPosterCredit(e.target.value)}
                placeholder="Credit text"
                className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
              />
              <input
                required
                value={manualPosterLicence}
                onChange={(e) => setManualPosterLicence(e.target.value)}
                placeholder="Written licence / warranty note"
                className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-xs text-[var(--km-text)]"
              />
            </div>
            <Button type="submit" size="sm" variant="secondary">Save Verified Poster Fallback</Button>
          </form>

          <RedditGoreSyncCard onStatus={setStatusMsg} />
        </div>
      )}

      {tab === "mcp" && (
        <div className="space-y-3 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5 text-xs">
          <div className="text-[var(--km-text-muted)]">
            Endpoint: <code>/mcp</code> (Streamable HTTP · Bearer token via <code>KURMOVIE_MCP_TOKEN</code> · Writes default to DRAFT)
          </div>
          {(initial.mcp_audit_logs || []).length === 0 ? (
            <p className="text-[var(--km-text-subtle)]">No MCP tool calls logged yet.</p>
          ) : (
            <div className="space-y-2">
              {(initial.mcp_audit_logs || []).map((log) => (
                <div key={log.id} className="rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-3">
                  <div className="flex items-center justify-between">
                    <strong>{log.tool_name}</strong>
                    <Badge tone={log.result_status === "ok" ? "emerald" : "crimson"}>{log.result_status}</Badge>
                  </div>
                  <div className="mt-1 text-[var(--km-text-subtle)]">
                    {log.created_at} · Client: {log.client_label} · {log.result_note}
                  </div>
                  <div className="mt-1 truncate text-[var(--km-text-muted)]">{log.args_summary}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
