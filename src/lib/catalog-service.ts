import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type {
  CopyrightReportRecord,
  EditorialListRecord,
  LanguageTabConfig,
  McpAuditLogEntry,
  MemberListType,
  MemberReviewRecord,
  MovieImageRecord,
  MovieRecord,
  ParentalGuide,
  SponsoredPromotion,
  TasteProfile,
} from "@/types/kurmovie";
import { computeAudiencePulse, type PulseVoteInput } from "@/lib/pulse";
import {
  LAUNCH_LANGUAGE_TABS,
  SEED_EDITORIAL_LISTS,
  SEED_MOVIES,
  SEED_PROMOTIONS,
} from "@/data/seed/catalog";

interface StoredPulseEntry extends PulseVoteInput {
  movie_id: number;
  device_id: string;
  comment: string;
  moderation_status: "pending" | "approved" | "hidden";
  created_at: string;
}

interface RuntimeCatalogState {
  movies: MovieRecord[];
  lists: EditorialListRecord[];
  language_tabs: LanguageTabConfig[];
  promotions: SponsoredPromotion[];
  pulses: StoredPulseEntry[];
  member_reviews: MemberReviewRecord[];
  copyright_reports: CopyrightReportRecord[];
  member_lists: Record<string, Record<MemberListType, number[]>>;
  taste_profiles: Record<string, TasteProfile>;
  terms_acceptances: Array<{
    anonymous_id: string;
    document_version: string;
    context: string;
    ip_hash: string;
    accepted_at: string;
  }>;
  mcp_audit_logs: McpAuditLogEntry[];
  licensed_ratings: boolean;
}

const RUNTIME_FILE = path.join(process.cwd(), ".next", "kurmovie-runtime-cache.json");

function createInitialState(): RuntimeCatalogState {
  return {
    movies: structuredClone(SEED_MOVIES),
    lists: structuredClone(SEED_EDITORIAL_LISTS),
    language_tabs: structuredClone(LAUNCH_LANGUAGE_TABS),
    promotions: structuredClone(SEED_PROMOTIONS),
    pulses: [],
    member_reviews: [
      {
        id: 1,
        movie_id: 1,
        author_name: "Ananya R.",
        stars: 5,
        title: "Every frame works like clockwork",
        body: "Even years later, the hallway fight and layered finale remain gripping from start to finish.",
        contains_spoilers: false,
        moderation_status: "approved",
        report_count: 0,
        created_at: "2026-12-10T10:00:00.000Z",
      },
      {
        id: 2,
        movie_id: 2,
        author_name: "Karthik M.",
        stars: 5,
        title: "Built for big-screen cheering",
        body: "The interval sequence and friendship arc hit with unforgettable energy.",
        contains_spoilers: false,
        moderation_status: "approved",
        report_count: 0,
        created_at: "2026-12-10T12:30:00.000Z",
      },
    ],
    copyright_reports: [],
    member_lists: {},
    taste_profiles: {},
    terms_acceptances: [],
    mcp_audit_logs: [],
    licensed_ratings: false,
  };
}

let memoryState: RuntimeCatalogState | null = null;

function readState(): RuntimeCatalogState {
  if (memoryState) return memoryState;
  try {
    if (fs.existsSync(RUNTIME_FILE)) {
      memoryState = JSON.parse(fs.readFileSync(RUNTIME_FILE, "utf8")) as RuntimeCatalogState;
      return memoryState;
    }
  } catch {
    // Fall back cleanly to fresh seed state
  }
  memoryState = createInitialState();
  return memoryState;
}

function saveState(state: RuntimeCatalogState): void {
  memoryState = state;
  try {
    fs.mkdirSync(path.dirname(RUNTIME_FILE), { recursive: true });
    fs.writeFileSync(RUNTIME_FILE, JSON.stringify(state), "utf8");
  } catch {
    // Ignore read-only serverless filesystem errors in production (Supabase handles persistence there)
  }
}

export function hashIpAddress(rawIp: string): string {
  const salt = process.env.IP_HASH_SALT || "kurmovie-dev-salt-change-in-env";
  return crypto.createHash("sha256").update(`${salt}:${rawIp}`).digest("hex").slice(0, 32);
}

