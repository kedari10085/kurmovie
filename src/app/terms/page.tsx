import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Terms of Use (Draft)",
  description: "DRAFT Terms of Use for KurMovie governed by the laws of India with jurisdiction in Hyderabad courts.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-4 py-10 text-sm leading-relaxed text-[var(--km-text-muted)] sm:px-6">
      <div className="flex items-center gap-2">
        <Badge tone="gold">DRAFT — Requires Lawyer Review</Badge>
      </div>
      <h1 className="text-3xl font-bold text-[var(--km-text)]">Terms of Use (Draft)</h1>
      <ol className="list-decimal space-y-3 pl-5">
        <li><strong>Independent Review Platform:</strong> KurMovie is an independent film review and discovery site. No movies are streamed or downloaded on KurMovie.</li>
        <li><strong>Trademarks &amp; Artwork:</strong> Movie posters, titles, and trademarks belong to their respective owners and appear solely for film identification, review, and recommendation.</li>
        <li><strong>Opinions:</strong> KurScore, Raja&apos;s Picks, Audience Pulse, and member reviews reflect subjective opinions.</li>
        <li><strong>Sponsored Content:</strong> Paid promotions are clearly labelled <em>Sponsored</em> and kept strictly separate from editorial KurScore ratings.</li>
        <li><strong>User Content &amp; Conduct:</strong> By submitting reviews or ratings, you grant KurMovie a non-exclusive licence to display them and agree not to post unlawful, abusive, or infringing material.</li>
        <li><strong>Notice &amp; Takedown:</strong> Rights holders can report issues anytime via the <em>Report a copyright issue</em> page; reported images are hidden pending review within 48 hours.</li>
        <li><strong>Script Hub Confidentiality (Upcoming Phase):</strong> Timestamp records on KurMovie do not replace legal copyright registration; directors must honour confidentiality agreements when viewing shared materials.</li>
        <li><strong>Limitation of Liability:</strong> KurMovie is provided &ldquo;as is&rdquo; without warranties regarding uninterrupted availability or third-party streaming links.</li>
        <li><strong>Governing Law &amp; Jurisdiction:</strong> These Terms are governed by the laws of India, with exclusive jurisdiction in the courts of Hyderabad, Telangana.</li>
        <li><strong>Changes &amp; Contact:</strong> Material updates increment the terms version and prompt fresh acceptance; contact details are listed on our Contact page.</li>
      </ol>
    </article>
  );
}
