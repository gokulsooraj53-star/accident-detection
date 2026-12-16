import React from "react";

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  unit?: string;
  trend?: string;
  tone?: "default" | "critical" | "success" | "warning" | "info";
  className?: string;
}

const toneColor: Record<NonNullable<StatTileProps["tone"]>, string> = {
  default: "text-[var(--text)]",
  critical: "text-[var(--accent)]",
  success: "text-[var(--success-text)]",
  warning: "text-[var(--warning-text)]",
  info: "text-[var(--info-text)]",
};

export const StatTile: React.FC<StatTileProps> = ({
  label,
  value,
  unit,
  trend,
  tone = "default",
  className = "",
}) => {
  return (
    <div
      className={`p-4 rounded-xl bg-[var(--raised)] border border-[var(--border)] flex flex-col justify-between ${className}`}
    >
      <span className="text-xs font-medium text-[var(--muted)] block mb-1.5">
        {label}
      </span>
      <div className="flex items-baseline gap-1.5 flex-wrap">
        <span
          className={`text-2xl font-semibold font-mono tabular-nums tracking-tight ${toneColor[tone]}`}
        >
          {value}
        </span>
        {unit && (
          <span className="text-xs font-medium text-[var(--muted)]">
            {unit}
          </span>
        )}
      </div>
      {trend && (
        <span className="text-xs text-[var(--muted)] mt-1.5 block tabular-nums">
          {trend}
        </span>
      )}
    </div>
  );
};
