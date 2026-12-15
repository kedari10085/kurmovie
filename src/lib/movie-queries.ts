import type { AgeGroup, MovieRecord, TasteProfile } from "@/types/kurmovie";

export interface MovieFilterParams {
  age?: string;
  genre?: string;
  lang?: string;
  region?: string;
  year?: string;
  minRating?: number;
  provider?: string;
  sort?: string;
  q?: string;
  list?: string;
  award?: string;
  tag?: string;
  kidsSafe?: boolean;
}

const KIDS_ALLOWED_GROUPS: ReadonlySet<AgeGroup> = new Set(["1-3", "4-6", "7-12", "whole-family"]);

export function isKidsSafeMovie(movie: MovieRecord): boolean {
  if (movie.is_adult) return false;
  if (!KIDS_ALLOWED_GROUPS.has(movie.age_group)) return false;
  return movie.parental_guide.status === "approved";
}

export function compactMovieForGrid(m: MovieRecord, keepFullSynopsis = false): MovieRecord {
  return {
    ...m,
    kur_review_body: null,
    kur_review_story: null,
    kur_review_performances: null,
    kur_review_direction_music: null,
    kur_review_who_should_watch: null,
    tagline: m.tagline ? m.tagline.slice(0, 80) : null,
    synopsis: keepFullSynopsis ? m.synopsis : (m.synopsis ? m.synopsis.slice(0, 200) : ""),
    cast_members: (m.cast_members || []).slice(0, 4).map((c, idx) => ({
      id: c.id,
      name: c.name,
      character: "",
      order: idx,
    })),
    crew_members: (m.crew_members || [])
      .filter((c) => /director|writer|screenplay|story|creator/i.test(c.job || ""))
      .slice(0, 3),
    watch_providers: (m.watch_providers || []).slice(0, 6).map((w) => ({
      ...w,
      link: "",
    })),
    audience_pulse: {
      ...m.audience_pulse,
      histogram: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 },
      by_viewer_type: [],
    },
    poster_image: m.poster_image
      ? {
          ...m.poster_image,
          licence_note: "",
          added_by: "",
          added_at: "",
        }
      : null,
  };
}