function enrichMovie(movie: MovieRecord, state: RuntimeCatalogState): MovieRecord {
  const extraPulses = state.pulses.filter((p) => p.movie_id === movie.id);
  const reviews = state.member_reviews.filter(
    (r) => r.movie_id === movie.id && r.moderation_status === "approved"
  );

  let pulseSummary = movie.audience_pulse;
  if (extraPulses.length > 0) {
    const baseCount = movie.audience_pulse.total_votes;
    const baseVotes: PulseVoteInput[] = [];
    if (baseCount > 0) {
      for (const [scoreStr, count] of Object.entries(movie.audience_pulse.histogram)) {
        for (let i = 0; i < count; i += 1) {
          baseVotes.push({
            score: Number(scoreStr),
            tags: movie.audience_pulse.top_tags.slice(0, 2),
            would_rewatch: true,
            viewer_type: "General viewer",
          });
        }
      }
    }
    pulseSummary = computeAudiencePulse([...baseVotes, ...extraPulses]);
  }

  const memberAvg =
    reviews.length > 0
      ? Number((reviews.reduce((acc, r) => acc + r.stars, 0) / reviews.length).toFixed(1))
      : null;

  return {
    ...movie,
    audience_pulse: pulseSummary,
    member_rating_avg: memberAvg,
    member_rating_count: reviews.length,
  };
}

export function setMovieManualPosterByAdmin(
  movieId: number,
  input: Pick<MovieImageRecord, "image_url" | "image_source" | "credit_text" | "licence_note" | "added_by">
): MovieRecord | null {
  const state = readState();
  const movie = state.movies.find((m) => m.id === movieId);
  if (!movie) return null;
  movie.poster_image = {
    id: Date.now(),
    movie_id: movieId,
    role: "poster",
    image_url: input.image_url,
    image_source: input.image_source,
    credit_text: input.credit_text,
    licence_note: input.licence_note,
    added_by: input.added_by,
    added_at: new Date().toISOString(),
    is_hidden: false,
  };
  saveState(state);
  return enrichMovie(movie, state);
}

export function applyHydratedPosters(
  updates: Map<number, MovieImageRecord>,
  forceRefreshAutoSources = false
): void {
  const state = readState();
  let changed = false;
  for (const movie of state.movies) {
    if (movie.poster_image?.is_hidden) continue;
    const isAutoSource =
      movie.poster_image?.image_source === "tmdb" ||
      movie.poster_image?.image_source === "itunes";
    if (movie.poster_image && !(forceRefreshAutoSources && isAutoSource)) continue;
    const img = updates.get(movie.id);
    if (img) {
      movie.poster_image = img;
      changed = true;
    }
  }
  if (changed) saveState(state);
}

export function getMovies(includeUnpublished = false): MovieRecord[] {
  const state = readState();
  return state.movies
    .filter((m) => includeUnpublished || m.is_published)
    .map((m) => enrichMovie(m, state));
}

export function getMovieBySlug(slug: string): MovieRecord | null {
  const state = readState();
  const found = state.movies.find((m) => m.slug === slug && m.is_published);
  return found ? enrichMovie(found, state) : null;
}

export function getMovieById(id: number): MovieRecord | null {
  const state = readState();
  const found = state.movies.find((m) => m.id === id);
  return found ? enrichMovie(found, state) : null;
}

export function getLanguageTabs(): LanguageTabConfig[] {
  return readState()
    .language_tabs.filter((t) => t.is_active)
    .sort((a, b) => a.display_order - b.display_order);
}

export function getEditorialLists(includeDrafts = true): EditorialListRecord[] {
  const state = readState();
  return includeDrafts ? state.lists : state.lists.filter((l) => l.status === "published");
}

export function getEditorialListBySlug(slug: string): EditorialListRecord | null {
  return readState().lists.find((l) => l.slug === slug) || null;
}

