export type AgeGroup = "1-3" | "4-6" | "7-12" | "13-17" | "18+" | "whole-family";

export type UserRole = "visitor" | "member" | "writer" | "director" | "crew" | "admin";

export type ImageSource = "tmdb" | "itunes" | "sponsor" | "owned";

export type GuideSeverity = "None" | "Mild" | "Moderate" | "Strong";

export type MemberListType = "watchlist" | "watched" | "favourites";

export interface MovieImageRecord {
  id: number;
  movie_id: number;
  role: "poster" | "backdrop" | "promo";
  image_url: string;
  image_source: ImageSource;
  credit_text: string;
  licence_note: string;
  added_by: string;
  added_at: string;
  source_link?: string | null;
  is_hidden: boolean;
  hidden_reason?: string | null;
}

export interface WatchProvider {
  provider_name: string;
  provider_type: "stream" | "rent" | "buy";
  region: string;
  link?: string;
  is_affiliate?: boolean;
}

export interface CastMember {
  id?: number;
  name: string;
  character: string;
  order?: number;
}

export interface CrewMember {
  id?: number;
  name: string;
  job: string;
  department?: string;
}

export interface ParentalGuide {
  movie_id: number;
  violence: GuideSeverity;
  scary_scenes: GuideSeverity;
  language: GuideSeverity;
  romance_adult: GuideSeverity;
  drugs_alcohol: GuideSeverity;
  suggested_min_age: number | null;
  original_note: string | null;
  status: "unreviewed" | "draft" | "approved";
}

export interface AudiencePulseSummary {
  total_votes: number;
  smoothed_average: number | null;
  is_visible: boolean; // hidden until total_votes >= 5
  histogram: Record<number, number>; // 1..10
  rewatch_yes_pct: number | null;
  top_tags: string[];
  by_viewer_type: Array<{ viewer_type: string; average: number; count: number }>;
}

export interface MemberReviewRecord {
  id: number;
  movie_id: number;
  author_name: string;
  stars: number; // 1..5
  title: string;
  body: string;
  contains_spoilers: boolean;
  moderation_status: "pending" | "approved" | "hidden";
  report_count: number;
  admin_reply?: string | null;
  admin_reply_status?: "draft" | "published";
  created_at: string;
}

export interface McpAuditLogEntry {
  id: number;
  tool_name: string;
  client_label: string;
  args_summary: string;
  result_status: "ok" | "blocked" | "error";
  result_note: string;
  created_at: string;
}

export interface MovieRecord {
  id: number;
  tmdb_id: number | null;
  slug: string;
  title: string;
  original_title?: string | null;
  tagline?: string | null;
  synopsis: string;
  release_date: string;
  release_year: number;
  runtime_minutes: number | null;
  original_language: string;
  region: string;
  genres: string[];
  age_group: AgeGroup;
  age_suitability_note: string;
  is_adult: boolean;
  is_published: boolean;
  is_featured_hero: boolean;
  is_rajas_pick: boolean;
  is_oscar_winner: boolean;
  is_hidden_gem: boolean;
  is_classic: boolean;
  is_ott_new_this_week?: boolean;
  is_upcoming?: boolean;
  kur_score: number | null;
  kur_review_verdict: string | null;
  kur_review_body: string | null;
  kur_review_story: string | null;
  kur_review_performances: string | null;
  kur_review_direction_music: string | null;
  kur_review_who_should_watch: string | null;
  kur_review_status: "draft" | "published";
  tmdb_rating: number | null;
  tmdb_vote_count: number;
  popularity_score: number;
  trailer_youtube_key: string | null;
  watch_providers: WatchProvider[];
  cast_members: CastMember[];
  crew_members: CrewMember[];
  imdb_id: string | null;
  rottentomatoes_slug: string | null;
  ott_released_at: string | null;
  title_type?: string;
  awards?: string[];
  tags?: string[];
  content_flags?: string[];
  highlights?: string[];
  franchise?: string | null;
  gore_level?: number | null;
  not_for_faint_heart?: boolean;
  audience_choice?: boolean;
  reddit_mentions?: number;
  banned_countries_count?: number;
  banned_countries?: string[];
  gore_reason?: string | null;
  ban_reason?: string | null;
  is_unsettling?: boolean;
  unsettlement_level?: number | null;
  unsettlement_reason?: string | null;
  is_breathtaking?: boolean;
  visual_beauty_score?: number | null;
  visual_beauty_reason?: string | null;
  is_thriller_essential?: boolean;
  thriller_score?: number | null;
  thriller_reason?: string | null;
  thriller_subgenre?: string | null;
  is_mind_bending?: boolean;
  mind_bending_score?: number | null;
  mind_bending_reason?: string | null;
  is_religious_gore?: boolean;
  is_underrated_gem?: boolean;
  underrated_score?: number | null;
  underrated_reason?: string | null;
  is_animation_essential?: boolean;
  is_anime?: boolean;
  animation_score?: number | null;
  animation_reason?: string | null;
  animation_medium?: string | null;
  is_indian_essential?: boolean;
  indian_excellence_score?: number | null;
  indian_reason?: string | null;
  indian_industry?: string | null;
  is_national_award?: boolean;
  is_oscar_entry?: boolean;
  festival_awards?: string[];
  is_korean_essential?: boolean;
  korean_excellence_score?: number | null;
  korean_reason?: string | null;
  korean_category?: string | null;
  korean_admissions?: string | null;
  is_box_office_hit?: boolean;
  is_japanese_essential?: boolean;
  japanese_excellence_score?: number | null;
  japanese_reason?: string | null;
  japanese_category?: string | null;
  japanese_format?: string | null;
  japanese_box_office?: string | null;
  is_adult_cinema?: boolean;
  is_manga_adaptation?: boolean;
  poster_image: MovieImageRecord | null;
  backdrop_image: MovieImageRecord | null;
  parental_guide: ParentalGuide;
  audience_pulse: AudiencePulseSummary;
  member_rating_avg: number | null;
  member_rating_count: number;
}

export interface EditorialListRecord {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  language_code?: string | null;
  age_group?: AgeGroup | null;
  list_year?: number | null;
  status: "draft" | "published";
  version: number;
  updated_at: string;
  items: Array<{
    rank: number;
    movie_id: number;
    reason: string;
  }>;
}

export interface LanguageTabConfig {
  code: string;
  label: string;
  tmdb_lang: string | null;
  display_order: number;
  min_vote_count: number;
  is_active: boolean;
}

export interface SponsoredPromotion {
  id: number;
  title: string;
  subtitle?: string;
  movie_id: number | null;
  collection_slug: string | null;
  target_url: string;
  placement: string;
  is_affiliate: boolean;
  start_date: string;
  end_date: string;
  sponsor_image_url: string;
  sponsor_name: string;
  sponsor_contact: string;
  sponsor_warranty_accepted: boolean;
  sponsor_warranty_accepted_by: string | null;
  sponsor_warranty_accepted_at: string | null;
  impressions: number;
  clicks: number;
  status: "draft" | "published";
}

export interface CopyrightReportRecord {
  id: number;
  reporter_name: string;
  reporter_email: string;
  work_concerned: string;
  page_url: string;
  movie_id: number | null;
  image_id: number | null;
  statement_of_ownership: string;
  status: "open" | "auto_hidden" | "resolved" | "rejected";
  created_at: string;
}

export interface TasteProfile {
  completed: boolean;
  skipped?: boolean;
  tags: string[];
  languages: string[];
  favorite_movie_ids: number[];
}
