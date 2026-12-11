import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

  const variants = {
    primary:
      "bg-[var(--km-accent)] text-[var(--km-accent-contrast)] hover:brightness-110 shadow-sm",
    secondary:
      "bg-[var(--km-bg-muted)] text-[var(--km-text)] border border-[var(--km-border)] hover:border-[var(--km-border-strong)]",
    ghost:
      "bg-transparent text-[var(--km-text-muted)] hover:text-[var(--km-text)] hover:bg-[var(--km-bg-muted)]",
    danger:
      "bg-[var(--km-secondary)] text-white hover:brightness-110",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
