"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { createSupabaseBrowserClient, isSupabasePublicConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setMessage("Supabase keys are not yet configured in .env.local — local cookie lists and Taste Profile remain active for preview.");
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage(error.message);
        return;
      }
      setMessage("Signed in! Redirecting to your profile...");
      router.push("/profile");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[var(--km-text)]">Sign In to KurMovie</h1>
        <p className="mt-1 text-xs text-[var(--km-text-muted)]">
          {isSupabasePublicConfigured()
            ? "Sign in with your Supabase account."
            : "Supabase Auth is ready once NEXT_PUBLIC_SUPABASE_URL and ANON_KEY are added to .env.local."}
        </p>

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Email</label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="mb-1 block text-xs font-medium text-[var(--km-text-muted)]">Password</label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
            />
          </div>

          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        {message && (
          <p className="mt-4 rounded-xl bg-[var(--km-bg-muted)] p-3 text-xs text-[var(--km-text)]">
            {message}
          </p>
        )}

        <p className="mt-5 text-center text-xs text-[var(--km-text-muted)]">
          New to KurMovie?{" "}
          <Link href="/signup" className="font-semibold text-[var(--km-accent)] underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
