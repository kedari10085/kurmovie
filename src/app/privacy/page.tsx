import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Privacy Policy (Draft)",
  description: "DRAFT Privacy Policy for KurMovie covering DPDP Act basics, cookies, salted IP hashing, and data deletion.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 px-4 py-10 text-sm leading-relaxed text-[var(--km-text-muted)] sm:px-6">
      <div className="flex items-center gap-2">
        <Badge tone="gold">DRAFT — Requires Lawyer Review</Badge>
      </div>
      <h1 className="text-3xl font-bold text-[var(--km-text)]">Privacy &amp; Cookie Policy (Draft)</h1>
      <p>
        KurMovie respects your personal data and follows Digital Personal Data Protection (DPDP) Act principles in India: explicit consent, minimal collection, and straightforward deletion.
      </p>
      <h2 className="text-xl font-bold text-[var(--km-text)]">1. Cookies &amp; Taste Preferences</h2>
      <p>
        We store first-party cookies for your movie taste preferences (<code>km_taste_v1</code>), terms acceptance version (<code>km_terms_v</code>), and an anonymous device identifier (<code>km_device_id</code>) so we do not repeatedly ask for preferences and can prevent duplicate Audience Pulse votes.
      </p>
      <h2 className="text-xl font-bold text-[var(--km-text)]">2. Salted IP Hashing (Max 90 Days)</h2>
      <p>
        We do not use IP addresses as your identity. For anti-abuse rate limiting and consent records, KurMovie stores only a one-way salted cryptographic hash of IP addresses, retained for at most 90 days.
      </p>
      <h2 className="text-xl font-bold text-[var(--km-text)]">3. Your Rights &amp; Data Deletion</h2>
      <p>
        Registered members may delete their account, reviews, or taste preferences at any time via Contact / Profile. We never sell personal data.
      </p>
    </article>
  );
}
