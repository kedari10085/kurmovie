"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { CURRENT_TERMS_VERSION, TERMS_COOKIE_NAME } from "@/lib/constants";

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function subscribeConsent(callback: () => void) {
  window.addEventListener("kurmovie:terms-accepted", callback);
  return () => window.removeEventListener("kurmovie:terms-accepted", callback);
}

function getClientNeedsConsentSnapshot(): boolean {
  return readCookie(TERMS_COOKIE_NAME) !== CURRENT_TERMS_VERSION;
}

export function FirstVisitConsentBanner() {
  const needsConsent = useSyncExternalStore(
    subscribeConsent,
    getClientNeedsConsentSnapshot,
    () => false
  );
  const [dismissed, setDismissed] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleAccept() {
    setSaving(true);
    try {
      await fetch("/api/terms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_version: CURRENT_TERMS_VERSION,
          accepted_terms: true,
          accepted_privacy: true,
          accepted_cookies: true,
          context: "first_visit",
        }),
      });
      setDismissed(true);
      window.dispatchEvent(new CustomEvent("kurmovie:terms-accepted"));
    } finally {
      setSaving(false);
    }
  }

  if (!needsConsent || dismissed) return null;

  return (
    <aside
      aria-label="Terms and privacy notice"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--km-border-strong)] bg-[var(--km-bg-elevated)]/95 px-4 py-4 shadow-2xl backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div className="text-xs leading-relaxed text-[var(--km-text-muted)]">
          <strong className="text-[var(--km-text)]">Before you browse KurMovie:</strong>{" "}
          KurMovie is an independent film review and discovery platform — no movies are streamed or downloaded here. We use essential first-party cookies for your taste preferences and device rating limits, and store an anonymous salted IP hash for up to 90 days for anti-abuse protection. Read our{" "}
          <Link href="/terms" className="text-[var(--km-accent)] underline">Terms of Use</Link>,{" "}
          <Link href="/privacy" className="text-[var(--km-accent)] underline">Privacy &amp; Cookie Policy</Link>, and{" "}
          <Link href="/copyright" className="text-[var(--km-accent)] underline">Copyright Policy</Link>.
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href="/terms"
            className="rounded-xl border border-[var(--km-border)] px-3.5 py-2 text-xs font-medium text-[var(--km-text-muted)] hover:text-[var(--km-text)]"
          >
            Read more
          </Link>
          <Button size="sm" onClick={handleAccept} disabled={saving}>
            {saving ? "Saving..." : "I agree"}
          </Button>
        </div>
      </div>
    </aside>
  );
}