export function getMovieReviews(movieId?: number, includeHidden = false): MemberReviewRecord[] {
  const state = readState();
  return state.member_reviews
    .filter((r) => (movieId ? r.movie_id === movieId : true))
    .filter((r) => includeHidden || r.moderation_status === "approved")
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function submitAudiencePulse(input: {
  movie_id: number;
  device_id: string;
  score: number;
  tags: string[];
  would_rewatch: boolean | null;
  viewer_type: string;
  comment: string;
}): MovieRecord | null {
  const state = readState();
  const idx = state.pulses.findIndex(
    (p) => p.movie_id === input.movie_id && p.device_id === input.device_id
  );
  const entry: StoredPulseEntry = {
    ...input,
    moderation_status: input.comment.trim() ? "pending" : "approved",
    created_at: new Date().toISOString(),
  };
  if (idx >= 0) {
    state.pulses[idx] = entry;
  } else {
    state.pulses.push(entry);
  }
  saveState(state);
  return getMovieById(input.movie_id);
}

export function submitMemberReview(input: {
  movie_id: number;
  author_name: string;
  stars: number;
  title: string;
  body: string;
  contains_spoilers: boolean;
}): MemberReviewRecord {
  const state = readState();
  const record: MemberReviewRecord = {
    id: (state.member_reviews.at(-1)?.id || 0) + 1,
    movie_id: input.movie_id,
    author_name: input.author_name || "Member",
    stars: input.stars,
    title: input.title,
    body: input.body,
    contains_spoilers: input.contains_spoilers,
    moderation_status: "approved",
    report_count: 0,
    created_at: new Date().toISOString(),
  };
  state.member_reviews.unshift(record);
  saveState(state);
  return record;
}

export function moderateMemberReview(reviewId: number, status: "approved" | "hidden" | "report"): MemberReviewRecord | null {
  const state = readState();
  const target = state.member_reviews.find((r) => r.id === reviewId);
  if (!target) return null;
  if (status === "report") {
    target.report_count += 1;
  } else {
    target.moderation_status = status;
  }
  saveState(state);
  return target;
}

export function getMemberLists(deviceId: string): Record<MemberListType, number[]> {
  const state = readState();
  return (
    state.member_lists[deviceId] || {
      watchlist: [],
      watched: [],
      favourites: [],
    }
  );
}

export function toggleMemberList(
  deviceId: string,
  movieId: number,
  listType: MemberListType
): Record<MemberListType, number[]> {
  const state = readState();
  if (!state.member_lists[deviceId]) {
    state.member_lists[deviceId] = { watchlist: [], watched: [], favourites: [] };
  }
  const current = state.member_lists[deviceId][listType];
  if (current.includes(movieId)) {
    state.member_lists[deviceId][listType] = current.filter((id) => id !== movieId);
  } else {
    state.member_lists[deviceId][listType] = [...current, movieId];
  }
  saveState(state);
  return state.member_lists[deviceId];
}

export function getTasteProfile(deviceId: string): TasteProfile | null {
  return readState().taste_profiles[deviceId] || null;
}

export function saveTasteProfile(deviceId: string, profile: TasteProfile): TasteProfile {
  const state = readState();
  state.taste_profiles[deviceId] = profile;
  saveState(state);
  return profile;
}

export function updateMovieKurScore(input: {
  movie_id: number;
  kur_score: number | null;
  is_rajas_pick: boolean;
  is_featured_hero: boolean;
  kur_review_verdict: string | null;
  kur_review_body: string | null;
  kur_review_status: "draft" | "published";
  age_group?: MovieRecord["age_group"];
}): MovieRecord | null {
  const state = readState();
  const movie = state.movies.find((m) => m.id === input.movie_id);
  if (!movie) return null;

  movie.kur_score = input.kur_score;
  movie.is_rajas_pick = input.is_rajas_pick;
  movie.is_featured_hero = input.is_featured_hero;
  movie.kur_review_verdict = input.kur_review_verdict;
  movie.kur_review_body = input.kur_review_body;
  movie.kur_review_status = input.kur_review_status;
  if (input.age_group) movie.age_group = input.age_group;
  saveState(state);
  return enrichMovie(movie, state);
}

export function updateParentalGuide(movieId: number, guide: Omit<ParentalGuide, "movie_id">): MovieRecord | null {
  const state = readState();
  const movie = state.movies.find((m) => m.id === movieId);
  if (!movie) return null;
  movie.parental_guide = { movie_id: movieId, ...guide };
  saveState(state);
  return enrichMovie(movie, state);
}

export function upsertEditorialListStatus(
  listId: number,
  status: "draft" | "published"
): EditorialListRecord | null {
  const state = readState();
  const list = state.lists.find((l) => l.id === listId);
  if (!list) return null;
  list.status = status;
  list.updated_at = new Date().toISOString().slice(0, 10);
  list.version += 1;
  saveState(state);
  return list;
}

export function getPromotions(includeDrafts = false): SponsoredPromotion[] {
  const state = readState();
  return includeDrafts ? state.promotions : state.promotions.filter((p) => p.status === "published");
}

export function createPromotion(input: Omit<SponsoredPromotion, "id" | "impressions" | "clicks" | "sponsor_warranty_accepted_by" | "sponsor_warranty_accepted_at" | "status"> & { publish: boolean }): SponsoredPromotion {
  if (input.publish && !input.sponsor_warranty_accepted) {
    throw new Error("Sponsor copyright warranty must be checked before publishing.");
  }
  const state = readState();
  const promo: SponsoredPromotion = {
    id: (state.promotions.at(-1)?.id || 0) + 1,
    title: input.title,
    subtitle: input.subtitle,
    movie_id: input.movie_id,
    collection_slug: input.collection_slug,
    target_url: input.target_url,
    placement: input.placement,
    is_affiliate: input.is_affiliate,
    start_date: input.start_date,
    end_date: input.end_date,
    sponsor_image_url: input.sponsor_image_url,
    sponsor_name: input.sponsor_name,
    sponsor_contact: input.sponsor_contact,
    sponsor_warranty_accepted: input.sponsor_warranty_accepted,
    sponsor_warranty_accepted_by: input.sponsor_warranty_accepted ? input.sponsor_name : null,
    sponsor_warranty_accepted_at: input.sponsor_warranty_accepted ? new Date().toISOString() : null,
    impressions: 0,
    clicks: 0,
    status: input.publish && input.sponsor_warranty_accepted ? "published" : "draft",
  };
  state.promotions.unshift(promo);
  saveState(state);
  return promo;
}

export function recordPromotionEvent(id: number, type: "impression" | "click"): void {
  const state = readState();
  const promo = state.promotions.find((p) => p.id === id);
  if (!promo) return;
  if (type === "impression") promo.impressions += 1;
  if (type === "click") promo.clicks += 1;
  saveState(state);
}

export function fileCopyrightReport(input: {
  reporter_name: string;
  reporter_email: string;
  work_concerned: string;
  page_url: string;
  movie_id?: number | null;
  image_id?: number | null;
  statement_of_ownership: string;
}): CopyrightReportRecord {
  const state = readState();
  let autoHid = false;

  if (input.movie_id) {
    const movie = state.movies.find((m) => m.id === input.movie_id);
    if (movie && movie.poster_image) {
      movie.poster_image.is_hidden = true;
      movie.poster_image.hidden_reason = "Auto-hidden pending copyright report review";
      autoHid = true;
    }
  }

  const report: CopyrightReportRecord = {
    id: (state.copyright_reports.at(-1)?.id || 0) + 1,
    reporter_name: input.reporter_name,
    reporter_email: input.reporter_email,
    work_concerned: input.work_concerned,
    page_url: input.page_url,
    movie_id: input.movie_id ?? null,
    image_id: input.image_id ?? null,
    statement_of_ownership: input.statement_of_ownership,
    status: autoHid ? "auto_hidden" : "open",
    created_at: new Date().toISOString(),
  };
  state.copyright_reports.unshift(report);
  saveState(state);
  return report;
}

export function getCopyrightReports(): CopyrightReportRecord[] {
  return readState().copyright_reports;
}

export function hideMovieImageByAdmin(movieId: number, reportId?: number): boolean {
  const state = readState();
  const movie = state.movies.find((m) => m.id === movieId);
  if (movie?.poster_image) {
    movie.poster_image.is_hidden = true;
    movie.poster_image.hidden_reason = "Hidden by Admin";
  }
  if (movie?.backdrop_image) {
    movie.backdrop_image.is_hidden = true;
  }
  if (reportId) {
    const rep = state.copyright_reports.find((r) => r.id === reportId);
    if (rep) rep.status = "resolved";
  }
  saveState(state);
  return true;
}

export function addImportedTmdbMovie(movie: MovieRecord): MovieRecord {
  const state = readState();
  const existing = state.movies.find((m) => m.tmdb_id === movie.tmdb_id);
  if (existing) {
    Object.assign(existing, movie, { id: existing.id });
    saveState(state);
    return enrichMovie(existing, state);
  }
  const nextId = (state.movies.reduce((max, m) => Math.max(max, m.id), 0) || 0) + 1;
  const created = { ...movie, id: nextId };
  state.movies.unshift(created);
  saveState(state);
  return enrichMovie(created, state);
}

export function recordTermsAcceptance(input: {
  anonymous_id: string;
  document_version: string;
  context: string;
  ip_hash: string;
}): void {
  const state = readState();
  state.terms_acceptances.push({
    ...input,
    accepted_at: new Date().toISOString(),
  });
  saveState(state);
}

export function getAggregatedAdminStats() {
  const state = readState();
  return {
    total_movies: state.movies.length,
    rajas_picks: state.movies.filter((m) => m.is_rajas_pick).length,
    published_lists: state.lists.filter((l) => l.status === "published").length,
    draft_lists: state.lists.filter((l) => l.status === "draft").length,
    total_pulses: state.pulses.length,
    total_reviews: state.member_reviews.length,
    open_copyright_reports: state.copyright_reports.filter((r) => r.status === "open" || r.status === "auto_hidden").length,
    taste_profiles_count: Object.keys(state.taste_profiles).length,
    terms_acceptances_count: state.terms_acceptances.length,
    scripts_metadata_count: 0,
    mcp_audit_calls_count: (state.mcp_audit_logs || []).length,
    licensed_ratings: state.licensed_ratings,
  };
}

export function updateMovieTagsByAdmin(input: {
  movie_id: number;
  age_group?: MovieRecord["age_group"];
  genres?: string[];
  original_language?: string;
  region?: string;
  is_rajas_pick?: boolean;
  is_classic?: boolean;
  is_hidden_gem?: boolean;
  is_oscar_winner?: boolean;
}): MovieRecord | null {
  const state = readState();
  const movie = state.movies.find((m) => m.id === input.movie_id);
  if (!movie) return null;
  if (input.age_group) movie.age_group = input.age_group;
  if (input.genres) movie.genres = input.genres;
  if (input.original_language) movie.original_language = input.original_language;
  if (input.region) movie.region = input.region;
  if (typeof input.is_rajas_pick === "boolean") movie.is_rajas_pick = input.is_rajas_pick;
  if (typeof input.is_classic === "boolean") movie.is_classic = input.is_classic;
  if (typeof input.is_hidden_gem === "boolean") movie.is_hidden_gem = input.is_hidden_gem;
  if (typeof input.is_oscar_winner === "boolean") movie.is_oscar_winner = input.is_oscar_winner;
  saveState(state);
  return enrichMovie(movie, state);
}

export function listPendingCommentsForAdmin() {
  const state = readState();
  const pendingReviews = state.member_reviews.filter(
    (r) => r.moderation_status === "pending" || r.report_count > 0
  );
  const pendingPulses = state.pulses.filter(
    (p) => p.moderation_status === "pending" && p.comment.trim().length > 0
  );
  return { pendingReviews, pendingPulses };
}

export function replyToMemberReview(input: {
  review_id: number;
  reply_text: string;
  publish: boolean;
}): MemberReviewRecord | null {
  const state = readState();
  const rev = state.member_reviews.find((r) => r.id === input.review_id);
  if (!rev) return null;
  rev.admin_reply = input.reply_text;
  rev.admin_reply_status = input.publish ? "published" : "draft";
  saveState(state);
  return rev;
}

export function createEditorialListDraft(input: {
  slug: string;
  title: string;
  description?: string;
  category?: string;
  language_code?: string;
  age_group?: MovieRecord["age_group"];
  list_year?: number;
}): EditorialListRecord {
  const state = readState();
  const existing = state.lists.find((l) => l.slug === input.slug);
  if (existing) return existing;
  const nextId = (state.lists.reduce((max, l) => Math.max(max, l.id), 0) || 0) + 1;
  const created: EditorialListRecord = {
    id: nextId,
    slug: input.slug,
    title: input.title,
    description: input.description || "",
    category: input.category || "collection",
    language_code: input.language_code ?? null,
    age_group: input.age_group ?? null,
    list_year: input.list_year ?? null,
    status: "draft",
    version: 1,
    updated_at: new Date().toISOString().slice(0, 10),
    items: [],
  };
  state.lists.unshift(created);
  saveState(state);
  return created;
}

export function addMovieToEditorialList(input: {
  list_slug: string;
  movie_id: number;
  rank?: number;
  reason?: string;
}): EditorialListRecord | null {
  const state = readState();
  const list = state.lists.find((l) => l.slug === input.list_slug);
  if (!list) return null;
  const existingIdx = list.items.findIndex((it) => it.movie_id === input.movie_id);
  if (existingIdx >= 0) {
    if (typeof input.reason === "string") list.items[existingIdx].reason = input.reason;
  } else {
    const rank = input.rank ?? list.items.length + 1;
    list.items.push({ rank, movie_id: input.movie_id, reason: input.reason || "" });
    list.items.sort((a, b) => a.rank - b.rank).forEach((item, idx) => {
      item.rank = idx + 1;
    });
  }
  list.updated_at = new Date().toISOString().slice(0, 10);
  saveState(state);
  return list;
}

export function reorderEditorialListItems(
  listSlug: string,
  orderedMovieIds: number[]
): EditorialListRecord | null {
  const state = readState();
  const list = state.lists.find((l) => l.slug === listSlug);
  if (!list) return null;
  const byMovie = new Map(list.items.map((it) => [it.movie_id, it]));
  const reordered: EditorialListRecord["items"] = [];
  for (const movieId of orderedMovieIds) {
    const found = byMovie.get(movieId);
    if (found) {
      reordered.push({ ...found, rank: reordered.length + 1 });
      byMovie.delete(movieId);
    }
  }
  for (const remaining of byMovie.values()) {
    reordered.push({ ...remaining, rank: reordered.length + 1 });
  }
  list.items = reordered;
  list.updated_at = new Date().toISOString().slice(0, 10);
  saveState(state);
  return list;
}

export function setEditorialListItemReason(
  listSlug: string,
  movieId: number,
  reason: string
): EditorialListRecord | null {
  const state = readState();
  const list = state.lists.find((l) => l.slug === listSlug);
  if (!list) return null;
  const item = list.items.find((it) => it.movie_id === movieId);
  if (!item) return null;
  item.reason = reason;
  list.updated_at = new Date().toISOString().slice(0, 10);
  saveState(state);
  return list;
}

export function recordMcpAuditLog(entry: Omit<McpAuditLogEntry, "id" | "created_at">): McpAuditLogEntry {
  const state = readState();
  if (!state.mcp_audit_logs) state.mcp_audit_logs = [];
  const logEntry: McpAuditLogEntry = {
    id: (state.mcp_audit_logs.at(-1)?.id || 0) + 1,
    ...entry,
    created_at: new Date().toISOString(),
  };
  state.mcp_audit_logs.unshift(logEntry);
  if (state.mcp_audit_logs.length > 500) {
    state.mcp_audit_logs = state.mcp_audit_logs.slice(0, 500);
  }
  saveState(state);
  return logEntry;
}

export function getMcpAuditLogs(limit = 30): McpAuditLogEntry[] {
  return (readState().mcp_audit_logs || []).slice(0, limit);
}

export interface RedditGoreSyncResult {
  live_feed_status: "fetched" | "blocked_or_unavailable" | "skipped";
  live_http_status: number | null;
  live_posts_checked: number;
  pasted_text_checked: boolean;
  matched_movies: Array<{
    movie_id: number;
    title: string;
    release_year: number;
    previous_mentions: number;
    new_mentions_found: number;
    total_mentions: number;
    audience_choice_promoted: boolean;
    gore_level: number | null;
  }>;
  updated_count: number;
  promoted_audience_choice_count: number;
  top_audience_choice_titles: Array<{
    title: string;
    gore_level: number | null;
    reddit_mentions: number;
  }>;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function analyzeRedditGoreMentions(options: {
  rawText?: string;
  tryLiveFeed?: boolean;
}): Promise<RedditGoreSyncResult> {
  const state = readState();
  const corpusChunks: string[] = [];

  let liveFeedStatus: RedditGoreSyncResult["live_feed_status"] = "skipped";
  let liveHttpStatus: number | null = null;
  let livePostsChecked = 0;

  if (options.tryLiveFeed !== false) {
    const feeds = [
      "https://www.reddit.com/r/Goremovies/hot.json?limit=50&raw_json=1",
      "https://www.reddit.com/search.json?q=banned+movie&sort=relevance&limit=40&raw_json=1",
      "https://www.reddit.com/search.json?q=most+disturbing+unsettling+movie&sort=relevance&limit=40&raw_json=1",
      "https://www.reddit.com/search.json?q=most+beautiful+breathtaking+cinema&sort=relevance&limit=40&raw_json=1",
      "https://www.reddit.com/search.json?q=best+mind+bending+thriller+movies&sort=relevance&limit=40&raw_json=1",
      "https://www.reddit.com/search.json?q=underrated+movies+hidden+gems&sort=relevance&limit=40&raw_json=1",
      "https://www.reddit.com/search.json?q=best+anime+movies&sort=relevance&limit=40&raw_json=1",
      "https://www.reddit.com/search.json?q=best+indian+movies+underrated+international+awards&sort=relevance&limit=40&raw_json=1",
      "https://www.reddit.com/search.json?q=best+korean+movies+award+winner+box+office&sort=relevance&limit=40&raw_json=1",
      "https://www.reddit.com/search.json?q=best+japanese+movies+live+action+anime+adults&sort=relevance&limit=40&raw_json=1",
    ];
    for (const feedUrl of feeds) {
      try {
        const res = await fetch(feedUrl, {
          headers: {
            "User-Agent": "kurmovie-catalog-sync/1.0 (+https://kurmovie.com)",
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(4500),
        });
        liveHttpStatus = liveHttpStatus ?? res.status;
        if (res.ok) {
          const json = (await res.json()) as {
            data?: { children?: Array<{ data?: { title?: string; selftext?: string } }> };
          };
          const posts = json.data?.children || [];
          livePostsChecked += posts.length;
          for (const child of posts) {
            const t = child.data?.title || "";
            const b = child.data?.selftext || "";
            if (t || b) corpusChunks.push(`${t}\n${b}`);
          }
          liveFeedStatus = "fetched";
        } else if (liveFeedStatus !== "fetched") {
          liveFeedStatus = "blocked_or_unavailable";
          liveHttpStatus = res.status;
        }
      } catch {
        if (liveFeedStatus !== "fetched") {
          liveFeedStatus = "blocked_or_unavailable";
        }
      }
    }
  }

  const pastedText = (options.rawText || "").trim();
  if (pastedText) {
    corpusChunks.push(pastedText);
  }

  const combinedText = corpusChunks.join("\n");
  const matched: RedditGoreSyncResult["matched_movies"] = [];
  let updatedCount = 0;
  let promotedCount = 0;

  if (combinedText.length > 0) {
    for (const movie of state.movies) {
      const candidates = Array.from(
        new Set([movie.title, movie.original_title || ""].filter((s) => s && s.trim().length >= 3))
      );
      let hits = 0;
      for (const name of candidates) {
        const clean = name.trim();
        // Require year/parentheses context for short titles (<4 chars like "M", "Us", "Saw") to prevent false matches
        const pattern =
          clean.length < 4
            ? new RegExp(`\\b${escapeRegex(clean)}\\b(?=.*\\b${movie.release_year}\\b|\\s*\\(${movie.release_year}\\))`, "g")
            : new RegExp(`\\b${escapeRegex(clean)}\\b`, "gi");
        const found = combinedText.match(pattern);
        if (found) hits += found.length;
      }

      if (hits > 0) {
        const prev = movie.reddit_mentions || 0;
        const wasChoice = Boolean(movie.audience_choice);
        movie.reddit_mentions = prev + hits;
        const shouldPromote = !wasChoice && (movie.reddit_mentions >= 12 || hits >= 3);
        if (shouldPromote) {
          movie.audience_choice = true;
          promotedCount++;
        }
        if (movie.audience_choice) {
          movie.tags = Array.from(
            new Set([...(movie.tags || []), "People's Choice", "Audience Choice", "Reddit Consensus"])
          ).slice(0, 22);
        }
        updatedCount++;
        matched.push({
          movie_id: movie.id,
          title: movie.title,
          release_year: movie.release_year,
          previous_mentions: prev,
          new_mentions_found: hits,
          total_mentions: movie.reddit_mentions,
          audience_choice_promoted: shouldPromote,
          gore_level: movie.gore_level ?? null,
        });
      }
    }
  }

  if (updatedCount > 0) {
    saveState(state);
  }

  matched.sort((a, b) => b.new_mentions_found - a.new_mentions_found || b.total_mentions - a.total_mentions);

  const topChoice = state.movies
    .filter((m) => m.audience_choice || (m.reddit_mentions ?? 0) > 0)
    .sort((a, b) => (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0))
    .slice(0, 15)
    .map((m) => ({
      title: m.title,
      gore_level: m.gore_level ?? null,
      reddit_mentions: m.reddit_mentions ?? 0,
    }));

  return {
    live_feed_status: liveFeedStatus,
    live_http_status: liveHttpStatus,
    live_posts_checked: livePostsChecked,
    pasted_text_checked: Boolean(pastedText),
    matched_movies: matched,
    updated_count: updatedCount,
    promoted_audience_choice_count: promotedCount,
    top_audience_choice_titles: topChoice,
  };
}
