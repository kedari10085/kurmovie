interface KurScoreRingProps {
  score: number | null;
  size?: "sm" | "md" | "lg";
  label?: string;
}

export function KurScoreRing({ score, size = "md", label = "KurScore" }: KurScoreRingProps) {
  const dims = size === "sm" ? 44 : size === "lg" ? 72 : 56;
  const stroke = size === "sm" ? 4 : 5;
  const radius = (dims - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = score !== null ? Math.min(1, Math.max(0, score / 10)) : 0;
  const dashOffset = circumference * (1 - pct);

  return (
    <div className="inline-flex items-center gap-2.5" aria-label={`${label}: ${score !== null ? `${score} out of 10` : "Unrated"}`}>
      <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: dims, height: dims }}>
        <svg width={dims} height={dims} className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle
            cx={dims / 2}
            cy={dims / 2}
            r={radius}
            fill="none"
            stroke="var(--km-border)"
            strokeWidth={stroke}
          />
          {score !== null && (
            <circle
              cx={dims / 2}
              cy={dims / 2}
              r={radius}
              fill="none"
              stroke="var(--km-accent)"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          )}
        </svg>
        <span className={`relative z-10 font-bold text-[var(--km-text)] ${size === "sm" ? "text-xs" : size === "lg" ? "text-lg" : "text-sm"}`}>
          {score !== null ? score.toFixed(1) : "—"}
        </span>
      </div>
      {size !== "sm" && (
        <div className="leading-tight">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--km-accent)]">
            {label}
          </div>
          <div className="text-[11px] text-[var(--km-text-subtle)]">
            {score !== null ? "Editorial / 10" : "Not scored"}
          </div>
        </div>
      )}
    </div>
  );
}
