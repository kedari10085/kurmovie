"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export default function CopyrightTakedownPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [work, setWork] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [movieId, setMovieId] = useState("");
  const [statement, setStatement] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/copyright", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporter_name: name,
          reporter_email: email,
          work_concerned: work,
          page_url: pageUrl,
          movie_id: movieId ? Number(movieId) : null,
          statement_of_ownership: statement,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(data.error || "Please check all fields.");
        return;
      }
      setStatus(
        `Report #${data.report.id} logged (${data.report.status}). We respond within 48 hours and any linked image is auto-hidden pending review.`
      );
      setWork("");
      setPageUrl("");
      setStatement("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--km-text)]">Copyright / DMCA Takedown Notice</h1>
        <p className="mt-2 text-sm text-[var(--km-text-muted)]">
          If you believe any image or material on KurMovie infringes your copyright, submit this notice. Reported images are automatically hidden pending review, and we promise a response within <strong>48 hours</strong>.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cp-name" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Your Full Name</label>
            <input id="cp-name" required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]" />
          </div>
          <div>
            <label htmlFor="cp-email" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Contact Email</label>
            <input id="cp-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]" />
          </div>
        </div>

        <div>
          <label htmlFor="cp-work" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Work Concerned</label>
          <input id="cp-work" required value={work} onChange={(e) => setWork(e.target.value)} placeholder="Title or artwork description" className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]" />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
          <div>
            <label htmlFor="cp-url" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">KurMovie Page URL</label>
            <input id="cp-url" required value={pageUrl} onChange={(e) => setPageUrl(e.target.value)} placeholder="https://kurmovie.com/movies/..." className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]" />
          </div>
          <div>
            <label htmlFor="cp-mid" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Movie ID (optional)</label>
            <input id="cp-mid" type="number" value={movieId} onChange={(e) => setMovieId(e.target.value)} placeholder="e.g. 1" className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]" />
          </div>
        </div>

        <div>
          <label htmlFor="cp-stmt" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Statement of Ownership &amp; Good-Faith Belief</label>
          <textarea id="cp-stmt" required minLength={20} rows={4} value={statement} onChange={(e) => setStatement(e.target.value)} placeholder="Describe your ownership/authority and confirm this request is accurate..." className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]" />
        </div>

        <Button type="submit" disabled={busy}>
          {busy ? "Submitting..." : "Submit Takedown Report"}
        </Button>

        {status && (
          <p className="rounded-xl bg-[var(--km-bg-muted)] p-3 text-xs text-[var(--km-text)]">
            {status}
          </p>
        )}
      </form>
    </div>
  );
}
