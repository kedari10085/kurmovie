import type {
  EditorialListRecord,
  LanguageTabConfig,
  MovieRecord,
  SponsoredPromotion,
} from "@/types/kurmovie";
import { computeAudiencePulse } from "@/lib/pulse";
import curatedSeed from "./curated-100.json";
import existingEnrichments from "./existing-enrichments.json";
import goreSeed from "./gore-catalog.json";
import goreEnrichments from "./gore-enrichments.json";
import bannedHorrorSeed from "./banned-horror-catalog.json";
import bannedEnrichments from "./banned-enrichments.json";
import disturbingSeed from "./disturbing-catalog.json";
import disturbingEnrichments from "./disturbing-enrichments.json";
import visualSeed from "./visual-beauty-catalog.json";
import visualEnrichments from "./visual-beauty-enrichments.json";
import thrillerSeed from "./thriller-catalog.json";
import thrillerEnrichments from "./thriller-enrichments.json";
import underratedSeed from "./underrated-catalog.json";
import underratedEnrichments from "./underrated-enrichments.json";
import animationSeed from "./animation-catalog.json";
import animationEnrichments from "./animation-enrichments.json";
import indianSeed from "./indian-catalog.json";
import indianEnrichments from "./indian-enrichments.json";
import koreanSeed from "./korean-catalog.json";
import koreanEnrichments from "./korean-enrichments.json";
import japaneseSeed from "./japanese-catalog.json";
import japaneseEnrichments from "./japanese-enrichments.json";

export const LAUNCH_LANGUAGE_TABS: LanguageTabConfig[] = [
  { code: "en", label: "English", tmdb_lang: "en", display_order: 1, min_vote_count: 3000, is_active: true },
  { code: "hi", label: "Hindi", tmdb_lang: "hi", display_order: 2, min_vote_count: 300, is_active: true },
  { code: "te", label: "Telugu", tmdb_lang: "te", display_order: 3, min_vote_count: 300, is_active: true },
  { code: "ta", label: "Tamil", tmdb_lang: "ta", display_order: 4, min_vote_count: 300, is_active: true },
  { code: "ml", label: "Malayalam", tmdb_lang: "ml", display_order: 5, min_vote_count: 300, is_active: true },
  { code: "kn", label: "Kannada", tmdb_lang: "kn", display_order: 6, min_vote_count: 300, is_active: true },
  { code: "zh", label: "Chinese", tmdb_lang: "zh", display_order: 7, min_vote_count: 100, is_active: true },
  { code: "world", label: "World & Oscar", tmdb_lang: null, display_order: 8, min_vote_count: 500, is_active: true },
];

export const ALL_GENRES = [
  "Action",
  "Adventure",
  "Animation",
  "Anime",
  "Biography",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Musical",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Sports",
  "Thriller",
  "War",
  "Western",
  "Devotional/Mythology",
] as const;

export const AGE_GROUP_LABELS: Record<string, { label: string; summary: string }> = {
  "1-3": { label: "Ages 1–3", summary: "Gentle, slow-paced, music and colours" },
  "4-6": { label: "Ages 4–6", summary: "Simple stories, animals, friendship" },
  "7-12": { label: "Ages 7–12", summary: "Adventure, animation, school and family stories" },
  "13-17": { label: "Teens 13–17", summary: "Coming of age, sports, sci-fi, mystery" },
  "18+": { label: "Adults 18+", summary: "Drama, thriller, crime, romance, biopics, war, horror" },
  "whole-family": { label: "Whole Family", summary: "Films everyone can watch together" },
};

type SeedMovieInput = Omit<
  MovieRecord,
  | "poster_image"
  | "backdrop_image"
  | "audience_pulse"
  | "member_rating_avg"
  | "member_rating_count"
  | "parental_guide"
> & {
  parental_guide?: Partial<MovieRecord["parental_guide"]>;
  pulse_votes?: number[];
};

interface EnrichmentEntry {
  oscarWinner?: boolean;
  awards?: string[];
  franchise?: string | null;
  contentMeta?: { flags?: string[] } | null;
  extraDirectors?: string[];
  extraCast?: string[];
  imdbId?: string | null;
}

const ENRICH_BY_TMDB = existingEnrichments as Record<string, EnrichmentEntry>;

function makeSeedMovie(input: SeedMovieInput): MovieRecord {
  const pulseVotes = (input.pulse_votes || []).map((score, idx) => ({
    score,
    tags: idx % 2 === 0 ? ["Story", "Music"] : ["Acting", "Rewatchable"],
    would_rewatch: score >= 7,
    viewer_type: idx % 3 === 0 ? "Family viewers" : idx % 3 === 1 ? "Drama fans" : "General viewer",
  }));

  const enrich = input.tmdb_id ? ENRICH_BY_TMDB[String(input.tmdb_id)] : undefined;
  const awards = input.awards || enrich?.awards || [];
  const isOscarWinner = input.is_oscar_winner || Boolean(enrich?.oscarWinner);
  const franchise = input.franchise ?? enrich?.franchise ?? null;
  const pg = input.parental_guide;
  const decade = `${Math.floor(input.release_year / 10) * 10}s`;

  const contentFlags = new Set<string>(input.content_flags || enrich?.contentMeta?.flags || []);
  if (input.age_group === "18+") contentFlags.add("18+");
  if (pg?.violence === "Strong") contentFlags.add("Gore / Graphic Violence");
  if (pg?.scary_scenes === "Strong" || input.genres.includes("Horror")) contentFlags.add("Horror / Scary Scenes");
  if (pg?.romance_adult === "Strong") contentFlags.add("Sexual Content / Adult Romance");
  else if (input.genres.includes("Romance")) contentFlags.add("Romantic Themes");
  if (["1-3", "4-6", "7-12", "whole-family"].includes(input.age_group)) contentFlags.add("Family Safe");

  const titleType =
    input.title_type ||
    (input.genres.includes("Horror")
      ? "Horror · Thriller"
      : input.genres.includes("Animation")
      ? "Animated Cinema"
      : input.genres.includes("Action")
      ? "Action Epic"
      : input.genres.includes("Romance")
      ? "Romantic Drama"
      : input.genres.slice(0, 2).join(" · ") || "Feature Film");

  const castMembers =
    input.cast_members.length > 0
      ? input.cast_members
      : (enrich?.extraCast || []).map((name, i) => ({
          id: input.id * 100 + i,
          name,
          character: "Lead Cast",
          order: i,
        }));

  const crewMembers =
    input.crew_members.length > 0
      ? input.crew_members
      : (enrich?.extraDirectors || []).map((name, i) => ({
          id: input.id * 10 + i,
          name,
          job: "Director",
          department: "Directing",
        }));

  const tagSet = new Set<string>([
    String(input.release_year),
    decade,
    ...input.genres,
    input.region,
    titleType,
    ...contentFlags,
    ...(isOscarWinner ? ["Oscar Winner", "Oscar"] : []),
    ...(awards.length > 0 ? ["International Award"] : []),
    ...(franchise ? [franchise] : []),
    ...crewMembers.slice(0, 2).map((c) => c.name),
    ...castMembers.slice(0, 2).map((c) => c.name),
    ...(input.tags || []),
  ]);

  const highlights = input.highlights || [
    input.kur_review_verdict || `${input.region} ${input.genres.slice(0, 2).join(" / ")} showcase`,
    input.age_suitability_note || "Curated with KurMovie age suitability context",
  ];

  return {
    ...input,
    imdb_id: input.imdb_id || enrich?.imdbId || null,
    cast_members: castMembers,
    crew_members: crewMembers,
    is_oscar_winner: isOscarWinner,
    title_type: titleType,
    awards,
    tags: [...tagSet].slice(0, 18),
    content_flags: [...contentFlags],
    highlights,
    franchise,
    poster_image: null,
    backdrop_image: null,
    parental_guide: {
      movie_id: input.id,
      violence: input.parental_guide?.violence || "None",
      scary_scenes: input.parental_guide?.scary_scenes || "None",
      language: input.parental_guide?.language || "None",
      romance_adult: input.parental_guide?.romance_adult || "None",
      drugs_alcohol: input.parental_guide?.drugs_alcohol || "None",
      suggested_min_age: input.parental_guide?.suggested_min_age ?? null,
      original_note: input.parental_guide?.original_note ?? null,
      status: input.parental_guide?.status || "unreviewed",
    },
    audience_pulse: computeAudiencePulse(pulseVotes),
    member_rating_avg: null,
    member_rating_count: 0,
  };
}

