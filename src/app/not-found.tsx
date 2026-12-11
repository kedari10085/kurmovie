import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-4xl font-bold text-[var(--km-text)]">Page Not Found (404)</h1>
      <p className="mt-3 text-sm text-[var(--km-text-muted)]">
        The movie, list, or page you requested could not be found on KurMovie.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-[var(--km-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--km-accent-contrast)]"
        >
          Back to Home
        </Link>
        <Link
          href="/browse"
          className="rounded-xl border border-[var(--km-border)] px-5 py-2.5 text-sm font-medium text-[var(--km-text)]"
        >
          Browse Movies
        </Link>
      </div>
    </div>
  );
}
