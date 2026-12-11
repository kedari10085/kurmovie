"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CURRENT_TERMS_VERSION } from "@/lib/constants";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (!acceptedTerms) {
      setMessage("You must agree to the Terms of Use and Privacy Policy.");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await fetch("/api/terms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_version: CURRENT_TERMS_VERSION,
          accepted_terms: true,
          accepted_privacy: true,
          accepted_cookies: true,
          context: "signup",
        }),
      });

      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setMessage("Terms acceptance recorded locally. Configure Supabase in .env.local to enable cloud user registration.");
        return;
      }

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: name } },
      });
      if (error) {
        setMessage(error.message);
        return;
      }
      setMessage("Account created! Check your email to verify your address.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[var(--km-text)]">Join KurMovie</h1>
        <p className="mt-1 text-xs text-[var(--km-text-muted)]">
          Save your Watchlist, Watched log, Favourites, and personalised movie taste.
        </p>

        <form onSubmit={handleSignup} className="mt-5 space-y-4">
          <div>
            <label htmlFor="su-name" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Display Name</label>
            <input
              id="su-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
          </div>
          <div>
            <label htmlFor="su-email" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Email</label>
            <input
              id="su-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
          </div>
          <div>
            <label htmlFor="su-password" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Password</label>
            <input
              id="su-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-[var(--km-text-muted)] cursor-pointer">
            <input
              type="checkbox"
              required
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I accept the{" "}
              <Link href="/terms" className="text-[var(--km-accent)] underline">Terms of Use</Link> and{" "}
              <Link href="/privacy" className="text-[var(--km-accent)] underline">Privacy Policy</Link> (v{CURRENT_TERMS_VERSION}).
            </span>
          </label>

          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        {message && (
          <p className="mt-4 rounded-xl bg-[var(--km-bg-muted)] p-3 text-xs text-[var(--km-text)]">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