export function filterAndSortMovies(movies: MovieRecord[], params: MovieFilterParams): MovieRecord[] {
  const query = (params.q || "").trim().toLowerCase();

  let list = movies.filter((m) => {
    if (params.kidsSafe && !isKidsSafeMovie(m)) return false;

    if (params.age && params.age !== "all") {
      if (params.age === "kids") {
        if (!isKidsSafeMovie(m)) return false;
      } else if (m.age_group !== params.age) {
        return false;
      }
      // Strictly never show 18+ or unreviewed adult titles inside kids/family age queries
      if (["1-3", "4-6", "7-12"].includes(params.age) && (m.is_adult || m.parental_guide.status !== "approved")) {
        return false;
      }
    }

    if (params.genre && params.genre !== "all") {
      const target = params.genre.toLowerCase();
      if (!m.genres.some((g) => g.toLowerCase() === target)) return false;
    }

    if (params.lang && params.lang !== "all") {
      if (params.lang === "world") {
        if (["en", "hi", "te", "ta", "ml", "kn", "zh", "cn", "yue"].includes(m.original_language)) return false;
      } else if (params.lang === "zh") {
        if (!["zh", "cn", "yue"].includes(m.original_language)) return false;
      } else if (m.original_language !== params.lang) {
        return false;
      }
    }

    if (params.region && params.region !== "all") {
      if (m.region.toLowerCase() !== params.region.toLowerCase()) return false;
    }

    if (params.year && params.year !== "all") {
      if (params.year === "2020s" && m.release_year < 2020) return false;
      else if (params.year === "2010s" && (m.release_year < 2010 || m.release_year > 2019)) return false;
      else if (params.year === "2000s" && (m.release_year < 2000 || m.release_year > 2009)) return false;
      else if (params.year === "1990s" && (m.release_year < 1990 || m.release_year > 1999)) return false;
      else if (params.year === "1980s" && (m.release_year < 1980 || m.release_year > 1989)) return false;
      else if (params.year === "pre-1980" && m.release_year >= 1980) return false;
      else if (params.year === "classic" && m.release_year >= 2010) return false;
      else if (/^\d{4}$/.test(params.year) && m.release_year !== Number(params.year)) return false;
    }

    if (params.minRating && params.minRating > 0) {
      const effective = m.kur_score ?? m.tmdb_rating ?? 0;
      if (effective < params.minRating) return false;
    }

    if (params.provider && params.provider !== "all") {
      const pTarget = params.provider.toLowerCase();
      if (!m.watch_providers.some((wp) => wp.provider_name.toLowerCase().includes(pTarget))) return false;
    }

    if (params.list) {
      if (params.list === "trending" && m.popularity_score < 70) return false;
      if (params.list === "rajas-picks" && !m.is_rajas_pick) return false;
      if (params.list === "classics" && !m.is_classic) return false;
      if (params.list === "hidden-gems") {
        if (!m.is_hidden_gem && !m.is_underrated_gem) return false;
      }
      if (params.list === "underrated" || params.list === "underrated-gems") {
        if (!m.is_underrated_gem && typeof m.underrated_score !== "number") return false;
      }
      if (params.list === "animation" || params.list === "best-animation") {
        if (!m.is_animation_essential && typeof m.animation_score !== "number" && !m.genres.includes("Animation")) return false;
      }
      if (params.list === "anime" || params.list === "best-anime") {
        if (!m.is_anime) return false;
      }
      if (params.list === "indian" || params.list === "best-indian") {
        if (!m.is_indian_essential && typeof m.indian_excellence_score !== "number") return false;
      }
      if (params.list === "korean" || params.list === "best-korean") {
        if (!m.is_korean_essential && typeof m.korean_excellence_score !== "number") return false;
      }
      if (params.list === "japanese" || params.list === "best-japanese") {
        if (!m.is_japanese_essential && typeof m.japanese_excellence_score !== "number") return false;
      }
      if (params.list === "oscar-winners" && !m.is_oscar_winner) return false;
      if (params.list === "family-kids" && !["1-3", "4-6", "7-12", "whole-family"].includes(m.age_group)) return false;
      if (params.list === "new-releases" && m.release_year < 2022) return false;
      if (params.list === "gore" && !(typeof m.gore_level === "number" && m.gore_level > 0)) return false;
      if (params.list === "banned" && !((m.banned_countries_count ?? 0) > 0)) return false;
      if (params.list === "horror-100" && !m.genres.includes("Horror")) return false;
      if (params.list === "unsettling" && !m.is_unsettling && typeof m.unsettlement_level !== "number") return false;
      if (
        (params.list === "breathtaking" || params.list === "visual-beauty") &&
        !m.is_breathtaking &&
        typeof m.visual_beauty_score !== "number"
      )
        return false;
      if (
        (params.list === "thriller" || params.list === "thrillers") &&
        !m.is_thriller_essential &&
        typeof m.thriller_score !== "number"
      )
        return false;
      if (
        (params.list === "mind-bending" || params.list === "mind-bender") &&
        !m.is_mind_bending &&
        typeof m.mind_bending_score !== "number"
      )
        return false;
    }

    if (params.award && params.award !== "all") {
      if (params.award === "oscar") {
        const hasOscar =
          m.is_oscar_winner ||
          (m.awards || []).some((a) => /oscar|academy award/i.test(a));
        if (!hasOscar) return false;
      } else if (params.award === "any") {
        if (!m.is_oscar_winner && (!m.awards || m.awards.length === 0)) return false;
      }
    }

    if (params.tag && params.tag !== "all") {
      const targetTag = params.tag.toLowerCase();
      if (targetTag === "not for mild heart" || targetTag === "not-for-mild-heart") {
        if (!m.not_for_faint_heart) return false;
      } else if (
        targetTag === "people's choice" ||
        targetTag === "peoples-choice" ||
        targetTag === "peoples choice" ||
        targetTag === "audience choice" ||
        targetTag === "audience-choice"
      ) {
        if (!m.audience_choice) return false;
      } else if (targetTag === "religious gore" || targetTag === "religious-gore") {
        if (!m.is_religious_gore) return false;
      } else if (targetTag === "banned film" || targetTag === "banned") {
        if (!((m.banned_countries_count ?? 0) > 0)) return false;
      } else if (targetTag === "unsettling" || targetTag === "disturbing" || targetTag === "scar on memory") {
        if (!m.is_unsettling && typeof m.unsettlement_level !== "number") return false;
      } else if (
        targetTag === "breathtaking" ||
        targetTag === "visual beauty" ||
        targetTag === "visually stunning" ||
        targetTag === "cinematography" ||
        targetTag === "every frame a painting"
      ) {
        if (!m.is_breathtaking && typeof m.visual_beauty_score !== "number") return false;
      } else if (
        targetTag === "thriller" ||
        targetTag === "best thrillers" ||
        targetTag === "thriller essential"
      ) {
        if (!m.is_thriller_essential && typeof m.thriller_score !== "number") return false;
      } else if (
        targetTag === "mind-bending" ||
        targetTag === "mind bender" ||
        targetTag === "mind-bender" ||
        targetTag === "puzzle box"
      ) {
        if (!m.is_mind_bending && typeof m.mind_bending_score !== "number") return false;
      } else if (
        targetTag === "underrated" ||
        targetTag === "underrated gem" ||
        targetTag === "overlooked"
      ) {
        if (!m.is_underrated_gem && typeof m.underrated_score !== "number") return false;
      } else if (
        targetTag === "hidden gem" ||
        targetTag === "hidden gems"
      ) {
        if (!m.is_underrated_gem && !m.is_hidden_gem && typeof m.underrated_score !== "number") return false;
      } else if (targetTag === "anime") {
        if (!m.is_anime) return false;
      } else if (targetTag === "animation") {
        if (!m.is_animation_essential && typeof m.animation_score !== "number" && !m.genres.includes("Animation")) return false;
      } else if (targetTag === "indian cinema 300" || targetTag === "indian" || targetTag === "indian cinema") {
        if (!m.is_indian_essential && typeof m.indian_excellence_score !== "number") return false;
      } else if (targetTag === "korean cinema" || targetTag === "korean" || targetTag === "korean cinema canon") {
        if (!m.is_korean_essential && typeof m.korean_excellence_score !== "number") return false;
      } else if (targetTag === "10m+ admissions club" || targetTag === "10m+ club" || targetTag === "10m+") {
        if (!m.korean_admissions || !m.korean_admissions.includes("10M+")) return false;
      } else if (targetTag === "korean box office hit" || targetTag === "box office hit") {
        if (!m.is_box_office_hit && !m.korean_admissions) return false;
      } else if (targetTag === "underrated korean gem") {
        if (!((m.is_korean_essential || typeof m.korean_excellence_score === "number") && m.is_underrated_gem)) return false;
      } else if (targetTag === "japanese cinema" || targetTag === "japanese" || targetTag === "japanese cinema canon") {
        if (!m.is_japanese_essential && typeof m.japanese_excellence_score !== "number") return false;
      } else if (targetTag === "japanese live-action") {
        if (!((m.is_japanese_essential || m.original_language === "ja") && m.japanese_format?.startsWith("Live-Action"))) return false;
      } else if (targetTag === "japanese anime") {
        if (!((m.is_japanese_essential || m.original_language === "ja") && m.is_anime)) return false;
      } else if (targetTag === "adults 18+" || targetTag === "japanese adults 18+") {
        if (!(m.is_adult_cinema || m.age_group === "18+")) return false;
      } else if (targetTag === "manga adaptation") {
        if (!m.is_manga_adaptation) return false;
      } else if (targetTag === "japan box office hit") {
        if (!(m.japanese_box_office || (m.is_japanese_essential && m.is_box_office_hit))) return false;
      } else if (targetTag === "underrated japanese gem") {
        if (!((m.is_japanese_essential || typeof m.japanese_excellence_score === "number") && m.is_underrated_gem)) return false;
      } else if (targetTag === "national film award" || targetTag === "national award") {
        if (!m.is_national_award) return false;
      } else if (targetTag === "oscar entry / contender" || targetTag === "oscar entry") {
        if (!m.is_oscar_entry && !m.is_oscar_winner) return false;
      } else if (targetTag === "international award winner" || targetTag === "festival winner") {
        if (!m.festival_awards || m.festival_awards.length === 0) return false;
      } else {
        const tagPool = [
          m.title_type || "",
          m.franchise || "",
          m.gore_reason || "",
          m.ban_reason || "",
          m.unsettlement_reason || "",
          m.visual_beauty_reason || "",
          m.thriller_reason || "",
          m.thriller_subgenre || "",
          m.mind_bending_reason || "",
          m.underrated_reason || "",
          m.animation_reason || "",
          m.animation_medium || "",
          ...m.genres,
          ...(m.tags || []),
          ...(m.content_flags || []),
          ...(m.banned_countries || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!tagPool.includes(targetTag)) return false;
      }
    }

    if (query) {
      const haystack = [
        m.title,
        m.original_title || "",
        String(m.release_year),
        m.region,
        m.original_language,
        m.title_type || "",
        m.franchise || "",
        m.synopsis,
        m.gore_reason || "",
        m.ban_reason || "",
        m.unsettlement_reason || "",
        m.visual_beauty_reason || "",
        m.thriller_reason || "",
        m.thriller_subgenre || "",
        m.mind_bending_reason || "",
        m.underrated_reason || "",
        m.animation_reason || "",
        m.animation_medium || "",
        m.not_for_faint_heart ? "not for mild heart" : "",
        m.audience_choice ? "people's choice peoples choice audience choice reddit consensus r/goremovies" : "",
        m.is_religious_gore ? "religious gore cult" : "",
        (m.banned_countries_count ?? 0) > 0 ? "banned film censored" : "",
        m.is_unsettling || typeof m.unsettlement_level === "number" ? "unsettling disturbing bleak scar on memory" : "",
        m.is_breathtaking || typeof m.visual_beauty_score === "number"
          ? "breathtaking beautiful visually stunning cinematography every frame a painting"
          : "",
        m.is_thriller_essential || typeof m.thriller_score === "number"
          ? "thriller suspense best thrillers noir mystery"
          : "",
        m.is_mind_bending || typeof m.mind_bending_score === "number"
          ? "mind-bending mind bender plot twist puzzle box time loop"
          : "",
        m.is_underrated_gem || m.is_hidden_gem || typeof m.underrated_score === "number"
          ? "underrated hidden gem overlooked sleeper cult classic"
          : "",
        m.is_animation_essential || typeof m.animation_score === "number" || m.genres.includes("Animation")
          ? "animation animated film ghibli pixar dreamworks laika stop motion"
          : "",
        m.is_anime ? "anime japanese animation otaku" : "",
        m.is_indian_essential || typeof m.indian_excellence_score === "number"
          ? `indian cinema 300 ${m.indian_industry || ""} ${m.indian_reason || ""} ${(m.festival_awards || []).join(" ")} ${m.is_national_award ? "national film award swarna kamal" : ""} ${m.is_oscar_entry ? "oscar submission shortlist" : ""}`
          : "",
        m.is_korean_essential || typeof m.korean_excellence_score === "number"
          ? `korean cinema ${m.korean_category || ""} ${m.korean_reason || ""} ${m.korean_admissions || ""} ${m.is_box_office_hit ? "box office hit" : ""} ${(m.festival_awards || []).join(" ")}`
          : "",
        m.is_japanese_essential || typeof m.japanese_excellence_score === "number"
          ? `japanese cinema ${m.japanese_format || ""} ${m.japanese_category || ""} ${m.japanese_reason || ""} ${m.japanese_box_office || ""} ${m.is_adult_cinema ? "adults 18+" : ""} ${m.is_manga_adaptation ? "manga adaptation" : ""} ${(m.festival_awards || []).join(" ")}`
          : "",
        ...m.genres,
        ...(m.tags || []),
        ...(m.awards || []),
        ...(m.content_flags || []),
        ...(m.banned_countries || []),
        ...m.cast_members.map((c) => c.name),
        ...m.crew_members.map((c) => c.name),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  const sort = params.sort || "kurscore";
  list = [...list].sort((a, b) => {
    if (sort === "animation" || sort === "anime") {
      const diff = (b.animation_score ?? -1) - (a.animation_score ?? -1);
      if (diff !== 0) return diff;
      const mDiff = (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0);
      if (mDiff !== 0) return mDiff;
      return (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0);
    }
    if (sort === "indian") {
      const diff = (b.indian_excellence_score ?? -1) - (a.indian_excellence_score ?? -1);
      if (diff !== 0) return diff;
      const fDiff = (b.festival_awards?.length ?? 0) - (a.festival_awards?.length ?? 0);
      if (fDiff !== 0) return fDiff;
      return (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0);
    }
    if (sort === "korean") {
      const diff = (b.korean_excellence_score ?? -1) - (a.korean_excellence_score ?? -1);
      if (diff !== 0) return diff;
      const boDiff = (b.is_box_office_hit ? 1 : 0) - (a.is_box_office_hit ? 1 : 0);
      if (boDiff !== 0) return boDiff;
      const fDiff = (b.festival_awards?.length ?? 0) - (a.festival_awards?.length ?? 0);
      if (fDiff !== 0) return fDiff;
      return (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0);
    }
    if (sort === "japanese") {
      const diff = (b.japanese_excellence_score ?? -1) - (a.japanese_excellence_score ?? -1);
      if (diff !== 0) return diff;
      const boDiff = (b.is_box_office_hit ? 1 : 0) - (a.is_box_office_hit ? 1 : 0);
      if (boDiff !== 0) return boDiff;
      const fDiff = (b.festival_awards?.length ?? 0) - (a.festival_awards?.length ?? 0);
      if (fDiff !== 0) return fDiff;
      return (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0);
    }
    if (sort === "underrated" || sort === "hidden-gems") {
      const diff = (b.underrated_score ?? -1) - (a.underrated_score ?? -1);
      if (diff !== 0) return diff;
      const mDiff = (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0);
      if (mDiff !== 0) return mDiff;
      return (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0);
    }
    if (sort === "thriller" || sort === "thrillers") {
      const diff = (b.thriller_score ?? -1) - (a.thriller_score ?? -1);
      if (diff !== 0) return diff;
      const mDiff = (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0);
      if (mDiff !== 0) return mDiff;
      return (b.mind_bending_score ?? 0) - (a.mind_bending_score ?? 0);
    }
    if (sort === "mind-bending" || sort === "mind-bender") {
      const diff = (b.mind_bending_score ?? -1) - (a.mind_bending_score ?? -1);
      if (diff !== 0) return diff;
      const mDiff = (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0);
      if (mDiff !== 0) return mDiff;
      return (b.thriller_score ?? 0) - (a.thriller_score ?? 0);
    }
    if (sort === "breathtaking" || sort === "visual") {
      const diff = (b.visual_beauty_score ?? -1) - (a.visual_beauty_score ?? -1);
      if (diff !== 0) return diff;
      const mDiff = (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0);
      if (mDiff !== 0) return mDiff;
      return (b.tmdb_rating ?? 0) - (a.tmdb_rating ?? 0);
    }
    if (sort === "unsettlement") {
      const diff = (b.unsettlement_level ?? -1) - (a.unsettlement_level ?? -1);
      if (diff !== 0) return diff;
      return (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0);
    }
    if (sort === "banned") {
      const diff = (b.banned_countries_count ?? 0) - (a.banned_countries_count ?? 0);
      if (diff !== 0) return diff;
      return (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0);
    }
    if (sort === "gore") {
      const diff = (b.gore_level ?? -1) - (a.gore_level ?? -1);
      if (diff !== 0) return diff;
      return (b.reddit_mentions ?? 0) - (a.reddit_mentions ?? 0);
    }
    if (sort === "kurscore") return (b.kur_score ?? -1) - (a.kur_score ?? -1);
    if (sort === "member") return (b.member_rating_avg ?? -1) - (a.member_rating_avg ?? -1);
    if (sort === "pulse") return (b.audience_pulse.smoothed_average ?? -1) - (a.audience_pulse.smoothed_average ?? -1);
    if (sort === "popularity") return b.popularity_score - a.popularity_score;
    if (sort === "newest") return b.release_date.localeCompare(a.release_date);
    if (sort === "oldest") return a.release_date.localeCompare(b.release_date);
    if (sort === "az") return a.title.localeCompare(b.title);
    return b.popularity_score - a.popularity_score;
  });

  return list;
}

export interface TabSlate {
  key: string;
  title: string;
  movies: MovieRecord[];
}

export function buildLanguageSlates(
  movies: MovieRecord[],
  tabCode: string,
  worldSubTab = "all"
): TabSlate[] {
  let pool = movies.filter((m) => !m.is_upcoming);

  if (tabCode === "world") {
    if (worldSubTab === "ko") {
      pool = pool.filter((m) => m.original_language === "ko");
    } else if (worldSubTab === "ja") {
      pool = pool.filter((m) => m.original_language === "ja");
    } else if (worldSubTab === "oscar") {
      pool = pool.filter((m) => m.is_oscar_winner || (m.awards || []).some((a) => /oscar|academy award/i.test(a)));
    } else if (worldSubTab === "other") {
      pool = pool.filter((m) => !["en", "hi", "te", "ta", "ml", "kn", "ko", "ja", "zh", "cn", "yue"].includes(m.original_language));
    } else {
      pool = pool.filter((m) => !["en", "hi", "te", "ta", "ml", "kn", "zh", "cn", "yue"].includes(m.original_language) || m.is_oscar_winner);
    }
  } else if (tabCode === "zh") {
    pool = pool.filter((m) => ["zh", "cn", "yue"].includes(m.original_language));
  } else {
    pool = pool.filter((m) => m.original_language === tabCode);
  }

  const slates: TabSlate[] = [
    {
      key: "trending",
      title: "Trending now",
      movies: [...pool].sort((a, b) => b.popularity_score - a.popularity_score).slice(0, 15),
    },
    {
      key: "top-rated",
      title: "Top rated",
      movies: [...pool].sort((a, b) => (b.kur_score ?? b.tmdb_rating ?? 0) - (a.kur_score ?? a.tmdb_rating ?? 0)).slice(0, 15),
    },
    {
      key: "new-releases",
      title: "New releases",
      movies: [...pool].sort((a, b) => b.release_date.localeCompare(a.release_date)).slice(0, 15),
    },
    {
      key: "family-kids",
      title: "Family & kids",
      movies: pool.filter((m) => ["1-3", "4-6", "7-12", "whole-family"].includes(m.age_group) && !m.is_adult).slice(0, 15),
    },
    {
      key: "classics",
      title: "Classics",
      movies: pool.filter((m) => m.is_classic || m.release_year <= 2015).slice(0, 15),
    },
    {
      key: "rajas-picks",
      title: "Raja's Picks",
      movies: pool.filter((m) => m.is_rajas_pick).slice(0, 15),
    },
  ];

  return slates.filter((s) => s.movies.length > 0);
}

export interface ForYouRecommendation {
  movie: MovieRecord;
  reason: string;
  score: number;
}

export function buildForYouFeed(
  movies: MovieRecord[],
  taste: TasteProfile | null
): ForYouRecommendation[] {
  if (!taste || taste.skipped || (taste.tags.length === 0 && taste.languages.length === 0 && taste.favorite_movie_ids.length === 0)) {
    return [];
  }

  const favMovies = movies.filter((m) => taste.favorite_movie_ids.includes(m.id));
  const wantsFamilyOnly = taste.tags.some((t) => t.toLowerCase().includes("family") || t.toLowerCase().includes("kid"));

  const recs: ForYouRecommendation[] = [];
  for (const m of movies) {
    if (m.is_upcoming) continue;
    if (taste.favorite_movie_ids.includes(m.id)) continue;
    if (wantsFamilyOnly && (m.age_group === "18+" || m.is_adult)) continue;

    let score = (m.kur_score ?? 7.5) * 0.5;
    let reason = "Picked from KurMovie editorial highlights";

    const matchingLang = taste.languages.includes(m.original_language);
    if (matchingLang) {
      score += 3;
      reason = `Matches your ${m.region} language preference`;
    }

    const favMatch = favMovies.find((fav) => fav.genres.some((g) => m.genres.includes(g)));
    if (favMatch) {
      score += 4;
      reason = `Because you liked ${favMatch.title}`;
    }

    const matchingTag = taste.tags.find((tag) => {
      const t = tag.toLowerCase();
      if (t.includes("family") && m.age_group === "whole-family") return true;
      if (t.includes("kid") && ["1-3", "4-6", "7-12"].includes(m.age_group)) return true;
      return m.genres.some((g) => g.toLowerCase().includes(t.split(" ")[0]));
    });
    if (matchingTag) {
      score += 3.5;
      if (!favMatch) {
        reason = `Matches your "${matchingTag}" taste`;
      }
    }

    recs.push({ movie: m, reason, score });
  }

  return recs.sort((a, b) => b.score - a.score).slice(0, 12);
}
