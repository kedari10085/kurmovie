import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Contact & Grievance Officer",
  description: "Contact KurMovie editorial team, Copyright Contact, and India Grievance Officer.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 text-sm text-[var(--km-text-muted)] sm:px-6">
      <Badge tone="gold">DRAFT Contact Details — Update With Final Email Before Launch</Badge>
      <h1 className="text-3xl font-bold text-[var(--km-text)]">Contact, Copyright &amp; Grievance Officer</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
          <h2 className="text-base font-bold text-[var(--km-text)]">Copyright Contact</h2>
          <p className="mt-2 text-xs">Designated Copyright Agent: Raja (KurMovie Editorial)</p>
          <p className="mt-1 text-xs">Response SLA: Within 48 hours</p>
          <Link href="/copyright" className="mt-3 inline-block text-xs font-semibold text-[var(--km-accent)] underline">
            Submit a copyright takedown notice →
          </Link>
        </div>

        <div className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-5">
          <h2 className="text-base font-bold text-[var(--km-text)]">Grievance Officer (India)</h2>
          <p className="mt-2 text-xs">Officer: KurMovie Grievance Desk (Hyderabad, Telangana, India)</p>
          <p className="mt-1 text-xs">Scope: Privacy, DPDP data deletion, content moderation, and takedowns.</p>
          <p className="mt-2 text-xs text-[var(--km-text-subtle)]">
            Set your dedicated support email in Admin / Contact configuration before commercial launch.
          </p>
        </div>
      </div>
    </div>
  );
}
