"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { MovieRecord, TasteProfile } from "@/types/kurmovie";

const TASTE_TAGS = [
  "Family",
  "Kids stories",
  "Horror comedy",
  "Thriller",
  "Romance",
  "Action",
  "True stories",
  "Devotional",
  "Animation",
  "Crime",
  "Sci-Fi",
  "Mind-bending",
];

const LANG_OPTIONS = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "te", label: "Telugu" },
  { code: "ta", label: "Tamil" },
  { code: "ml", label: "Malayalam" },
  { code: "kn", label: "Kannada" },
  { code: "ko", label: "Korean" },
  { code: "ja", label: "Japanese" },
];

export function TasteOnboardingCard({
  catalogMovies,
  initialTaste,
  isInlineEdit = false,
}: {
  catalogMovies: MovieRecord[];
  initialTaste: TasteProfile | null;
  isInlineEdit?: boolean;
}) {
  const router = useRouter();
  const [dismissed, setDismissed] = useState(
    !isInlineEdit && Boolean(initialTaste?.completed || initialTaste?.skipped)
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(initialTaste?.tags || []);
  const [selectedLangs, setSelectedLangs] = useState<string[]>(initialTaste?.languages || []);
  const [favIds, setFavIds] = useState<number[]>(initialTaste?.favorite_movie_ids || []);
  const [movieQuery, setMovieQuery] = useState("");
  const [saving, setSaving] = useState(false);

  if (dismissed) return null;

  const matchingMovies = movieQuery.trim()
    ? catalogMovies
        .filter((m) => m.title.toLowerCase().includes(movieQuery.trim().toLowerCase()))
        .slice(0, 6)
    : catalogMovies.slice(0, 6);

  function toggleTag(tag: string) {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  function toggleLang(code: string) {
    setSelectedLangs((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  }

  function toggleFav(id: number) {
    setFavIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 5 ? [...prev, id] : prev
    );
  }

  async function save(skipped = false) {
    setSaving(true);
    try {
      await fetch("/api/taste", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completed: !skipped,
          skipped,
          tags: skipped ? [] : selectedTags,
          languages: skipped ? [] : selectedLangs,
          favorite_movie_ids: skipped ? [] : favIds,
        }),
      });
      if (!isInlineEdit) setDismissed(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-label="Personalize your For You feed"
      className="rounded-2xl border border-[var(--km-border-strong)] bg-[var(--km-bg-elevated)] p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--km-accent)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {isInlineEdit ? "Update My Taste" : "Quick Taste Setup (Asked Once)"}
          </div>
          <h2 className="mt-1 text-xl font-bold text-[var(--km-text)]">
            Shape your personal &ldquo;For You&rdquo; slate
          </h2>
          <p className="mt-1 text-xs text-[var(--km-text-muted)]">
            Pick what you enjoy, languages you watch, and up to 5 favourite films. Every step is optional.
          </p>
        </div>
        {!isInlineEdit && (
          <button
            type="button"
            onClick={() => save(true)}
            aria-label="Skip taste setup"
            className="rounded-full p-1.5 text-[var(--km-text-subtle)] hover:bg-[var(--km-bg-muted)] hover:text-[var(--km-text)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div>
          <div className="mb-2 text-xs font-semibold text-[var(--km-text)]">1. Moods &amp; stories</div>
          <div className="flex flex-wrap gap-1.5">
            {TASTE_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`rounded-full border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                    active
                      ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)] font-semibold"
                      : "border-[var(--km-border)] bg-[var(--km-bg-muted)] text-[var(--km-text-muted)] hover:text-[var(--km-text)]"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs font-semibold text-[var(--km-text)]">2. Languages you watch</div>
          <div className="flex flex-wrap gap-1.5">
            {LANG_OPTIONS.map((lang) => {
              const active = selectedLangs.includes(lang.code);
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => toggleLang(lang.code)}
                  className={`rounded-full border px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                    active
                      ? "border-[var(--km-accent)] bg-[var(--km-accent)] text-[var(--km-accent-contrast)] font-semibold"
                      : "border-[var(--km-border)] bg-[var(--km-bg-muted)] text-[var(--km-text-muted)] hover:text-[var(--km-text)]"
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs font-semibold text-[var(--km-text)]">
            3. Pick 3–5 favourites ({favIds.length}/5)
          </div>
          <input
            type="search"
            value={movieQuery}
            onChange={(e) => setMovieQuery(e.target.value)}
            placeholder="Search movies..."
            className="mb-2 w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-1.5 text-xs text-[var(--km-text)]"
          />
          <div className="flex flex-wrap gap-1.5">
            {matchingMovies.map((m) => {
              const active = favIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleFav(m.id)}
                  className={`rounded-lg border px-2 py-1 text-xs cursor-pointer ${
                    active
                      ? "border-[var(--km-accent)] bg-[rgba(229,169,60,0.2)] text-[var(--km-accent)] font-semibold"
                      : "border-[var(--km-border)] bg-[var(--km-bg-muted)] text-[var(--km-text-muted)]"
                  }`}
                >
                  {m.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
        {!isInlineEdit && (
          <Button variant="ghost" size="sm" onClick={() => save(true)} disabled={saving}>
            Skip for now
          </Button>
        )}
        <Button size="sm" onClick={() => save(false)} disabled={saving}>
          {saving ? "Saving..." : isInlineEdit ? "Save Taste Profile" : "Build My For You Feed"}
        </Button>
      </div>
    </section>
  );
}
