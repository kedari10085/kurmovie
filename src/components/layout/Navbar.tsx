"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Moon, Search, ShieldCheck, Sun, User, X } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";

const AGE_NAV_ITEMS = [
  { href: "/browse?age=1-3", label: "Ages 1–3" },
  { href: "/browse?age=4-6", label: "Ages 4–6" },
  { href: "/browse?age=7-12", label: "Ages 7–12" },
  { href: "/browse?age=13-17", label: "Teens 13–17" },
  { href: "/browse?age=18%2B", label: "Adults 18+" },
  { href: "/browse?age=whole-family", label: "Whole Family" },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--km-border)] bg-[var(--km-bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold tracking-tight text-[var(--km-text)]"
          >
            <span className="flex items-baseline gap-0.5">
              <span>Kur</span>
              <span className="text-[var(--km-accent)]">Movie</span>
            </span>
            <span className="hidden rounded-full border border-[var(--km-border-strong)] bg-[rgba(229,169,60,0.12)] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[var(--km-accent)] sm:inline-flex">
              Know Your Movies
            </span>
          </Link>

          <nav className="hidden items-center gap-4 text-sm text-[var(--km-text-muted)] lg:flex" aria-label="Main navigation">
            <Link href="/browse" className="hover:text-[var(--km-text)]">Browse</Link>
            <Link href="/lists" className="hover:text-[var(--km-text)]">Lists</Link>
            <Link href="/reviews" className="hover:text-[var(--km-text)]">Reviews</Link>
            <Link href="/upcoming" className="hover:text-[var(--km-text)]">Upcoming</Link>
            <Link href="/ott-this-week" className="hover:text-[var(--km-text)]">OTT Week</Link>
            <div className="group relative">
              <button
                type="button"
                className="flex items-center gap-1 py-1 hover:text-[var(--km-text)] cursor-pointer"
              >
                Age Groups ▾
              </button>
              <div className="invisible absolute left-0 top-full w-44 rounded-xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-1.5 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                {AGE_NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-lg px-3 py-1.5 text-xs text-[var(--km-text-muted)] hover:bg-[var(--km-bg-muted)] hover:text-[var(--km-text)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearch} className="hidden sm:block" role="search">
            <label htmlFor="nav-search" className="sr-only">Search movies</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--km-text-subtle)]" aria-hidden="true" />
              <input
                id="nav-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies, languages..."
                className="w-48 rounded-full border border-[var(--km-border)] bg-[var(--km-bg-elevated)] py-1.5 pl-9 pr-3 text-sm text-[var(--km-text)] placeholder:text-[var(--km-text-subtle)] focus:border-[var(--km-accent)] focus:outline-none md:w-64"
              />
            </div>
          </form>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--km-border)] bg-[var(--km-bg-elevated)] text-[var(--km-text-muted)] hover:text-[var(--km-text)] cursor-pointer"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/admin"
            className="hidden items-center gap-1.5 rounded-full border border-[var(--km-border)] px-3 py-1.5 text-xs font-medium text-[var(--km-text-muted)] hover:text-[var(--km-text)] md:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--km-accent)]" aria-hidden="true" />
            Admin
          </Link>

          <Link
            href="/profile"
            className="hidden items-center gap-1.5 rounded-full bg-[var(--km-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--km-accent-contrast)] hover:brightness-110 sm:inline-flex"
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            My Lists
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--km-border)] text-[var(--km-text)] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--km-border)] bg-[var(--km-bg-elevated)] px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4" role="search">
            <label htmlFor="mobile-nav-search" className="sr-only">Search movies</label>
            <div className="flex gap-2">
              <input
                id="mobile-nav-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies, genres, languages..."
                className="w-full rounded-xl border border-[var(--km-border)] bg-[var(--km-bg)] px-3 py-2 text-sm text-[var(--km-text)]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[var(--km-accent)] px-4 py-2 text-xs font-semibold text-[var(--km-accent-contrast)]"
              >
                Go
              </button>
            </div>
          </form>

          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link href="/browse" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2">Browse</Link>
            <Link href="/lists" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2">Best-Of Lists</Link>
            <Link href="/reviews" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2">Reviews Hub</Link>
            <Link href="/upcoming" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2">Upcoming</Link>
            <Link href="/ott-this-week" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2">OTT This Week</Link>
            <Link href="/profile" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2">My Lists & Taste</Link>
            <Link href="/login" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2">Login / Signup</Link>
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg bg-[var(--km-bg-muted)] px-3 py-2">Admin Panel</Link>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {AGE_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-[var(--km-border)] px-2.5 py-1 text-xs text-[var(--km-text-muted)]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
