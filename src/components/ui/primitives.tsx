import type { ComponentProps, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from "lucide-react";
import { cn } from "@/lib/cn";

/* ───────── Badge ───────── */
type BadgeTone = "neutral" | "primary" | "danger" | "success" | "warning" | "mint";
const badgeTone: Record<BadgeTone, string> = {
  neutral: "bg-surface-hover text-fg-2 border-line",
  primary: "bg-primary-tint text-primary border-transparent",
  danger: "bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] text-danger border-transparent",
  success: "bg-[color-mix(in_oklab,var(--success)_7%,transparent)] text-success border-transparent",
  warning: "bg-[color-mix(in_oklab,var(--warning)_6%,transparent)] text-warning border-transparent",
  mint: "bg-mint-tint text-fg-2 border-transparent",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-[6px] border px-2 text-[12px] leading-none whitespace-nowrap",
        badgeTone[tone],
        className,
      )}
      {...props}
    />
  );
}

/* ───────── Callout ───────── */
type CalloutTone = "info" | "warning" | "danger" | "success";
const calloutIcon: Record<CalloutTone, LucideIcon> = {
  info: Info,
  warning: AlertTriangle,
  danger: OctagonAlert,
  success: CheckCircle2,
};
const calloutStyle: Record<CalloutTone, string> = {
  info: "bg-primary-tint border-[color-mix(in_oklab,var(--primary)_22%,transparent)] [--ci:var(--primary)]",
  warning: "bg-[color-mix(in_oklab,var(--warning)_7%,var(--surface))] border-[color-mix(in_oklab,var(--warning)_28%,transparent)] [--ci:var(--warning)]",
  danger: "bg-[color-mix(in_oklab,var(--danger)_6%,var(--surface))] border-[color-mix(in_oklab,var(--danger)_25%,transparent)] [--ci:var(--danger)]",
  success: "bg-[color-mix(in_oklab,var(--success)_6%,var(--surface))] border-[color-mix(in_oklab,var(--success)_25%,transparent)] [--ci:var(--success)]",
};

export function Callout({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: CalloutTone;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const Icon = calloutIcon[tone];
  return (
    <div role={tone === "danger" || tone === "warning" ? "note" : undefined} className={cn("flex gap-3 rounded-[12px] border p-4 md:p-5", calloutStyle[tone], className)}>
      <Icon className="mt-[3px] size-[18px] shrink-0 text-[var(--ci)]" aria-hidden />
      <div className="min-w-0 flex-1 text-[15px] text-fg">
        {title && <p className="mb-1.5 text-fg">{title}</p>}
        <div className="text-fg-2">{children}</div>
      </div>
    </div>
  );
}

/* ───────── Section (자동 목차 대상) ───────── */
export function Section({
  id,
  title,
  description,
  children,
  className,
  actions,
}: {
  id: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`} className={cn("scroll-mt-24 pt-12 first:pt-0", className)}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} data-toc className="scroll-mt-24 text-[22px] leading-snug tracking-[-0.01em] text-fg md:text-[24px]">
            <span id={`${id}-title`}>{title}</span>
          </h2>
          {description && <p className="mt-1.5 text-[15px] text-fg-3">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

/* ───────── 정보 추가 예정 ───────── */
export function Pending({ className }: { className?: string }) {
  return <span className={cn("text-fg-3", className)}>정보 추가 예정</span>;
}

/* ───────── Key (키보드 표기) ───────── */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-[5px] border border-line bg-surface px-1.5 font-mono text-[11px] leading-none text-fg-3",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

/* ───────── Empty / Error ───────── */
export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-line px-6 py-12 text-center">
      <Icon className="mb-3 size-6 text-fg-3" aria-hidden />
      <p className="text-fg">{title}</p>
      {children && <div className="mt-1 text-[14px] text-fg-3">{children}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("animate-pulse rounded-[8px] bg-surface-hover", className)} />;
}
