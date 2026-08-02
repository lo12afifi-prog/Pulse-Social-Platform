import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--signal)] text-white hover:brightness-110 shadow-[0_10px_30px_-12px_rgba(255,77,109,0.7)]",
  secondary:
    "bg-[var(--ink)] text-[var(--paper)] hover:bg-[#1c2633]",
  ghost:
    "bg-transparent text-[var(--ink)] hover:bg-black/5 border border-black/10",
  danger:
    "bg-transparent text-[var(--signal)] hover:bg-[var(--signal)]/10 border border-[var(--signal)]/30",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold tracking-tight transition disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
