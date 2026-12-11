import type { ReactNode } from "react";
import { Film } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] px-6 py-12 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--km-bg-muted)] text-[var(--km-accent)]">
        <Film className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-[var(--km-text)]">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--km-text-muted)]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-[var(--km-border)] bg-[var(--km-bg-card)] p-3">
      <div className="aspect-[2/3] w-full rounded-xl bg-[var(--km-bg-muted)]" />
      <div className="mt-3 h-4 w-3/4 rounded bg-[var(--km-bg-muted)]" />
      <div className="mt-2 h-3 w-1/2 rounded bg-[var(--km-bg-muted)]" />
    </div>
  );
}
