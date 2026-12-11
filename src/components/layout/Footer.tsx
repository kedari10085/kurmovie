import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--km-border)] bg-[var(--km-bg-elevated)] text-sm text-[var(--km-text-muted)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="text-lg font-bold text-[var(--km-text)]">
              Kur<span className="text-[var(--km-accent)]">Movie</span>
            </div>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[var(--km-text-subtle)]">
              Movie posters, titles and trademarks belong to their respective owners. They are shown only to identify films for review and recommendation. KurMovie is not affiliated with or endorsed by any studio or distributor. Ratings and reviews are opinions.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] p-3">
              <svg
                width="68"
                height="24"
                viewBox="0 0 68 24"
                fill="none"
                role="img"
                aria-label="TMDB"
              >
                <rect width="68" height="24" rx="6" fill="#0d253f" />
                <text
                  x="10"
                  y="16"
                  fill="#01b4e4"
                  fontFamily="system-ui, sans-serif"
                  fontWeight="800"
                  fontSize="12"
                >
                  TMDB
                </text>
                <circle cx="57" cy="12" r="4" fill="#90cea1" />
              </svg>
              <span className="text-xs text-[var(--km-text-muted)]">
                This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data credited to JustWatch.
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--km-text)]">Explore</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link href="/browse" className="hover:text-[var(--km-text)]">Browse Catalog</Link></li>
              <li><Link href="/lists" className="hover:text-[var(--km-text)]">Best-Of Lists</Link></li>
              <li><Link href="/reviews" className="hover:text-[var(--km-text)]">Reviews Hub</Link></li>
              <li><Link href="/upcoming" className="hover:text-[var(--km-text)]">Upcoming Releases</Link></li>
              <li><Link href="/ott-this-week" className="hover:text-[var(--km-text)]">New on OTT This Week</Link></li>
              <li><Link href="/credits" className="hover:text-[var(--km-text)]">Data & Open-Source Credits</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--km-text)]">Legal & Trust</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link href="/about" className="hover:text-[var(--km-text)]">About KurMovie</Link></li>
              <li><Link href="/privacy" className="hover:text-[var(--km-text)]">Privacy Policy (Draft)</Link></li>
              <li><Link href="/terms" className="hover:text-[var(--km-text)]">Terms of Use (Draft)</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--km-text)]">Contact & Grievance Officer</Link></li>
              <li>
                <Link href="/copyright" className="font-semibold text-[var(--km-accent)] hover:underline">
                  Report a copyright issue
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[var(--km-border)] pt-6 text-xs text-[var(--km-text-subtle)] sm:flex-row sm:items-center">
          <span>© 2026 KurMovie (kurmovie.com) · Independent Film Discovery &amp; Reviews</span>
          <span>Zero film streaming or downloads · Legal pages marked DRAFT pending review</span>
        </div>
      </div>
    </footer>
  );
}