const CORE_SEED_MOVIES: MovieRecord[] = [
  makeSeedMovie({
    id: 1,
    tmdb_id: 27205,
    slug: "inception-2010",
    title: "Inception",
    tagline: "Your mind is the scene of the crime.",
    synopsis: "A skilled thief who enters dreams to extract secrets is offered a chance to erase his past by planting an idea deep inside a target's subconscious.",
    release_date: "2010-07-16",
    release_year: 2010,
    runtime_minutes: 148,
    original_language: "en",
    region: "Hollywood",
    genres: ["Sci-Fi", "Action", "Thriller", "Mystery"],
    age_group: "13-17",
    age_suitability_note: "Intense action sequences and layered themes suited for teens and adults.",
    is_adult: false,
    is_published: true,
    is_featured_hero: true,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: true,
    kur_score: 9.2,
    kur_review_verdict: "Sample KurScore preview: Precision-engineered blockbuster cinema that rewards every rewatch.",
    kur_review_body: "Replace this sample editorial text in Admin -> Reviews with Raja's original review.",
    kur_review_story: "Layered dream-heist narrative anchored by emotional stakes.",
    kur_review_performances: "Committed ensemble led with restraint and urgency.",
    kur_review_direction_music: "Tactile practical effects paired with propulsive brass orchestration.",
    kur_review_who_should_watch: "Teens 13+ and adults who enjoy puzzle-box sci-fi thrillers.",
    kur_review_status: "published",
    tmdb_rating: 8.4,
    tmdb_vote_count: 36500,
    popularity_score: 98.4,
    trailer_youtube_key: "YoHD9XEInc0",
    watch_providers: [{ provider_name: "Prime Video", provider_type: "rent", region: "IN" }],
    cast_members: [
      { name: "Leonardo DiCaprio", character: "Dom Cobb" },
      { name: "Joseph Gordon-Levitt", character: "Arthur" },
      { name: "Elliot Page", character: "Ariadne" },
    ],
    crew_members: [{ name: "Christopher Nolan", job: "Director" }],
    imdb_id: "tt1375666",
    rottentomatoes_slug: "inception",
    ott_released_at: null,
    pulse_votes: [9, 10, 9, 8, 9, 10, 9, 8, 9, 10, 9],
    parental_guide: {
      violence: "Moderate",
      scary_scenes: "Mild",
      language: "Mild",
      romance_adult: "None",
      drugs_alcohol: "None",
      suggested_min_age: 13,
      original_note: "Stylized gunplay and intense dream collapse sequences without graphic gore.",
      status: "approved",
    },
  }),
  makeSeedMovie({
    id: 2,
    tmdb_id: 579974,
    slug: "rrr-2022",
    title: "RRR",
    tagline: "Rise. Roar. Revolt.",
    synopsis: "A fictional tale of two Indian revolutionaries forged in brotherhood before colliding over duty, loyalty, and freedom in 1920s Delhi.",
    release_date: "2022-03-24",
    release_year: 2022,
    runtime_minutes: 187,
    original_language: "te",
    region: "Telugu",
    genres: ["Action", "Drama", "History", "Musical"],
    age_group: "13-17",
    age_suitability_note: "Epic scale action and historical drama suited for teens and families comfortable with intense combat.",
    is_adult: false,
    is_published: true,
    is_featured_hero: true,
    is_rajas_pick: true,
    is_oscar_winner: true,
    is_hidden_gem: false,
    is_classic: false,
    is_ott_new_this_week: false,
    kur_score: 9.4,
    kur_review_verdict: "Sample KurScore preview: Unapologetically maximalist theatrical spectacle driven by heart.",
    kur_review_body: "Replace this sample editorial text in Admin -> Reviews with Raja's original review.",
    kur_review_story: "Two mythic archetypes collide and bond before destiny forces a reckoning.",
    kur_review_performances: "Electric screen chemistry and physical commitment from both leads.",
    kur_review_direction_music: "Choreographed set pieces elevated by Oscar-winning rhythmic energy.",
    kur_review_who_should_watch: "Fans of sweeping action musicals and big-screen Telugu cinema.",
    kur_review_status: "published",
    tmdb_rating: 7.8,
    tmdb_vote_count: 1450,
    popularity_score: 94.1,
    trailer_youtube_key: "f_vbAtFSEc0",
    watch_providers: [
      { provider_name: "Netflix", provider_type: "stream", region: "IN" },
      { provider_name: "ZEE5", provider_type: "stream", region: "IN" },
    ],
    cast_members: [
      { name: "N.T. Rama Rao Jr.", character: "Komaram Bheem" },
      { name: "Ram Charan", character: "Alluri Sitarama Raju" },
    ],
    crew_members: [{ name: "S. S. Rajamouli", job: "Director" }],
    imdb_id: "tt8178634",
    rottentomatoes_slug: "rrr",
    ott_released_at: null,
    pulse_votes: [10, 9, 10, 9, 9, 8, 10, 9, 10, 9],
    parental_guide: {
      violence: "Strong",
      scary_scenes: "Mild",
      language: "None",
      romance_adult: "None",
      drugs_alcohol: "None",
      suggested_min_age: 13,
      original_note: "Intense stylized battle action and whipping scenes; mild for adults, intense for young children.",
      status: "approved",
    },
  }),
  makeSeedMovie({
    id: 3,
    tmdb_id: 20453,
    slug: "3-idiots-2009",
    title: "3 Idiots",
    tagline: "All is well.",
    synopsis: "Two friends set out to find their lost college companion while reflecting on how his fearless curiosity transformed their lives.",
    release_date: "2009-12-23",
    release_year: 2009,
    runtime_minutes: 170,
    original_language: "hi",
    region: "Bollywood",
    genres: ["Comedy", "Drama", "Family"],
    age_group: "whole-family",
    age_suitability_note: "Warm humor and heartfelt themes about friendship and education.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: true,
    kur_score: 9.0,
    kur_review_verdict: "Sample KurScore preview: Timeless comedy-drama with genuine warmth.",
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "published",
    tmdb_rating: 8.0,
    tmdb_vote_count: 2400,
    popularity_score: 82.0,
    trailer_youtube_key: "K0eDlFX9GMc",
    watch_providers: [{ provider_name: "Prime Video", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Aamir Khan", character: "Rancho" }],
    crew_members: [{ name: "Rajkumar Hirani", job: "Director" }],
    imdb_id: "tt1187043",
    rottentomatoes_slug: "3_idiots",
    ott_released_at: null,
    pulse_votes: [9, 9, 10, 8, 9, 9],
    parental_guide: {
      violence: "None",
      scary_scenes: "Mild",
      language: "Mild",
      romance_adult: "Mild",
      drugs_alcohol: "Mild",
      suggested_min_age: 10,
      original_note: "Touches sensitively on academic stress; suitable for older kids and whole family viewing.",
      status: "approved",
    },
  }),
  makeSeedMovie({
    id: 4,
    tmdb_id: 8392,
    slug: "my-neighbor-totoro-1988",
    title: "My Neighbor Totoro",
    synopsis: "Two young sisters move to the countryside and discover gentle forest spirits waiting in the trees behind their new home.",
    release_date: "1988-04-16",
    release_year: 1988,
    runtime_minutes: 86,
    original_language: "ja",
    region: "Japanese",
    genres: ["Animation", "Anime", "Family", "Fantasy"],
    age_group: "4-6",
    age_suitability_note: "Gentle wonder, nature, and childhood curiosity with zero villain threat.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: true,
    kur_score: 9.5,
    kur_review_verdict: "Sample KurScore preview: Pure childhood magic crafted without cynicism.",
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "published",
    tmdb_rating: 8.1,
    tmdb_vote_count: 8100,
    popularity_score: 86.2,
    trailer_youtube_key: "92a7Hj0ijLs",
    watch_providers: [{ provider_name: "Netflix", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Noriko Hidaka", character: "Satsuki Kusakabe (voice)" }],
    crew_members: [{ name: "Hayao Miyazaki", job: "Director" }],
    imdb_id: "tt0096283",
    rottentomatoes_slug: "my_neighbor_totoro",
    ott_released_at: null,
    pulse_votes: [10, 9, 10, 10, 9],
    parental_guide: {
      violence: "None",
      scary_scenes: "None",
      language: "None",
      romance_adult: "None",
      drugs_alcohol: "None",
      suggested_min_age: 4,
      original_note: "Completely gentle; brief worry about a hospitalized mother is handled reassuringly.",
      status: "approved",
    },
  }),
  makeSeedMovie({
    id: 5,
    tmdb_id: 496243,
    slug: "parasite-2019",
    title: "Parasite",
    synopsis: "A struggling family infiltrates the household of a wealthy tech executive through clever deception, sparking an unpredictable collision of class.",
    release_date: "2019-05-30",
    release_year: 2019,
    runtime_minutes: 133,
    original_language: "ko",
    region: "Korean",
    genres: ["Thriller", "Drama", "Comedy"],
    age_group: "18+",
    age_suitability_note: "Mature dark satire with intense moments for adult viewers.",
    is_adult: false,
    is_published: true,
    is_featured_hero: true,
    is_rajas_pick: true,
    is_oscar_winner: true,
    is_hidden_gem: false,
    is_classic: false,
    kur_score: 9.6,
    kur_review_verdict: "Sample KurScore preview: Razor-sharp genre fusion that builds relentlessly.",
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "published",
    tmdb_rating: 8.5,
    tmdb_vote_count: 18400,
    popularity_score: 91.5,
    trailer_youtube_key: "5xH0HfJHsaY",
    watch_providers: [{ provider_name: "SonyLIV", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Song Kang-ho", character: "Kim Ki-taek" }],
    crew_members: [{ name: "Bong Joon-ho", job: "Director" }],
    imdb_id: "tt6751668",
    rottentomatoes_slug: "parasite_2019",
    ott_released_at: null,
    pulse_votes: [10, 10, 9, 9, 10, 9],
  }),
  makeSeedMovie({
    id: 6,
    tmdb_id: 575351,
    slug: "kumbalangi-nights-2019",
    title: "Kumbalangi Nights",
    synopsis: "Four estranged brothers living in a dilapidated backwater home gradually rediscover empathy, love, and responsibility.",
    release_date: "2019-02-07",
    release_year: 2019,
    runtime_minutes: 135,
    original_language: "ml",
    region: "Malayalam",
    genres: ["Drama", "Romance", "Comedy"],
    age_group: "13-17",
    age_suitability_note: "Gentle character drama with mature tension in the final act.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: true,
    is_classic: false,
    kur_score: 9.1,
    kur_review_verdict: "Sample KurScore preview: Quietly luminous Malayalam character portrait.",
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "published",
    tmdb_rating: 8.1,
    tmdb_vote_count: 350,
    popularity_score: 71.2,
    trailer_youtube_key: "3P4bfBSafF0",
    watch_providers: [{ provider_name: "Prime Video", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Fahadh Faasil", character: "Shammi" }],
    crew_members: [{ name: "Madhu C. Narayanan", job: "Director" }],
    imdb_id: "tt8413338",
    rottentomatoes_slug: "kumbalangi_nights",
    ott_released_at: null,
    pulse_votes: [9, 9, 10, 8, 9],
  }),
  makeSeedMovie({
    id: 7,
    tmdb_id: 587030,
    slug: "kaithi-2019",
    title: "Kaithi",
    synopsis: "A newly released prisoner drives poisoned police officers through a night-long siege in hopes of meeting his young daughter at dawn.",
    release_date: "2019-10-25",
    release_year: 2019,
    runtime_minutes: 145,
    original_language: "ta",
    region: "Tamil",
    genres: ["Action", "Thriller", "Crime"],
    age_group: "18+",
    age_suitability_note: "Relentless night-time action thriller with strong intensity.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: false,
    kur_score: 8.8,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.7,
    tmdb_vote_count: 380,
    popularity_score: 76.4,
    trailer_youtube_key: "g79Cifenbc4",
    watch_providers: [{ provider_name: "JioHotstar", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Karthi", character: "Dilli" }],
    crew_members: [{ name: "Lokesh Kanagaraj", job: "Director" }],
    imdb_id: "tt9900782",
    rottentomatoes_slug: "kaithi",
    ott_released_at: null,
    pulse_votes: [9, 8, 9, 9],
  }),
  makeSeedMovie({
    id: 8,
    tmdb_id: 858485,
    slug: "kantara-2022",
    title: "Kantara",
    synopsis: "A fiercely rooted conflict erupts between coastal villagers, ancestral folklore, and forest authorities in rural Karnataka.",
    release_date: "2022-09-30",
    release_year: 2022,
    runtime_minutes: 148,
    original_language: "kn",
    region: "Kannada",
    genres: ["Drama", "Action", "Devotional/Mythology", "Mystery"],
    age_group: "13-17",
    age_suitability_note: "Folklore intensity and visceral climax best for teens and adults.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: false,
    kur_score: 9.0,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.6,
    tmdb_vote_count: 340,
    popularity_score: 78.9,
    trailer_youtube_key: "8mrVmf239GU",
    watch_providers: [{ provider_name: "Prime Video", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Rishab Shetty", character: "Shiva" }],
    crew_members: [{ name: "Rishab Shetty", job: "Director" }],
    imdb_id: "tt15327088",
    rottentomatoes_slug: "kantara",
    ott_released_at: null,
    pulse_votes: [9, 10, 9, 8, 9],
  }),
  makeSeedMovie({
    id: 9,
    tmdb_id: 346648,
    slug: "paddington-2-2017",
    title: "Paddington 2",
    synopsis: "Framed for stealing a pop-up book meant for his aunt's birthday, a polite bear wins over an entire prison with kindness and marmalade.",
    release_date: "2017-11-10",
    release_year: 2017,
    runtime_minutes: 104,
    original_language: "en",
    region: "Hollywood",
    genres: ["Family", "Comedy", "Adventure"],
    age_group: "whole-family",
    age_suitability_note: "Warm, gentle, and delightful across every generation.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: false,
    kur_score: 9.3,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.6,
    tmdb_vote_count: 3300,
    popularity_score: 79.0,
    trailer_youtube_key: "52x5HJ9H8DM",
    watch_providers: [{ provider_name: "Prime Video", provider_type: "rent", region: "IN" }],
    cast_members: [{ name: "Ben Whishaw", character: "Paddington (voice)" }],
    crew_members: [{ name: "Paul King", job: "Director" }],
    imdb_id: "tt4468740",
    rottentomatoes_slug: "paddington_2",
    ott_released_at: null,
    parental_guide: {
      violence: "None",
      scary_scenes: "None",
      language: "None",
      romance_adult: "None",
      drugs_alcohol: "None",
      suggested_min_age: 4,
      original_note: "Playful comedic chases with zero harsh content; ideal for whole family.",
      status: "approved",
    },
    pulse_votes: [9, 10, 9, 9, 10],
  }),
  makeSeedMovie({
    id: 10,
    tmdb_id: 263109,
    slug: "wallace-gromit-short-collection-sample",
    title: "Shaun the Sheep Movie",
    synopsis: "Playful visual comedy filled with gentle barnyard music, colourful clay animation, and wordless curiosity designed for toddlers.",
    release_date: "2015-02-06",
    release_year: 2015,
    runtime_minutes: 85,
    original_language: "en",
    region: "Hollywood",
    genres: ["Animation", "Family", "Musical"],
    age_group: "1-3",
    age_suitability_note: "Gentle pace, colourful visuals, and wordless slapstick friendly for toddlers.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: false,
    kur_score: 8.4,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.2,
    tmdb_vote_count: 3100,
    popularity_score: 64.0,
    trailer_youtube_key: null,
    watch_providers: [{ provider_name: "Netflix", provider_type: "stream", region: "IN" }],
    cast_members: [],
    crew_members: [],
    imdb_id: "tt2872750",
    rottentomatoes_slug: "shaun_the_sheep_movie",
    ott_released_at: null,
    parental_guide: {
      violence: "None",
      scary_scenes: "None",
      language: "None",
      romance_adult: "None",
      drugs_alcohol: "None",
      suggested_min_age: 2,
      original_note: "Gentle non-verbal physical comedy with bright, calming rhythm.",
      status: "approved",
    },
  }),
  makeSeedMovie({
    id: 11,
    tmdb_id: 324857,
    slug: "spider-man-into-the-spider-verse-2018",
    title: "Spider-Man: Into the Spider-Verse",
    synopsis: "Brooklyn teenager Miles Morales discovers parallel dimensions and learns what it truly takes to wear the mask.",
    release_date: "2018-12-14",
    release_year: 2018,
    runtime_minutes: 117,
    original_language: "en",
    region: "Hollywood",
    genres: ["Animation", "Action", "Adventure", "Sci-Fi"],
    age_group: "7-12",
    age_suitability_note: "Vibrant coming-of-age superhero adventure great for older kids and teens.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: true,
    is_hidden_gem: false,
    is_classic: false,
    kur_score: 9.4,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 8.4,
    tmdb_vote_count: 15600,
    popularity_score: 90.2,
    trailer_youtube_key: "g4Hbd2jLxvQ",
    watch_providers: [{ provider_name: "Netflix", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Shameik Moore", character: "Miles Morales (voice)" }],
    crew_members: [{ name: "Bob Persichetti", job: "Director" }],
    imdb_id: "tt4633694",
    rottentomatoes_slug: "spider_man_into_the_spider_verse",
    ott_released_at: null,
    parental_guide: {
      violence: "Mild",
      scary_scenes: "Mild",
      language: "None",
      romance_adult: "None",
      drugs_alcohol: "None",
      suggested_min_age: 7,
      original_note: "Animated comic-book action and emotional stakes; suitable for ages 7+.",
      status: "approved",
    },
    pulse_votes: [9, 10, 9, 9, 10, 9],
  }),
  makeSeedMovie({
    id: 12,
    tmdb_id: 157336,
    slug: "interstellar-2014",
    title: "Interstellar",
    synopsis: "A team of explorers journeys through a newly discovered wormhole beyond our solar system to secure humanity's future.",
    release_date: "2014-11-05",
    release_year: 2014,
    runtime_minutes: 169,
    original_language: "en",
    region: "Hollywood",
    genres: ["Adventure", "Drama", "Sci-Fi"],
    age_group: "13-17",
    age_suitability_note: "Emotional space odyssey suited for teens and adults.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: true,
    is_hidden_gem: false,
    is_classic: true,
    kur_score: 9.3,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 8.4,
    tmdb_vote_count: 35800,
    popularity_score: 93.0,
    trailer_youtube_key: "zSWdZVtXT7E",
    watch_providers: [{ provider_name: "Prime Video", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Matthew McConaughey", character: "Cooper" }],
    crew_members: [{ name: "Christopher Nolan", job: "Director" }],
    imdb_id: "tt0816692",
    rottentomatoes_slug: "interstellar_2014",
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 13,
    tmdb_id: 894803,
    slug: "sita-ramam-2022",
    title: "Sita Ramam",
    synopsis: "A young woman journeys decades later to deliver an orphaned soldier's final love letter across borders and memories.",
    release_date: "2022-08-05",
    release_year: 2022,
    runtime_minutes: 163,
    original_language: "te",
    region: "Telugu",
    genres: ["Romance", "Drama", "War"],
    age_group: "whole-family",
    age_suitability_note: "Lyrical period romance suitable for families and teens.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: false,
    is_ott_new_this_week: true,
    kur_score: 8.9,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.9,
    tmdb_vote_count: 330,
    popularity_score: 77.5,
    trailer_youtube_key: "Ljk6tGZ1l3A",
    watch_providers: [{ provider_name: "Prime Video", provider_type: "stream", region: "IN" }],
    cast_members: [
      { name: "Dulquer Salmaan", character: "Lieutenant Ram" },
      { name: "Mrunal Thakur", character: "Sita Mahalakshmi" },
    ],
    crew_members: [{ name: "Hanu Raghavapudi", job: "Director" }],
    imdb_id: "tt20850406",
    rottentomatoes_slug: "sita_ramam",
    ott_released_at: "2026-12-08",
    parental_guide: {
      violence: "Mild",
      scary_scenes: "None",
      language: "None",
      romance_adult: "Mild",
      drugs_alcohol: "None",
      suggested_min_age: 10,
      original_note: "Clean, lyrical period romance with brief war sequences.",
      status: "approved",
    },
  }),
  makeSeedMovie({
    id: 14,
    tmdb_id: 360814,
    slug: "dangal-2016",
    title: "Dangal",
    synopsis: "A former wrestler defies village scepticism to train his daughters into world-class champions.",
    release_date: "2016-12-21",
    release_year: 2016,
    runtime_minutes: 161,
    original_language: "hi",
    region: "Bollywood",
    genres: ["Sports", "Biography", "Drama", "Family"],
    age_group: "whole-family",
    age_suitability_note: "Inspiring true-story sports drama for the whole family.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: true,
    kur_score: 8.9,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.9,
    tmdb_vote_count: 990,
    popularity_score: 74.8,
    trailer_youtube_key: "x_7YlGv9u1g",
    watch_providers: [{ provider_name: "JioHotstar", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Aamir Khan", character: "Mahavir Singh Phogat" }],
    crew_members: [{ name: "Nitesh Tiwari", job: "Director" }],
    imdb_id: "tt5074352",
    rottentomatoes_slug: "dangal",
    ott_released_at: null,
    parental_guide: {
      violence: "Mild",
      scary_scenes: "None",
      language: "None",
      romance_adult: "None",
      drugs_alcohol: "None",
      suggested_min_age: 8,
      original_note: "Competitive wrestling bouts only; uplifting family watch.",
      status: "approved",
    },
  }),
  makeSeedMovie({
    id: 15,
    tmdb_id: 743563,
    slug: "vikram-2022",
    title: "Vikram",
    synopsis: "A special investigator uncovers a masked syndicate while tracking a web of cartel operatives across Chennai.",
    release_date: "2022-06-03",
    release_year: 2022,
    runtime_minutes: 175,
    original_language: "ta",
    region: "Tamil",
    genres: ["Action", "Thriller", "Crime"],
    age_group: "18+",
    age_suitability_note: "High-octane action thriller for mature viewers.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: false,
    is_ott_new_this_week: true,
    kur_score: 8.7,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.4,
    tmdb_vote_count: 340,
    popularity_score: 75.5,
    trailer_youtube_key: "OKBMCL-frPU",
    watch_providers: [{ provider_name: "JioHotstar", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Kamal Haasan", character: "Agent Vikram" }],
    crew_members: [{ name: "Lokesh Kanagaraj", job: "Director" }],
    imdb_id: "tt9179430",
    rottentomatoes_slug: "vikram_2022",
    ott_released_at: "2026-12-09",
  }),
  makeSeedMovie({
    id: 16,
    tmdb_id: 244049,
    slug: "drishyam-2013",
    title: "Drishyam",
    synopsis: "A modest cable-TV operator uses his lifelong love of cinema to shield his family after an accidental tragedy.",
    release_date: "2013-12-19",
    release_year: 2013,
    runtime_minutes: 160,
    original_language: "ml",
    region: "Malayalam",
    genres: ["Thriller", "Mystery", "Drama", "Crime"],
    age_group: "13-17",
    age_suitability_note: "Suspenseful family thriller without graphic violence.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: true,
    kur_score: 9.1,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 8.1,
    tmdb_vote_count: 330,
    popularity_score: 70.1,
    trailer_youtube_key: null,
    watch_providers: [{ provider_name: "JioHotstar", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Mohanlal", character: "Georgekutty" }],
    crew_members: [{ name: "Jeethu Joseph", job: "Director" }],
    imdb_id: "tt3417422",
    rottentomatoes_slug: "drishyam_2013",
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 17,
    tmdb_id: 129,
    slug: "spirited-away-2001",
    title: "Spirited Away",
    synopsis: "Wandering into an abandoned spirit world, ten-year-old Chihiro must find courage and work in a bathhouse to free her parents.",
    release_date: "2001-07-20",
    release_year: 2001,
    runtime_minutes: 125,
    original_language: "ja",
    region: "Japanese",
    genres: ["Animation", "Anime", "Fantasy", "Adventure", "Family"],
    age_group: "7-12",
    age_suitability_note: "Imaginative animated classic with mildly eerie spirit designs for older kids.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: true,
    is_hidden_gem: false,
    is_classic: true,
    kur_score: 9.7,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 8.5,
    tmdb_vote_count: 16500,
    popularity_score: 88.4,
    trailer_youtube_key: "ByXuk9QqQkk",
    watch_providers: [{ provider_name: "Netflix", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Rumi Hiiragi", character: "Chihiro (voice)" }],
    crew_members: [{ name: "Hayao Miyazaki", job: "Director" }],
    imdb_id: "tt0245429",
    rottentomatoes_slug: "spirited_away",
    ott_released_at: null,
    parental_guide: {
      violence: "Mild",
      scary_scenes: "Mild",
      language: "None",
      romance_adult: "None",
      drugs_alcohol: "None",
      suggested_min_age: 8,
      original_note: "Magical spirits and transformation scene early on; empowering story for ages 8+.",
      status: "approved",
    },
  }),
  makeSeedMovie({
    id: 18,
    tmdb_id: 372058,
    slug: "your-name-2016",
    title: "Your Name.",
    synopsis: "Two teenagers living miles apart across rural mountains and Tokyo inexplicably begin swapping bodies in their dreams.",
    release_date: "2016-08-26",
    release_year: 2016,
    runtime_minutes: 106,
    original_language: "ja",
    region: "Japanese",
    genres: ["Animation", "Anime", "Romance", "Drama", "Fantasy"],
    age_group: "13-17",
    age_suitability_note: "Emotional animated romance suited for teens and adults.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: false,
    kur_score: 9.0,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 8.5,
    tmdb_vote_count: 11300,
    popularity_score: 84.1,
    trailer_youtube_key: "xU47nhruN-Q",
    watch_providers: [{ provider_name: "Crunchyroll", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Ryunosuke Kamiki", character: "Taki Tachibana (voice)" }],
    crew_members: [{ name: "Makoto Shinkai", job: "Director" }],
    imdb_id: "tt5311514",
    rottentomatoes_slug: "your_name_2017",
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 19,
    tmdb_id: 244786,
    slug: "whiplash-2014",
    title: "Whiplash",
    synopsis: "An ambitious conservatory jazz drummer pushes himself to the breaking point under an unforgiving conductor.",
    release_date: "2014-10-10",
    release_year: 2014,
    runtime_minutes: 107,
    original_language: "en",
    region: "Hollywood",
    genres: ["Drama", "Musical"],
    age_group: "18+",
    age_suitability_note: "Intense psychological pressure and strong verbal language.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: true,
    is_hidden_gem: false,
    is_classic: false,
    kur_score: 9.1,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 8.4,
    tmdb_vote_count: 15100,
    popularity_score: 85.0,
    trailer_youtube_key: "7d_jQycdQGo",
    watch_providers: [{ provider_name: "Netflix", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Miles Teller", character: "Andrew Neiman" }],
    crew_members: [{ name: "Damien Chazelle", job: "Director" }],
    imdb_id: "tt2582802",
    rottentomatoes_slug: "whiplash_2014",
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 20,
    tmdb_id: 544795,
    slug: "c-o-kancharapalem-2018",
    title: "C/o Kancharapalem",
    synopsis: "Four interconnected love stories unfold across ages and walks of life in a warm coastal neighbourhood of Visakhapatnam.",
    release_date: "2018-09-07",
    release_year: 2018,
    runtime_minutes: 152,
    original_language: "te",
    region: "Telugu",
    genres: ["Drama", "Romance"],
    age_group: "whole-family",
    age_suitability_note: "Tender, grounded slice-of-life drama.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: true,
    is_classic: false,
    kur_score: 9.2,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 8.2,
    tmdb_vote_count: 310,
    popularity_score: 68.5,
    trailer_youtube_key: null,
    watch_providers: [{ provider_name: "Netflix", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Subba Rao", character: "Raju" }],
    crew_members: [{ name: "Venkatesh Maha", job: "Director" }],
    imdb_id: "tt7391996",
    rottentomatoes_slug: "care_of_kancharapalem",
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 21,
    tmdb_id: 538858,
    slug: "tumbbad-2018",
    title: "Tumbbad",
    synopsis: "Over three generations in rain-drenched Maharashtra, greed draws a family toward a cursed subterranean shrine.",
    release_date: "2018-10-12",
    release_year: 2018,
    runtime_minutes: 104,
    original_language: "hi",
    region: "Bollywood",
    genres: ["Horror", "Fantasy", "Mystery", "Drama"],
    age_group: "18+",
    age_suitability_note: "Atmospheric folklore horror with unsettling imagery for adult audiences.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: true,
    is_classic: false,
    kur_score: 9.0,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.7,
    tmdb_vote_count: 340,
    popularity_score: 73.1,
    trailer_youtube_key: "sN75MPxgvX8",
    watch_providers: [{ provider_name: "Prime Video", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Sohum Shah", character: "Vinayak Rao" }],
    crew_members: [{ name: "Rahi Anil Barve", job: "Director" }],
    imdb_id: "tt8239946",
    rottentomatoes_slug: "tumbbad",
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 22,
    tmdb_id: 940721,
    slug: "godzilla-minus-one-2023",
    title: "Godzilla Minus One",
    synopsis: "Post-war Japan faces overwhelming devastation when a colossal creature rises from the sea just as survivors begin rebuilding.",
    release_date: "2023-11-03",
    release_year: 2023,
    runtime_minutes: 124,
    original_language: "ja",
    region: "Japanese",
    genres: ["Action", "Sci-Fi", "Drama"],
    age_group: "13-17",
    age_suitability_note: "Monster destruction and emotional war aftermath suited for teens and adults.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: true,
    is_hidden_gem: false,
    is_classic: false,
    is_ott_new_this_week: true,
    kur_score: 8.9,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.6,
    tmdb_vote_count: 4200,
    popularity_score: 87.3,
    trailer_youtube_key: "VvSrHIX5a-0",
    watch_providers: [{ provider_name: "Netflix", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Ryunosuke Kamiki", character: "Koichi Shikishima" }],
    crew_members: [{ name: "Takashi Yamazaki", job: "Director" }],
    imdb_id: "tt23289160",
    rottentomatoes_slug: "godzilla_minus_one",
    ott_released_at: "2026-12-07",
  }),
  makeSeedMovie({
    id: 23,
    tmdb_id: 678466,
    slug: "garuda-gamana-vrishabha-vahana-2021",
    title: "Garuda Gamana Vrishabha Vahana",
    synopsis: "Two orphaned friends become inseparable rulers of Mangaluru's underworld before power fractures their bond.",
    release_date: "2021-11-19",
    release_year: 2021,
    runtime_minutes: 158,
    original_language: "kn",
    region: "Kannada",
    genres: ["Crime", "Drama", "Thriller"],
    age_group: "18+",
    age_suitability_note: "Intense crime drama with mythic symbolism for adult viewers.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: true,
    is_classic: false,
    kur_score: 8.8,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.8,
    tmdb_vote_count: 310,
    popularity_score: 69.2,
    trailer_youtube_key: null,
    watch_providers: [{ provider_name: "ZEE5", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Raj B. Shetty", character: "Shiva" }],
    crew_members: [{ name: "Raj B. Shetty", job: "Director" }],
    imdb_id: "tt15428134",
    rottentomatoes_slug: "garuda_gamana_vrishabha_vahana",
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 24,
    tmdb_id: 432011,
    slug: "super-deluxe-2019",
    title: "Super Deluxe",
    synopsis: "Over one surreal day in Chennai, four unpredictable lives collide through dark comedy, irony, and tenderness.",
    release_date: "2019-03-29",
    release_year: 2019,
    runtime_minutes: 176,
    original_language: "ta",
    region: "Tamil",
    genres: ["Drama", "Comedy", "Crime", "Mystery"],
    age_group: "18+",
    age_suitability_note: "Adult anthology comedy-drama with mature themes.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: true,
    is_classic: false,
    kur_score: 8.9,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.8,
    tmdb_vote_count: 320,
    popularity_score: 69.9,
    trailer_youtube_key: null,
    watch_providers: [{ provider_name: "Netflix", provider_type: "stream", region: "IN" }],
    cast_members: [{ name: "Vijay Sethupathi", character: "Shilpa" }],
    crew_members: [{ name: "Thiagarajan Kumararaja", job: "Director" }],
    imdb_id: "tt7019942",
    rottentomatoes_slug: "super_deluxe",
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 25,
    tmdb_id: 194,
    slug: "amelie-2001",
    title: "Amélie",
    synopsis: "An imaginative young waitress in Montmartre quietly orchestrates small miracles in the lives of strangers.",
    release_date: "2001-04-25",
    release_year: 2001,
    runtime_minutes: 122,
    original_language: "fr",
    region: "French",
    genres: ["Comedy", "Romance", "Drama"],
    age_group: "13-17",
    age_suitability_note: "Whimsical French romantic comedy with brief mild adult humor.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: true,
    kur_score: 8.8,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.9,
    tmdb_vote_count: 11400,
    popularity_score: 77.1,
    trailer_youtube_key: null,
    watch_providers: [{ provider_name: "Prime Video", provider_type: "rent", region: "IN" }],
    cast_members: [{ name: "Audrey Tautou", character: "Amélie Poulain" }],
    crew_members: [{ name: "Jean-Pierre Jeunet", job: "Director" }],
    imdb_id: "tt0211915",
    rottentomatoes_slug: "amelie",
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 26,
    tmdb_id: 21334,
    slug: "children-of-heaven-1997",
    title: "Children of Heaven",
    synopsis: "After losing his sister's only pair of shoes, a young boy devises a secret plan so they can share his sneakers for school.",
    release_date: "1997-02-01",
    release_year: 1997,
    runtime_minutes: 89,
    original_language: "fa",
    region: "Iranian",
    genres: ["Drama", "Family", "Sports"],
    age_group: "whole-family",
    age_suitability_note: "Deeply moving, gentle family cinema from Iran.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: true,
    is_oscar_winner: false,
    is_hidden_gem: true,
    is_classic: true,
    kur_score: 9.2,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: 7.9,
    tmdb_vote_count: 580,
    popularity_score: 66.2,
    trailer_youtube_key: null,
    watch_providers: [],
    cast_members: [{ name: "Amir Farrokh Hashemian", character: "Ali" }],
    crew_members: [{ name: "Majid Majidi", job: "Director" }],
    imdb_id: "tt0118849",
    rottentomatoes_slug: "children_of_heaven",
    ott_released_at: null,
    parental_guide: {
      violence: "None",
      scary_scenes: "None",
      language: "None",
      romance_adult: "None",
      drugs_alcohol: "None",
      suggested_min_age: 6,
      original_note: "Heartfelt story of sibling care; completely clean for family viewing.",
      status: "approved",
    },
  }),
  makeSeedMovie({
    id: 27,
    tmdb_id: 999001,
    slug: "upcoming-odyssey-2027",
    title: "The Horizon Dispatch (Upcoming Placeholder)",
    synopsis: "Sample upcoming theatrical slate slot — refresh live upcoming releases once TMDB_API_KEY is configured in .env.local.",
    release_date: "2027-01-22",
    release_year: 2027,
    runtime_minutes: 138,
    original_language: "en",
    region: "Hollywood",
    genres: ["Adventure", "Sci-Fi"],
    age_group: "13-17",
    age_suitability_note: "Awaiting final certification.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: false,
    is_upcoming: true,
    kur_score: null,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: null,
    tmdb_vote_count: 0,
    popularity_score: 72.0,
    trailer_youtube_key: null,
    watch_providers: [{ provider_name: "Theatrical Release (India)", provider_type: "stream", region: "IN" }],
    cast_members: [],
    crew_members: [],
    imdb_id: null,
    rottentomatoes_slug: null,
    ott_released_at: null,
  }),
  makeSeedMovie({
    id: 28,
    tmdb_id: 999002,
    slug: "upcoming-telugu-horizon-2027",
    title: "Deccan Dawn (Upcoming Placeholder)",
    synopsis: "Sample Telugu upcoming slate card — live Indian upcoming releases populate automatically when TMDB_API_KEY is active.",
    release_date: "2027-02-14",
    release_year: 2027,
    runtime_minutes: 146,
    original_language: "te",
    region: "Telugu",
    genres: ["Drama", "Action"],
    age_group: "whole-family",
    age_suitability_note: "Awaiting final certification.",
    is_adult: false,
    is_published: true,
    is_featured_hero: false,
    is_rajas_pick: false,
    is_oscar_winner: false,
    is_hidden_gem: false,
    is_classic: false,
    is_upcoming: true,
    kur_score: null,
    kur_review_verdict: null,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    kur_review_status: "draft",
    tmdb_rating: null,
    tmdb_vote_count: 0,
    popularity_score: 70.0,
    trailer_youtube_key: null,
    watch_providers: [{ provider_name: "Theatrical Release (India)", provider_type: "stream", region: "IN" }],
    cast_members: [],
    crew_members: [],
    imdb_id: null,
    rottentomatoes_slug: null,
    ott_released_at: null,
  }),
];

type GoreEnrichmentEntry = {
  gore_level: number;
  not_for_faint_heart: boolean;
  audience_choice: boolean;
  reddit_mentions: number;
  banned_countries_count: number;
  banned_countries: string[];
  gore_reason: string;
  is_religious_gore: boolean;
  poster_url?: string | null;
  trailer_youtube_key: string | null;
  watch_providers: MovieRecord["watch_providers"];
  runtime_minutes: number | null;
  extra_awards: string[];
};

const GORE_ENRICH_BY_TMDB = goreEnrichments as Record<string, GoreEnrichmentEntry>;

function applyGoreEnrichment(movie: MovieRecord): MovieRecord {
  const ge = movie.tmdb_id ? GORE_ENRICH_BY_TMDB[String(movie.tmdb_id)] : undefined;
  if (!ge) return movie;

  const contentFlags = new Set<string>(movie.content_flags || []);
  contentFlags.add("18+");
  contentFlags.add("Gore / Graphic Violence");
  if (ge.not_for_faint_heart) contentFlags.add("Not for Mild Heart");
  if (ge.gore_level) contentFlags.add(`Gore Level ${ge.gore_level}/10`);
  if (ge.is_religious_gore) contentFlags.add("Religious / Cult Horror");
  if (ge.banned_countries_count > 0) {
    contentFlags.add(`Banned/Censored (${ge.banned_countries_count})`);
  }

  const tags = new Set<string>([
    ...(movie.tags || []),
    "Extreme Horror",
    "Gore",
    ...(ge.not_for_faint_heart ? ["Not for Mild Heart"] : []),
    ...(ge.audience_choice ? ["Audience Choice", "r/Goremovies"] : []),
    ...(ge.is_religious_gore ? ["Religious Gore", "Cult Horror"] : []),
    ...(ge.banned_countries_count > 0 ? ["Banned Film", ...ge.banned_countries] : []),
  ]);

  const highlights = Array.from(
    new Set([
      ...(movie.highlights || []),
      ge.gore_reason,
      ...(ge.audience_choice ? [`Audience Choice on r/Goremovies (Gore ${ge.gore_level}/10)`] : []),
    ])
  );

  const fallbackPoster =
    !movie.poster_image && ge.poster_url
      ? {
          id: movie.id * 1000 + 1,
          movie_id: movie.id,
          role: "poster" as const,
          image_url: ge.poster_url,
          image_source: "tmdb" as const,
          credit_text: "Poster image: TMDB",
          licence_note: "Displayed via TMDB API (non-endorsed w500 identification only)",
          added_by: "system:tmdb-gore-curation",
          added_at: "2026-12-12T00:00:00.000Z",
          is_hidden: false,
        }
      : movie.poster_image;

  return {
    ...movie,
    age_group: "18+",
    gore_level: ge.gore_level ?? movie.gore_level ?? null,
    not_for_faint_heart: ge.not_for_faint_heart ?? movie.not_for_faint_heart ?? false,
    audience_choice: ge.audience_choice ?? movie.audience_choice ?? false,
    reddit_mentions: ge.reddit_mentions ?? movie.reddit_mentions ?? 0,
    banned_countries_count: ge.banned_countries_count ?? movie.banned_countries_count ?? 0,
    banned_countries: ge.banned_countries ?? movie.banned_countries ?? [],
    gore_reason: ge.gore_reason ?? movie.gore_reason ?? null,
    is_religious_gore: ge.is_religious_gore ?? movie.is_religious_gore ?? false,
    poster_image: fallbackPoster,
    trailer_youtube_key: movie.trailer_youtube_key || ge.trailer_youtube_key || null,
    watch_providers: movie.watch_providers.length > 0 ? movie.watch_providers : ge.watch_providers || [],
    runtime_minutes: movie.runtime_minutes || ge.runtime_minutes || null,
    awards: Array.from(new Set([...(movie.awards || []), ...(ge.extra_awards || [])])),
    content_flags: [...contentFlags],
    tags: [...tags].slice(0, 22),
    highlights: highlights.slice(0, 4),
  };
}

type BanEnrichmentEntry = {
  banned_countries_count: number;
  banned_countries: string[];
  ban_reason: string;
  reddit_mentions: number;
  audience_choice: boolean;
  is_religious_gore?: boolean;
};

const BAN_ENRICH_BY_TMDB = bannedEnrichments as Record<string, BanEnrichmentEntry>;

function applyBanEnrichment(movie: MovieRecord): MovieRecord {
  const be = movie.tmdb_id ? BAN_ENRICH_BY_TMDB[String(movie.tmdb_id)] : undefined;
  if (!be) return movie;

  const contentFlags = new Set<string>(movie.content_flags || []);
  if (be.banned_countries_count > 0) {
    contentFlags.add(`Banned/Censored (${be.banned_countries_count})`);
  }
  if (be.audience_choice) contentFlags.add("People's Choice");
  if (be.is_religious_gore) contentFlags.add("Religious / Cult Theme");

  const tags = new Set<string>([
    ...(movie.tags || []),
    "Banned Film",
    ...be.banned_countries.map((c) => c.replace(/\s*\(.*\)/, "")),
    ...(be.audience_choice ? ["People's Choice", "Audience Choice", "Reddit Consensus"] : []),
    ...(be.is_religious_gore ? ["Religious Gore", "Religious / Cult"] : []),
  ]);

  const highlights = Array.from(
    new Set([be.ban_reason, ...(movie.highlights || [])])
  );

  return {
    ...movie,
    banned_countries_count: be.banned_countries_count,
    banned_countries: be.banned_countries,
    ban_reason: be.ban_reason,
    reddit_mentions: Math.max(movie.reddit_mentions || 0, be.reddit_mentions || 0),
    audience_choice: Boolean(movie.audience_choice || be.audience_choice),
    is_religious_gore: Boolean(movie.is_religious_gore || be.is_religious_gore),
    content_flags: [...contentFlags],
    tags: [...tags].slice(0, 22),
    highlights: highlights.slice(0, 4),
  };
}

type DisturbingEnrichmentEntry = {
  is_unsettling: boolean;
  unsettlement_level: number;
  unsettlement_reason: string;
  reddit_mentions: number;
  audience_choice: boolean;
};

const DISTURBING_ENRICH_BY_TMDB = disturbingEnrichments as Record<string, DisturbingEnrichmentEntry>;

function applyDisturbingEnrichment(movie: MovieRecord): MovieRecord {
  const de = movie.tmdb_id ? DISTURBING_ENRICH_BY_TMDB[String(movie.tmdb_id)] : undefined;
  if (!de) return movie;

  const contentFlags = new Set<string>(movie.content_flags || []);
  contentFlags.add("Unsettling / Disturbing");
  contentFlags.add(`Unsettlement ${de.unsettlement_level.toFixed(1)}/10`);
  if (de.audience_choice) contentFlags.add("People's Choice");

  const tags = new Set<string>([
    ...(movie.tags || []),
    "Unsettling",
    "Disturbing",
    "Scar on Memory",
    ...(de.audience_choice ? ["People's Choice", "Audience Choice", "Reddit Consensus"] : []),
  ]);

  const highlights = Array.from(new Set([de.unsettlement_reason, ...(movie.highlights || [])]));

  return {
    ...movie,
    is_unsettling: true,
    unsettlement_level: de.unsettlement_level,
    unsettlement_reason: de.unsettlement_reason,
    reddit_mentions: Math.max(movie.reddit_mentions || 0, de.reddit_mentions || 0),
    audience_choice: Boolean(movie.audience_choice || de.audience_choice),
    content_flags: [...contentFlags],
    tags: [...tags].slice(0, 22),
    highlights: highlights.slice(0, 4),
  };
}

type VisualEnrichmentEntry = {
  is_breathtaking: boolean;
  visual_beauty_score: number;
  visual_beauty_reason: string;
  reddit_mentions: number;
  audience_choice: boolean;
};

const VISUAL_ENRICH_BY_TMDB = visualEnrichments as Record<string, VisualEnrichmentEntry>;

function applyVisualEnrichment(movie: MovieRecord): MovieRecord {
  const ve = movie.tmdb_id ? VISUAL_ENRICH_BY_TMDB[String(movie.tmdb_id)] : undefined;
  if (!ve) return movie;

  const contentFlags = new Set<string>(movie.content_flags || []);
  contentFlags.add("Visual Masterpiece");
  contentFlags.add(`Breathtaking ${ve.visual_beauty_score.toFixed(1)}/10`);
  if (ve.audience_choice) contentFlags.add("People's Choice");

  const tags = new Set<string>([
    ...(movie.tags || []),
    "Breathtaking",
    "Visual Beauty",
    "Visually Stunning",
    "Cinematography",
    "Every Frame a Painting",
    ...(ve.audience_choice ? ["People's Choice", "Audience Choice", "Reddit Consensus"] : []),
  ]);

  const highlights = Array.from(new Set([...(movie.highlights || []), ve.visual_beauty_reason]));

  return {
    ...movie,
    is_breathtaking: true,
    visual_beauty_score: ve.visual_beauty_score,
    visual_beauty_reason: ve.visual_beauty_reason,
    reddit_mentions: Math.max(movie.reddit_mentions || 0, ve.reddit_mentions || 0),
    audience_choice: Boolean(movie.audience_choice || ve.audience_choice),
    content_flags: [...contentFlags],
    tags: [...tags].slice(0, 22),
    highlights: highlights.slice(0, 4),
  };
}

type ThrillerEnrichmentEntry = {
  is_thriller_essential: boolean;
  thriller_score: number | null;
  thriller_reason: string | null;
  thriller_subgenre: string | null;
  is_mind_bending: boolean;
  mind_bending_score: number | null;
  mind_bending_reason: string | null;
  reddit_mentions: number;
  audience_choice: boolean;
};

const THRILLER_ENRICH_BY_TMDB = thrillerEnrichments as Record<string, ThrillerEnrichmentEntry>;

function applyThrillerEnrichment(movie: MovieRecord): MovieRecord {
  const te = movie.tmdb_id ? THRILLER_ENRICH_BY_TMDB[String(movie.tmdb_id)] : undefined;
  if (!te) return movie;

  const contentFlags = new Set<string>(movie.content_flags || []);
  if (te.is_thriller_essential && typeof te.thriller_score === "number") {
    contentFlags.add("Thriller Essential");
    contentFlags.add(`Thriller ${te.thriller_score.toFixed(1)}/10`);
  }
  if (te.is_mind_bending && typeof te.mind_bending_score === "number") {
    contentFlags.add("Mind-Bending");
    contentFlags.add(`Mind-Bender ${te.mind_bending_score.toFixed(1)}/10`);
  }
  if (te.audience_choice) contentFlags.add("People's Choice");

  const tags = new Set<string>([
    ...(movie.tags || []),
    ...(te.thriller_subgenre ? [te.thriller_subgenre] : []),
    ...(te.is_thriller_essential ? ["Thriller", "Suspense", "Best Thrillers"] : []),
    ...(te.is_mind_bending ? ["Mind-Bending", "Mind Bender", "Plot Twist", "Puzzle Box"] : []),
    ...(te.audience_choice ? ["People's Choice", "Audience Choice", "Reddit Consensus"] : []),
  ]);

  const highlights = Array.from(
    new Set([...(movie.highlights || []), te.thriller_reason || "", te.mind_bending_reason || ""].filter(Boolean))
  );

  return {
    ...movie,
    is_thriller_essential: Boolean(movie.is_thriller_essential || te.is_thriller_essential),
    thriller_score: te.thriller_score ?? movie.thriller_score ?? null,
    thriller_reason: te.thriller_reason ?? movie.thriller_reason ?? null,
    thriller_subgenre: te.thriller_subgenre ?? movie.thriller_subgenre ?? null,
    is_mind_bending: Boolean(movie.is_mind_bending || te.is_mind_bending),
    mind_bending_score: te.mind_bending_score ?? movie.mind_bending_score ?? null,
    mind_bending_reason: te.mind_bending_reason ?? movie.mind_bending_reason ?? null,
    reddit_mentions: Math.max(movie.reddit_mentions || 0, te.reddit_mentions || 0),
    audience_choice: Boolean(movie.audience_choice || te.audience_choice),
    content_flags: [...contentFlags],
    tags: [...tags].slice(0, 22),
    highlights: highlights.slice(0, 4),
  };
}

type UnderratedEnrichmentEntry = {
  is_hidden_gem: boolean;
  is_underrated_gem: boolean;
  underrated_score: number | null;
  underrated_reason: string | null;
  audience_choice: boolean;
  reddit_mentions: number;
  underrated_sources?: string[];
  awards?: string[];
  tags?: string[];
  highlights?: string[];
};

const UNDERRATED_ENRICH_BY_TMDB = (underratedEnrichments as { enrichments: Record<string, UnderratedEnrichmentEntry> }).enrichments;

function applyUnderratedEnrichment(movie: MovieRecord): MovieRecord {
  const ue = movie.tmdb_id ? UNDERRATED_ENRICH_BY_TMDB[String(movie.tmdb_id)] : undefined;
  if (!ue) return movie;

  const srcCount = ue.underrated_sources?.length ?? 1;
  const calibratedScore =
    typeof movie.tmdb_rating === "number"
      ? Number(
          Math.min(
            9.7,
            Math.max(
              7.0,
              6.65 +
                (movie.tmdb_rating - 6.0) * 0.8 +
                (srcCount >= 3 ? 1.0 : srcCount === 2 ? 0.6 : 0.25) +
                ((ue.reddit_mentions || 0) >= 16 ? 0.35 : 0)
            )
          ).toFixed(1)
        )
      : ue.underrated_score ?? movie.underrated_score ?? null;

  const contentFlags = new Set<string>(movie.content_flags || []);
  contentFlags.add("Underrated Gem");
  if (typeof calibratedScore === "number") {
    contentFlags.add(`Underrated ${calibratedScore.toFixed(1)}/10`);
  }
  if (ue.audience_choice) contentFlags.add("People's Choice");

  const tags = new Set<string>([
    ...(movie.tags || []),
    "Underrated",
    "Hidden Gem",
    ...(ue.tags || []),
    ...(ue.audience_choice ? ["People's Choice", "Audience Choice"] : []),
  ]);

  const highlights = Array.from(
    new Set([...(movie.highlights || []), ...(ue.highlights || []), ue.underrated_reason || ""].filter(Boolean))
  );

  return {
    ...movie,
    is_hidden_gem: true,
    is_underrated_gem: true,
    underrated_score: calibratedScore,
    underrated_reason: ue.underrated_reason ?? movie.underrated_reason ?? null,
    reddit_mentions: Math.max(movie.reddit_mentions || 0, ue.reddit_mentions || 0),
    audience_choice: Boolean(movie.audience_choice || ue.audience_choice),
    awards: Array.from(new Set([...(movie.awards || []), ...(ue.awards || [])])),
    content_flags: [...contentFlags],
    tags: [...tags].slice(0, 24),
    highlights: highlights.slice(0, 4),
  };
}

type AnimationEnrichmentEntry = {
  is_animation_essential: boolean;
  is_anime: boolean;
  animation_score: number | null;
  animation_reason: string | null;
  animation_medium: string | null;
  is_oscar_winner?: boolean;
  is_breathtaking?: boolean;
  is_unsettling?: boolean;
  is_mind_bending?: boolean;
  is_thriller_essential?: boolean;
  is_hidden_gem?: boolean;
  audience_choice: boolean;
  reddit_mentions: number;
  awards?: string[];
  tags?: string[];
  highlights?: string[];
};

const ANIMATION_ENRICH_BY_TMDB = (animationEnrichments as { enrichments: Record<string, AnimationEnrichmentEntry> }).enrichments;

function applyAnimationEnrichment(movie: MovieRecord): MovieRecord {
  const ae = movie.tmdb_id ? ANIMATION_ENRICH_BY_TMDB[String(movie.tmdb_id)] : undefined;
  if (!ae) return movie;

  const animScore = ae.animation_score ?? movie.animation_score ?? null;
  const contentFlags = new Set<string>(movie.content_flags || []);
  contentFlags.add(ae.is_anime ? "Anime Masterpiece" : "Animation Essential");
  if (typeof animScore === "number") {
    contentFlags.add(`Animation ${animScore.toFixed(1)}/10`);
  }
  if (ae.is_oscar_winner) contentFlags.add("Oscar Winner");
  if (ae.is_breathtaking) contentFlags.add("Breathtaking Visuals");
  if (ae.is_unsettling) contentFlags.add("Unsettling / Dark Themes");
  if (ae.is_mind_bending) contentFlags.add("Mind-Bending");
  if (ae.audience_choice) contentFlags.add("People's Choice");

  const tags = new Set<string>([
    ...(movie.tags || []),
    "Animation",
    ...(ae.is_anime ? ["Anime"] : []),
    ...(ae.tags || []),
  ]);

  const highlights = Array.from(
    new Set([...(movie.highlights || []), ...(ae.highlights || []), ae.animation_reason || ""].filter(Boolean))
  );

  const visualScore =
    movie.visual_beauty_score ??
    (ae.is_breathtaking && typeof movie.tmdb_rating === "number"
      ? Number(Math.min(9.8, Math.max(8.5, 7.6 + (movie.tmdb_rating - 6.5) * 0.8 + 0.3)).toFixed(1))
      : null);
  const unsettleLevel = movie.unsettlement_level ?? (ae.is_unsettling ? 8.2 : null);
  const mindScore = movie.mind_bending_score ?? (ae.is_mind_bending ? 8.6 : null);
  const thrillerScore = movie.thriller_score ?? (ae.is_thriller_essential ? 8.4 : null);

  return {
    ...movie,
    genres: Array.from(new Set(["Animation", ...movie.genres])),
    is_oscar_winner: Boolean(movie.is_oscar_winner || ae.is_oscar_winner),
    is_hidden_gem: Boolean(movie.is_hidden_gem || ae.is_hidden_gem),
    is_breathtaking: Boolean(movie.is_breathtaking || ae.is_breathtaking),
    visual_beauty_score: visualScore,
    is_unsettling: Boolean(movie.is_unsettling || ae.is_unsettling),
    unsettlement_level: unsettleLevel,
    is_mind_bending: Boolean(movie.is_mind_bending || ae.is_mind_bending),
    mind_bending_score: mindScore,
    is_thriller_essential: Boolean(movie.is_thriller_essential || ae.is_thriller_essential),
    thriller_score: thrillerScore,
    is_animation_essential: true,
    is_anime: Boolean(movie.is_anime || ae.is_anime),
    animation_score: animScore,
    animation_reason: ae.animation_reason ?? movie.animation_reason ?? null,
    animation_medium: ae.animation_medium ?? movie.animation_medium ?? null,
    reddit_mentions: Math.max(movie.reddit_mentions || 0, ae.reddit_mentions || 0),
    audience_choice: Boolean(movie.audience_choice || ae.audience_choice),
    awards: Array.from(new Set([...(movie.awards || []), ...(ae.awards || [])])),
    content_flags: [...contentFlags],
    tags: [...tags].slice(0, 26),
    highlights: highlights.slice(0, 4),
  };
}

type IndianEnrichmentEntry = {
  is_indian_essential?: boolean;
  indian_excellence_score?: number | null;
  indian_reason?: string | null;
  indian_industry?: string | null;
  is_national_award?: boolean;
  is_oscar_entry?: boolean;
  festival_awards?: string[];
  is_oscar_winner?: boolean;
  is_underrated_gem?: boolean;
  is_breathtaking?: boolean;
  is_unsettling?: boolean;
  is_thriller_essential?: boolean;
  is_mind_bending?: boolean;
  awards?: string[];
  tags?: string[];
  highlights?: string[];
};

const INDIAN_ENRICH_BY_TMDB = indianEnrichments as Record<string, IndianEnrichmentEntry>;

function applyIndianEnrichment(movie: MovieRecord): MovieRecord {
  const ie = movie.tmdb_id ? INDIAN_ENRICH_BY_TMDB[String(movie.tmdb_id)] : undefined;
  if (!ie) return movie;

  const indScore = ie.indian_excellence_score ?? movie.indian_excellence_score ?? null;
  const contentFlags = new Set<string>(movie.content_flags || []);
  contentFlags.add("Indian Cinema 300");
  if (ie.is_national_award) contentFlags.add("National Film Award");
  if (ie.is_oscar_entry) contentFlags.add("Oscar Selection / Contender");
  if ((ie.festival_awards || []).length > 0) contentFlags.add("International Festival Winner");

  const tags = new Set<string>([
    ...(movie.tags || []),
    "Indian Cinema 300",
    ...(ie.tags || []),
  ]);

  const highlights = Array.from(
    new Set([...(movie.highlights || []), ...(ie.highlights || []), ie.indian_reason || ""].filter(Boolean))
  );

  return {
    ...movie,
    is_indian_essential: true,
    indian_excellence_score: indScore,
    indian_reason: ie.indian_reason ?? movie.indian_reason ?? null,
    indian_industry: ie.indian_industry ?? movie.indian_industry ?? null,
    is_national_award: Boolean(movie.is_national_award || ie.is_national_award),
    is_oscar_entry: Boolean(movie.is_oscar_entry || ie.is_oscar_entry),
    festival_awards: Array.from(new Set([...(movie.festival_awards || []), ...(ie.festival_awards || [])])),
    is_oscar_winner: Boolean(movie.is_oscar_winner || ie.is_oscar_winner),
    is_underrated_gem: Boolean(movie.is_underrated_gem || ie.is_underrated_gem),
    is_hidden_gem: Boolean(movie.is_hidden_gem || ie.is_underrated_gem),
    is_breathtaking: Boolean(movie.is_breathtaking || ie.is_breathtaking),
    is_unsettling: Boolean(movie.is_unsettling || ie.is_unsettling),
    is_thriller_essential: Boolean(movie.is_thriller_essential || ie.is_thriller_essential),
    is_mind_bending: Boolean(movie.is_mind_bending || ie.is_mind_bending),
    awards: Array.from(new Set([...(movie.awards || []), ...(ie.awards || [])])),
    content_flags: [...contentFlags],
    tags: [...tags].slice(0, 28),
    highlights: highlights.slice(0, 4),
  };
}

type KoreanEnrichmentEntry = {
  is_korean_essential?: boolean;
  korean_excellence_score?: number | null;
  korean_reason?: string | null;
  korean_category?: string | null;
  korean_admissions?: string | null;
  is_box_office_hit?: boolean;
  is_oscar_winner?: boolean;
  is_underrated_gem?: boolean;
  is_breathtaking?: boolean;
  is_unsettling?: boolean;
  is_thriller_essential?: boolean;
  is_mind_bending?: boolean;
  awards?: string[];
  tags?: string[];
  highlights?: string[];
};

const KOREAN_ENRICH_BY_TMDB = koreanEnrichments as Record<string, KoreanEnrichmentEntry>;

function applyKoreanEnrichment(movie: MovieRecord): MovieRecord {
  const entry = KOREAN_ENRICH_BY_TMDB[String(movie.tmdb_id)];
  if (!entry && !movie.is_korean_essential) return movie;

  const extra = movie as MovieRecord & {
    awards?: string[];
    tags?: string[];
    highlights?: string[];
    is_animation_essential?: boolean;
  };
  const admissions = entry?.korean_admissions ?? movie.korean_admissions ?? null;
  const isBoxOffice = entry?.is_box_office_hit ?? movie.is_box_office_hit ?? false;
  const mergedAwards = Array.from(
    new Set([
      ...(movie.festival_awards || []),
      ...(extra.awards || []),
      ...(entry?.awards || []),
    ])
  );
  const mergedFlags = new Set(movie.content_flags || []);
  mergedFlags.add("Korean Cinema");
  if (admissions && admissions.includes("10M+")) mergedFlags.add("10M+ Admissions Club");
  if (isBoxOffice) mergedFlags.add("Korean Box Office Hit");
  if (mergedAwards.length > 0) mergedFlags.add("Korean & Global Award Winner");
  if (entry?.is_underrated_gem || movie.is_underrated_gem) {
    mergedFlags.add("Underrated Korean Gem");
  }
  if (extra.is_animation_essential) {
    mergedFlags.add("Korean Animation");
  }

  return {
    ...movie,
    is_korean_essential: entry?.is_korean_essential ?? movie.is_korean_essential ?? true,
    korean_excellence_score: entry?.korean_excellence_score ?? movie.korean_excellence_score ?? null,
    korean_reason: entry?.korean_reason ?? movie.korean_reason ?? null,
    korean_category: entry?.korean_category ?? movie.korean_category ?? null,
    korean_admissions: admissions,
    is_box_office_hit: isBoxOffice,
    is_oscar_winner: Boolean(movie.is_oscar_winner || entry?.is_oscar_winner),
    is_underrated_gem: Boolean(movie.is_underrated_gem || entry?.is_underrated_gem),
    is_breathtaking: Boolean(movie.is_breathtaking || entry?.is_breathtaking),
    is_unsettling: Boolean(movie.is_unsettling || entry?.is_unsettling),
    is_thriller_essential: Boolean(movie.is_thriller_essential || entry?.is_thriller_essential),
    is_mind_bending: Boolean(movie.is_mind_bending || entry?.is_mind_bending),
    festival_awards: mergedAwards.length > 0 ? mergedAwards : movie.festival_awards,
    content_flags: Array.from(mergedFlags),
  };
}

type JapaneseEnrichmentEntry = {
  is_japanese_essential?: boolean;
  japanese_excellence_score?: number | null;
  japanese_reason?: string | null;
  japanese_category?: string | null;
  japanese_format?: string | null;
  japanese_box_office?: string | null;
  is_box_office_hit?: boolean;
  is_adult_cinema?: boolean;
  is_manga_adaptation?: boolean;
  is_oscar_winner?: boolean;
  is_underrated_gem?: boolean;
  is_anime?: boolean;
  awards?: string[];
  tags?: string[];
  highlights?: string[];
};

const JAPANESE_ENRICH_BY_TMDB = japaneseEnrichments as Record<string, JapaneseEnrichmentEntry>;

function applyJapaneseEnrichment(movie: MovieRecord): MovieRecord {
  const entry = JAPANESE_ENRICH_BY_TMDB[String(movie.tmdb_id)];
  if (!entry && !movie.is_japanese_essential) return movie;

  const extra = movie as MovieRecord & {
    awards?: string[];
    is_animation_essential?: boolean;
  };
  const format = entry?.japanese_format ?? movie.japanese_format ?? null;
  const boLabel = entry?.japanese_box_office ?? movie.japanese_box_office ?? null;
  const isBoxOffice = entry?.is_box_office_hit ?? movie.is_box_office_hit ?? false;
  const isAdult = Boolean(entry?.is_adult_cinema || movie.is_adult_cinema);
  const isManga = Boolean(entry?.is_manga_adaptation || movie.is_manga_adaptation);
  const isAnim = Boolean(entry?.is_anime || movie.is_anime || format?.startsWith("Anime"));
  const mergedAwards = Array.from(
    new Set([
      ...(movie.festival_awards || []),
      ...(extra.awards || []),
      ...(entry?.awards || []),
    ])
  );
  const isOscarEntry = Boolean(
    movie.is_oscar_entry || mergedAwards.some((a) => /Oscar/i.test(a))
  );
  const mergedFlags = new Set(movie.content_flags || []);
  mergedFlags.add("Japanese Cinema");
  if (format) mergedFlags.add(format);
  if (isAnim) mergedFlags.add("Japanese Anime");
  else mergedFlags.add("Japanese Live-Action");
  if (isAdult) mergedFlags.add("Adults 18+");
  if (isManga) mergedFlags.add("Manga Adaptation");
  if (boLabel) mergedFlags.add("Japan Box Office Hit");
  if (mergedAwards.length > 0) mergedFlags.add("Japan & Global Award Winner");
  if (isOscarEntry) mergedFlags.add("Oscar Honoree / Submission");
  if (entry?.is_underrated_gem || movie.is_underrated_gem) {
    mergedFlags.add("Underrated Japanese Gem");
  }

  return {
    ...movie,
    is_japanese_essential: entry?.is_japanese_essential ?? movie.is_japanese_essential ?? true,
    japanese_excellence_score: entry?.japanese_excellence_score ?? movie.japanese_excellence_score ?? null,
    japanese_reason: entry?.japanese_reason ?? movie.japanese_reason ?? null,
    japanese_category: entry?.japanese_category ?? movie.japanese_category ?? null,
    japanese_format: format,
    japanese_box_office: boLabel,
    is_box_office_hit: isBoxOffice,
    is_adult_cinema: isAdult || undefined,
    is_manga_adaptation: isManga || undefined,
    is_oscar_winner: Boolean(movie.is_oscar_winner || entry?.is_oscar_winner),
    is_oscar_entry: isOscarEntry || undefined,
    is_underrated_gem: Boolean(movie.is_underrated_gem || entry?.is_underrated_gem),
    is_anime: isAnim || undefined,
    festival_awards: mergedAwards.length > 0 ? mergedAwards : movie.festival_awards,
    content_flags: Array.from(mergedFlags),
  };
}

export const SEED_MOVIES: MovieRecord[] = [
  ...CORE_SEED_MOVIES.map(applyGoreEnrichment).map(applyBanEnrichment).map(applyDisturbingEnrichment).map(applyVisualEnrichment).map(applyThrillerEnrichment).map(applyUnderratedEnrichment).map(applyAnimationEnrichment).map(applyIndianEnrichment).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(curatedSeed.movies as MovieRecord[]).map(applyGoreEnrichment).map(applyBanEnrichment).map(applyDisturbingEnrichment).map(applyVisualEnrichment).map(applyThrillerEnrichment).map(applyUnderratedEnrichment).map(applyAnimationEnrichment).map(applyIndianEnrichment).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(goreSeed.movies as MovieRecord[]).map(applyBanEnrichment).map(applyDisturbingEnrichment).map(applyVisualEnrichment).map(applyThrillerEnrichment).map(applyUnderratedEnrichment).map(applyAnimationEnrichment).map(applyIndianEnrichment).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(bannedHorrorSeed.movies as MovieRecord[]).map(applyDisturbingEnrichment).map(applyVisualEnrichment).map(applyThrillerEnrichment).map(applyUnderratedEnrichment).map(applyAnimationEnrichment).map(applyIndianEnrichment).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(disturbingSeed.movies as MovieRecord[]).map(applyVisualEnrichment).map(applyThrillerEnrichment).map(applyUnderratedEnrichment).map(applyAnimationEnrichment).map(applyIndianEnrichment).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(visualSeed.movies as MovieRecord[]).map(applyThrillerEnrichment).map(applyUnderratedEnrichment).map(applyAnimationEnrichment).map(applyIndianEnrichment).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(thrillerSeed.movies as MovieRecord[]).map(applyUnderratedEnrichment).map(applyAnimationEnrichment).map(applyIndianEnrichment).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(underratedSeed.movies as MovieRecord[]).map(applyAnimationEnrichment).map(applyIndianEnrichment).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(animationSeed.movies as MovieRecord[]).map(applyIndianEnrichment).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(indianSeed.movies as MovieRecord[]).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(koreanSeed.movies as unknown as MovieRecord[]).map(applyKoreanEnrichment).map(applyJapaneseEnrichment),
  ...(japaneseSeed.movies as unknown as MovieRecord[]).map(applyJapaneseEnrichment),
];

const MOVIE_BY_TMDB_ID = new Map<number, MovieRecord>();
for (const m of SEED_MOVIES) {
  if (m.tmdb_id) MOVIE_BY_TMDB_ID.set(m.tmdb_id, m);
}

function mapTmdbIdsToListItems(tmdbIds: number[]) {
  return tmdbIds
    .map((tid) => MOVIE_BY_TMDB_ID.get(tid))
    .filter((m): m is MovieRecord => Boolean(m))
    .map((m, idx) => ({ rank: idx + 1, movie_id: m.id, reason: "" }));
}

/**
 * All editorial lists start as DRAFT with empty reason fields per Section 14
 * until Raja orders, writes reasons, and publishes them from Admin.
 */
export const SEED_EDITORIAL_LISTS: EditorialListRecord[] = [
  {
    id: 1,
    slug: "kurmovie-100",
    title: "KurMovie 100: Best Movies of All Time (Starter Draft)",
    description: "First-draft ranked pool from verified catalog ratings across languages. Reorder, write your original sentence per film, and publish when ready.",
    category: "kurmovie-100",
    status: "draft",
    version: 1,
    updated_at: "2026-12-12",
    items: SEED_MOVIES.filter((m) => !m.is_upcoming)
      .sort((a, b) => (b.tmdb_rating || 0) - (a.tmdb_rating || 0))
      .slice(0, 100)
      .map((m, idx) => ({ rank: idx + 1, movie_id: m.id, reason: "" })),
  },
  {
    id: 6,
    slug: "best-100-chinese-movies",
    title: "Best 100 Chinese Movies",
    description: "Original data-ranked starter draft of 100 Chinese-language classics (Mainland China, Hong Kong, Taiwan) with verified TMDB w500 posters, awards, genres & content advisories.",
    category: "language",
    language_code: "zh",
    status: "draft",
    version: 1,
    updated_at: "2026-12-12",
    items: mapTmdbIdsToListItems(curatedSeed.chinese_list_tmdb_ids as number[]),
  },
  {
    id: 7,
    slug: "best-100-martial-arts-movies",
    title: "Best 100 Martial Arts Movies",
    description: "Original data-ranked starter draft of 100 Martial Arts, Wuxia, Kung Fu, Samurai, and Action classics with verified TMDB w500 posters, awards & 18+/gore tags.",
    category: "martial-arts",
    status: "draft",
    version: 1,
    updated_at: "2026-12-12",
    items: mapTmdbIdsToListItems(curatedSeed.martial_arts_list_tmdb_ids as number[]),
  },
  {
    id: 8,
    slug: "top-100-gore-movies",
    title: "Top 100+ Gore & Extreme Horror Movies (Highest to Lowest)",
    description: "182 extreme horror, splatter & high-gore disturbing features ranked highest to lowest gore intensity with Not for Mild Heart warnings, country ban counts, religious/cult reasons, People's Choice ★ highlights, TMDB w500 posters & trailers (18+).",
    category: "gore",
    status: "draft",
    version: 1,
    updated_at: "2026-12-12",
    items: mapTmdbIdsToListItems(
      Array.from(
        new Set([
          ...(bannedHorrorSeed.full_gore_ranked_tmdb_ids as number[]),
          ...(disturbingSeed.disturbing_high_gore_tmdb_ids as number[]),
        ])
      ).sort((tidA, tidB) => {
        const a = MOVIE_BY_TMDB_ID.get(tidA);
        const b = MOVIE_BY_TMDB_ID.get(tidB);
        return (
          (b?.gore_level ?? -1) - (a?.gore_level ?? -1) ||
          (b?.reddit_mentions ?? 0) - (a?.reddit_mentions ?? 0)
        );
      })
    ),
  },
  {
    id: 9,
    slug: "most-banned-movies",
    title: "Most Banned & Censored Movies Worldwide (By Country)",
    description: "98 historically banned, pulled, or refused-classification films worldwide ranked Highest country count to Lowest across Horror, Political, Religious, LGBTQ+, War, Satire, Indian & World Cinema (conjoins with Gore & Horror 100).",
    category: "banned",
    status: "draft",
    version: 1,
    updated_at: "2026-12-12",
    items: mapTmdbIdsToListItems(
      Array.from(new Set([...(bannedHorrorSeed.most_banned_tmdb_ids as number[]), 123678])).sort(
        (tidA, tidB) => {
          const a = MOVIE_BY_TMDB_ID.get(tidA);
          const b = MOVIE_BY_TMDB_ID.get(tidB);
          return (
            (b?.banned_countries_count ?? 0) - (a?.banned_countries_count ?? 0) ||
            (b?.reddit_mentions ?? 0) - (a?.reddit_mentions ?? 0)
          );
        }
      )
    ),
  },
  {
    id: 50,
    slug: "best-100-horror-movies",
    title: "Best 100 Horror Movies of All Time",
    description: "100 essential psychological, folk, supernatural, sci-fi, slasher, Indian & Asian horror masterpieces (conjoins with Top 100+ Gore & Most Banned lists, zero duplicate catalog entries).",
    category: "horror-100",
    status: "draft",
    version: 1,
    updated_at: "2026-12-12",
    items: mapTmdbIdsToListItems(bannedHorrorSeed.horror_100_tmdb_ids as number[]),
  },
  {
    id: 51,
    slug: "most-disturbing-and-unsettling-movies",
    title: "Most Disturbing & Unsettling Movies (Scar on Memory)",
    description: "156 deeply bleak, psychologically scarring, existential & mind-bending films compiled from Reddit (r/horror, r/movies, r/Letterboxd, r/Film) & world cinema — ranked highest Unsettlement to lowest with People's Choice ★, Gore & Ban attributes.",
    category: "unsettling",
    status: "draft",
    version: 1,
    updated_at: "2026-12-12",
    items: mapTmdbIdsToListItems(disturbingSeed.disturbing_ranked_tmdb_ids as number[]),
  },
  {
    id: 52,
    slug: "most-beautiful-and-breathtaking-movies",
    title: "Most Beautiful & Breathtaking Cinema (Every Frame a Painting)",
    description: "191 visually transcendent, painterly & awe-inspiring films compiled from Reddit (r/movies, r/TrueFilm, r/cinematography, r/Letterboxd, r/IndianCinema) & global masters — ranked highest Visual Beauty Score to lowest with People's Choice ★ & cinematography breakdowns.",
    category: "visual-beauty",
    status: "draft",
    version: 1,
    updated_at: "2026-12-12",
    items: mapTmdbIdsToListItems(visualSeed.visual_ranked_tmdb_ids as number[]),
  },
  {
    id: 53,
    slug: "best-thrillers-of-all-time",
    title: "Best Thrillers & Suspense Classics of All Time",
    description: "240 essential thrillers compiled from Reddit, AFI 100 Thrills, Hitchcockian & neo-noir canons, Korean, Spanish, European & Indian regional thrillers — ranked highest Thriller Intensity to lowest with plot hooks, twist notes & People's Choice ★.",
    category: "thriller",
    status: "draft",
    version: 1,
    updated_at: "2026-12-13",
    items: mapTmdbIdsToListItems(thrillerSeed.thriller_ranked_tmdb_ids as number[]),
  },
  {
    id: 54,
    slug: "best-mind-bending-movies",
    title: "Best Mind-Bending & Twist Cinema (Puzzle, Time-Loop & Psychological)",
    description: "137 mind-bending movies featuring non-linear timelines, time-loop paradoxes, unreliable narrators & perception-shattering twists — ranked highest Mind-Bender Intensity to lowest.",
    category: "mind-bending",
    status: "draft",
    version: 1,
    updated_at: "2026-12-13",
    items: mapTmdbIdsToListItems(thrillerSeed.mind_bending_ranked_tmdb_ids as number[]),
  },
  {
    id: 55,
    slug: "best-underrated-movies",
    title: "Most Underrated & Overlooked Movies (Hidden Gems)",
    description: "253+ genuinely overlooked gems compiled across BuzzFeed, PureWow, Marie Claire, Introvrs, FilmVerdict, Rotten Tomatoes Hidden Gems, TIME 50, Reddit (r/MovieSuggestions, r/Cinema) & Indian Cinema — vetted above 6.0 with multi-source People's Choice ★ badges.",
    category: "underrated",
    status: "draft",
    version: 1,
    updated_at: "2026-12-13",
    items: SEED_MOVIES.filter((m) => m.is_underrated_gem || typeof m.underrated_score === "number")
      .sort(
        (a, b) =>
          (b.underrated_score ?? -1) - (a.underrated_score ?? -1) ||
          (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0) ||
          (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0)
      )
      .map((m, idx) => ({ rank: idx + 1, movie_id: m.id, reason: "" })),
  },
  {
    id: 56,
    slug: "best-animation-movies",
    title: "Best Animation Movies of All Time (Anime, Studio CG, Stop-Motion & Global)",
    description: "168+ essential animated feature films compiled from FilmsGraph Top 50, IMDb Top 250, Rotten Tomatoes, Reddit, Academy Award winners & nominees, MyAnimeList, BFI, Laika, Cartoon Saloon, Chinese Donghua & Indian Animation.",
    category: "animation",
    status: "draft",
    version: 1,
    updated_at: "2026-12-14",
    items: SEED_MOVIES.filter((m) => m.is_animation_essential || typeof m.animation_score === "number" || m.genres.includes("Animation"))
      .sort(
        (a, b) =>
          (b.animation_score ?? -1) - (a.animation_score ?? -1) ||
          (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0) ||
          (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0)
      )
      .map((m, idx) => ({ rank: idx + 1, movie_id: m.id, reason: "" })),
  },
  {
    id: 57,
    slug: "best-anime-movies",
    title: "Best Anime Movies of All Time (Ghibli, Kon, Shinkai, Hosoda & Modern Classics)",
    description: "68+ landmark Japanese & Indo-Japanese anime movies ranked across Reddit (r/anime, r/MovieSuggestions), MyAnimeList, Rotten Tomatoes 100 Best Anime, IMDb, FilmsGraph & BFI with Oscar, Unsettling, Breathtaking & People's Choice ★ attributes.",
    category: "anime",
    status: "draft",
    version: 1,
    updated_at: "2026-12-14",
    items: SEED_MOVIES.filter((m) => m.is_anime)
      .sort(
        (a, b) =>
          (b.animation_score ?? -1) - (a.animation_score ?? -1) ||
          (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0) ||
          (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0)
      )
      .map((m, idx) => ({ rank: idx + 1, movie_id: m.id, reason: "" })),
  },
  {
    id: 58,
    slug: "best-indian-movies",
    title: "Best Indian Cinema of All Time (National, Oscar & Global Winners · Top 300)",
    description:
      "Strictly capped at 300 finest Indian films across Hindi, Telugu, Tamil, Malayalam, Kannada, Bengali, Marathi, Punjabi, Assamese, Gujarati, Odia & Khasi — uniting National Film Award Swarna Kamal winners, India & UK Oscar selections (Santosh, Homebound, Laapataa Ladies, Court, Lagaan, Mother India), Cannes/Venice/Sundance/IFFR/AFA/BIFA honorees, and Reddit/IMDb/Rotten Tomatoes underrated gems.",
    category: "indian",
    status: "draft",
    version: 1,
    updated_at: "2026-12-14",
    items: mapTmdbIdsToListItems((indianSeed.indian_list_tmdb_ids as number[]).slice(0, 300)),
  },
  {
    id: 59,
    slug: "best-korean-movies",
    title: "Best Korean Cinema of All Time (Oscars, Cannes, Box Office 10M+ & Reddit Gems)",
    description:
      "Complete South Korean & Korean-diaspora canon uniting Oscar/Cannes/Venice/Blue Dragon/Baeksang winners (Parasite, Oldboy, Decision to Leave, No Other Choice, Harbin, Past Lives), 10M+ KOFIC box-office legends (The Admiral, The King's Warden, Extreme Job, 12.12: The Day, Exhuma, Train to Busan), and essential Reddit/IMDb/RT thrillers, animations & hidden gems.",
    category: "korean",
    status: "draft",
    version: 1,
    updated_at: "2026-12-14",
    items: mapTmdbIdsToListItems(koreanSeed.korean_list_tmdb_ids as number[]),
  },
  {
    id: 60,
    slug: "best-japanese-movies",
    title: "Best Japanese Cinema & Anime of All Time (Live-Action, Adults 18+, Manga & Box Office)",
    description:
      "Curated 300-film Japanese & Anime canon uniting Kurosawa, Ozu, Mizoguchi, Kobayashi & Kore-eda classics, Oscar/Cannes/Japan Academy winners (Kokuho, Drive My Car, Departures, Shoplifters, Godzilla Minus One, Perfect Days), 18+ New Wave & extreme cinema, acclaimed live-action manga adaptations, and Studio Ghibli, Satoshi Kon & record Anime features.",
    category: "japanese",
    status: "draft",
    version: 1,
    updated_at: "2026-12-15",
    items: mapTmdbIdsToListItems(japaneseSeed.japanese_list_tmdb_ids as number[]),
  },
  {
    id: 2,
    slug: "best-oscar-winners",
    title: "Best Oscar Winners",
    description: "Curated draft of Academy Award winning films across languages. Bulk-add more TMDB Best Picture winners in Admin.",
    category: "oscar",
    status: "draft",
    version: 1,
    updated_at: "2026-12-11",
    items: SEED_MOVIES.filter((m) => m.is_oscar_winner).map((m, idx) => ({
      rank: idx + 1,
      movie_id: m.id,
      reason: "",
    })),
  },
  {
    id: 3,
    slug: "best-for-kids-and-families",
    title: "Best for Kids & Families",
    description: "Only parental-guide approved kids and whole-family picks.",
    category: "age",
    age_group: "whole-family",
    status: "draft",
    version: 1,
    updated_at: "2026-12-11",
    items: SEED_MOVIES.filter((m) =>
      ["1-3", "4-6", "7-12", "whole-family"].includes(m.age_group) && m.parental_guide.status === "approved"
    ).map((m, idx) => ({ rank: idx + 1, movie_id: m.id, reason: "" })),
  },
  {
    id: 4,
    slug: "hidden-gems",
    title: "Hidden Gems",
    description: "High-craft, overlooked films with strong critical & community consensus across regional and world cinema.",
    category: "hidden-gems",
    status: "draft",
    version: 1,
    updated_at: "2026-12-13",
    items: SEED_MOVIES.filter((m) => m.is_hidden_gem || m.is_underrated_gem)
      .sort(
        (a, b) =>
          (b.underrated_score ?? -1) - (a.underrated_score ?? -1) ||
          (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0) ||
          (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0)
      )
      .map((m, idx) => ({
        rank: idx + 1,
        movie_id: m.id,
        reason: "",
      })),
  },
  {
    id: 5,
    slug: "best-of-2026",
    title: "Best of 2026",
    description: "Yearly curated spotlight — add your 2026 picks and publish from Admin.",
    category: "year",
    list_year: 2026,
    status: "draft",
    version: 1,
    updated_at: "2026-12-11",
    items: SEED_MOVIES.filter((m) => m.is_rajas_pick)
      .slice(0, 8)
      .map((m, idx) => ({ rank: idx + 1, movie_id: m.id, reason: "" })),
  },
  ...["en", "hi", "te", "ta", "ml", "kn", "zh", "ko", "ja"].map((lang, index) => ({
    id: 10 + index,
    slug: `best-${lang}`,
    title: `Best ${lang === "en" ? "English" : lang === "hi" ? "Hindi" : lang === "te" ? "Telugu" : lang === "ta" ? "Tamil" : lang === "ml" ? "Malayalam" : lang === "kn" ? "Kannada" : lang === "zh" ? "Chinese" : lang === "ko" ? "Korean" : "Japanese"} Cinema`,
    description: `Draft language-curated shelf ready for Raja's ranking and reasons.`,
    category: "language",
    language_code: lang,
    status: "draft" as const,
    version: 1,
    updated_at: "2026-12-12",
    items: SEED_MOVIES.filter((m) =>
      lang === "zh" ? ["zh", "cn", "yue"].includes(m.original_language) : m.original_language === lang
    )
      .sort(
        (a, b) =>
          (b.japanese_excellence_score ?? -1) - (a.japanese_excellence_score ?? -1) ||
          (b.korean_excellence_score ?? -1) - (a.korean_excellence_score ?? -1) ||
          (b.indian_excellence_score ?? -1) - (a.indian_excellence_score ?? -1) ||
          (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0)
      )
      .slice(0, 25)
      .map((m, idx) => ({
      rank: idx + 1,
      movie_id: m.id,
      reason: "",
    })),
  })),
  ...["Action", "Animation", "Comedy", "Drama", "Family", "Fantasy", "Horror", "Mystery", "Romance", "Sci-Fi", "Sports", "Thriller"].map(
    (genre, index) => ({
      id: 30 + index,
      slug: `best-genre-${genre.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      title: `Best ${genre} Movies`,
      description: `Top-rated ${genre} draft list ready for curation.`,
      category: "genre",
      status: "draft" as const,
      version: 1,
      updated_at: "2026-12-11",
      items: SEED_MOVIES.filter((m) => m.genres.includes(genre))
        .sort((a, b) =>
          genre === "Animation"
            ? (b.animation_score ?? b.tmdb_rating ?? 0) - (a.animation_score ?? a.tmdb_rating ?? 0)
            : 0
        )
        .map((m, idx) => ({
          rank: idx + 1,
          movie_id: m.id,
          reason: "",
        })),
    })
  ),
];

export const SEED_PROMOTIONS: SponsoredPromotion[] = [];
