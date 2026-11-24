import { cn } from "@/lib/cn";

export type Variant = "primary" | "secondary" | "ghost";
export type Size = "sm" | "md";

const base =
  "inline-flex select-none items-center justify-center gap-2 rounded-[8px] whitespace-nowrap transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50";
const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-line bg-surface text-fg hover:bg-surface-hover",
  ghost: "text-fg-2 hover:bg-surface-hover hover:text-fg",
};
const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-[14px]",
};

export function buttonClass(variant: Variant = "secondary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

