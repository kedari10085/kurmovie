import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About KurMovie",
  description: "Independent film culture, KurScore editorial ratings, regional discovery, and family suitability guides.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-4 py-10 text-sm leading-relaxed text-[var(--km-text-muted)] sm:px-6">
      <h1 className="text-3xl font-bold text-[var(--km-text)]">About KurMovie</h1>
      <p>
        <strong>KurMovie</strong> (kurmovie.com) is an independent film discovery and review platform built around transparent editorial curation (<strong>KurScore</strong> &amp; <strong>Raja&apos;s Picks</strong>), community feedback (<strong>Audience Pulse</strong>), and clear age-suitability notes spanning Ages 1–3 through Adults 18+.
      </p>
      <p>
        We celebrate cinema across Hollywood (English), Bollywood (Hindi), Telugu, Tamil, Malayalam, Kannada, Korean, Japanese, and world cinema without copying scores or reviews from third-party databases.
      </p>
      <p>
        KurMovie does <strong>not</strong> stream, host, or distribute movies for download. Where-to-watch links point strictly to official platforms via TMDB / JustWatch metadata.
      </p>
    </article>
  );
}
