import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "warning" | "glass" | "amber";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 focus-visible:outline-brand-600",
  secondary:
    "bg-brand-50 text-brand-700 hover:bg-brand-100 focus-visible:outline-brand-600",
  ghost:
    "bg-transparent text-neutral-500 hover:bg-neutral-100 focus-visible:outline-brand-600",
  danger:
    "bg-danger-600 text-white hover:bg-danger-700 focus-visible:outline-danger-600",
  warning:
    "bg-warning-600 font-bold text-white hover:bg-warning-700 focus-visible:outline-amber-300",
  glass:
    "border border-white/25 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-amber-300",
  amber:
    "bg-amber-400 font-bold text-brand-900 hover:bg-amber-300 focus-visible:outline-amber-300",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-5 text-base",
};

type Shape = "control" | "full";

export type TautanTombolProps = ComponentProps<typeof Link> & {
  variant?: Variant;
  size?: Size;
  shape?: Shape;
};

export function TautanTombol({
  variant = "primary",
  size = "md",
  shape = "control",
  className = "",
  ...props
}: TautanTombolProps) {
  return (
    <Link
      className={`inline-flex items-center justify-center gap-2 ${
        shape === "full" ? "rounded-full" : "rounded-control"
      } font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
