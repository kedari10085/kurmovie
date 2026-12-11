"use client";

import { useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { SponsoredPromotion } from "@/types/kurmovie";

export function SponsoredSpotlight({ promotion }: { promotion: SponsoredPromotion }) {
  useEffect(() => {
    fetch("/api/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: promotion.id, type: "impression" }),
    }).catch(() => {});
  }, [promotion.id]);

  function handleClick() {
    fetch("/api/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: promotion.id, type: "click" }),
    }).catch(() => {});
  }

  return (
    <aside
      aria-label="Sponsored spotlight"
      className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-elevated)] p-4 sm:p-5"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="info">Sponsored</Badge>
            <span className="text-xs text-[var(--km-text-subtle)]">
              Paid spotlight · Separate from editorial KurScore reviews
            </span>
          </div>
          <h3 className="text-base font-bold text-[var(--km-text)]">{promotion.title}</h3>
          {promotion.subtitle && (
            <p className="text-xs text-[var(--km-text-muted)]">{promotion.subtitle}</p>
          )}
          {promotion.is_affiliate && (
            <p className="text-[11px] text-[var(--km-text-subtle)]">
              Affiliate disclosure: KurMovie may earn a commission from partner links at no cost to you.
            </p>
          )}
        </div>

        <a
          href={promotion.target_url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={handleClick}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--km-bg-muted)] px-4 py-2 text-xs font-semibold text-[var(--km-text)] border border-[var(--km-border)] hover:border-[var(--km-border-strong)]"
        >
          Visit Partner
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
