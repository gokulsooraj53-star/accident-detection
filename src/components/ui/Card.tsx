import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "default" | "compact";
  raised?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = "",
  padding = "default",
  raised = false,
  ...props
}) => {
  const paddingClass =
    padding === "none"
      ? ""
      : padding === "compact"
      ? "p-4"
      : "p-4 sm:p-6";

  return (
    <div
      className={`${raised ? "resq-raised" : "resq-card"} ${paddingClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps {
  icon?: React.ReactNode;
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  right?: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  icon,
  eyebrow,
  title,
  description,
  right,
  className = "",
}) => {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${className}`}>
      <div className="flex items-start gap-3 min-w-0">
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-[var(--raised)] border border-[var(--border)] flex items-center justify-center shrink-0 text-[var(--muted)]">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted)] mb-1">
              {eyebrow}
            </p>
          )}
          <h3 className="text-base font-semibold text-[var(--text)] leading-snug">
            {title}
          </h3>
          {description && (
            <p className="text-[13px] text-[var(--muted)] mt-0.5 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
      {right && <div className="shrink-0 flex items-center gap-2">{right}</div>}
    </div>
  );
};
