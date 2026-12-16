import React from "react";

export type BadgeVariant = "neutral" | "success" | "warning" | "critical" | "info";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  dotPulse?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string; border: string; dot: string }> = {
  neutral: {
    bg: "bg-[var(--raised)]",
    text: "text-[var(--muted)]",
    border: "border-[var(--border)]",
    dot: "bg-[var(--muted)]",
  },
  success: {
    bg: "bg-[var(--success-soft)]",
    text: "text-[var(--success-text)]",
    border: "border-[var(--success-border)]",
    dot: "bg-[var(--success)]",
  },
  warning: {
    bg: "bg-[var(--warning-soft)]",
    text: "text-[var(--warning-text)]",
    border: "border-[var(--warning-border)]",
    dot: "bg-[var(--warning)]",
  },
  critical: {
    bg: "bg-[var(--accent-soft)]",
    text: "text-[var(--accent)]",
    border: "border-[var(--accent-border)]",
    dot: "bg-[var(--accent)]",
  },
  info: {
    bg: "bg-[var(--info-soft)]",
    text: "text-[var(--info-text)]",
    border: "border-[var(--info-border)]",
    dot: "bg-[var(--info)]",
  },
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "neutral",
  dot = false,
  dotPulse = false,
  className = "",
}) => {
  const styles = variantStyles[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border leading-none whitespace-nowrap ${styles.bg} ${styles.text} ${styles.border} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${styles.dot} ${
            dotPulse ? "animate-pulse" : ""
          }`}
          aria-hidden="true"
        />
      )}
      <span>{children}</span>
    </span>
  );
};
