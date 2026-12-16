import React from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--text)] text-[var(--surface)] hover:opacity-90 border border-transparent",
  secondary:
    "bg-[var(--raised)] text-[var(--text)] hover:border-[var(--border-strong)] border border-[var(--border)]",
  ghost:
    "bg-transparent text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--raised)] border border-transparent",
  danger:
    "bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 text-[13px]",
  md: "min-h-[44px] px-4 py-2 text-sm",
  lg: "min-h-[48px] px-5 py-2.5 text-sm",
};

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "secondary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  ...props
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap shrink-0 cursor-pointer select-none transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] disabled:opacity-50 disabled:pointer-events-none ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
