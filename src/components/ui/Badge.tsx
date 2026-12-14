import type { ReactNode } from "react";

interface BadgeProps {
  tone?: "neutral" | "gold" | "crimson" | "emerald" | "info" | "kids" | "violet" | "teal" | "orange" | "indigo" | "cyan";
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", children, className = "" }: BadgeProps) {
  const styles = {
    neutral: "bg-[var(--km-bg-muted)] text-[var(--km-text-muted)] border-[var(--km-border)]",
    gold: "bg-[rgba(229,169,60,0.16)] text-[var(--km-accent)] border-[var(--km-border-strong)]",
    crimson: "bg-[var(--km-secondary-soft)] text-[var(--km-secondary)] border-[rgba(217,59,78,0.35)]",
    emerald: "bg-[var(--km-emerald-soft)] text-[var(--km-emerald)] border-emerald-500/35",
    info: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    kids: "bg-amber-500/15 text-amber-400 border-amber-500/35",
    violet: "bg-violet-500/15 text-violet-400 border-violet-500/35",
    teal: "bg-[var(--km-teal-soft)] text-[var(--km-teal)] border-teal-500/35",
    orange: "bg-[var(--km-orange-soft)] text-[var(--km-orange)] border-orange-500/35",
    indigo: "bg-[var(--km-indigo-soft)] text-[var(--km-indigo)] border-indigo-500/35",
    cyan: "bg-[var(--km-cyan-soft)] text-[var(--km-cyan)] border-cyan-500/35",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-tight ${styles[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
