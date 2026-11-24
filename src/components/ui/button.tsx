"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m, type HTMLMotionProps } from "motion/react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

import { buttonClass, type Size, type Variant } from "./button-styles";

export { buttonClass };

export const Button = forwardRef<HTMLButtonElement, HTMLMotionProps<"button"> & { variant?: Variant; size?: Size }>(
  function Button({ variant = "secondary", size = "md", className, ...props }, ref) {
    return (
      <m.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.12 }}
        className={buttonClass(variant, size, className)}
        {...props}
      />
    );
  },
);

const MotionLink = m.create(Link);

export function ButtonLink({
  href,
  variant = "secondary",
  size = "md",
  className,
  children,
  external,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  if (external)
    return (
      <m.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.12 }}
        className={buttonClass(variant, size, className)}
      >
        {children}
      </m.a>
    );
  return (
    <MotionLink href={href} whileTap={{ scale: 0.97 }} transition={{ duration: 0.12 }} className={buttonClass(variant, size, className)}>
      {children}
    </MotionLink>
  );
}

export const IconButton = forwardRef<HTMLButtonElement, HTMLMotionProps<"button"> & { label: string }>(function IconButton(
  { label, className, children, ...props },
  ref,
) {
  return (
    <m.button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.92 }}
      transition={{ duration: 0.12 }}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-[8px] text-fg-2 transition-colors duration-150 hover:bg-surface-hover hover:text-fg",
        className,
      )}
      {...props}
    >
      {children}
    </m.button>
  );
});

export function CopyButton({ text, label, size = "md" }: { text: string; label: string; size?: "sm" | "md" }) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // 언마운트 시 타이머 해제
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // 클립보드 API를 쓸 수 없는 환경(비보안 컨텍스트) 대비
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 1600);
  }

  return (
    <span className="relative inline-flex">
      <IconButton
        label={label}
        onClick={copy}
        className={cn(size === "sm" && "size-7 rounded-[6px]", done && "text-success hover:text-success")}
      >
        {done ? <Check className={size === "sm" ? "size-3.5" : "size-4"} aria-hidden /> : <Copy className={size === "sm" ? "size-3.5" : "size-4"} aria-hidden />}
      </IconButton>
      <AnimatePresence>
        {done && (
          <m.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute right-0 bottom-full z-10 mb-1.5 rounded-[6px] bg-fg px-2 py-1 font-mono text-[12px] whitespace-nowrap text-bg"
          >
            복사됨 · {text.endsWith(" ") ? `${text.trimEnd()}␣` : text}
          </m.span>
        )}
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {done ? `${text.trim()} 이(가) 클립보드에 복사되었습니다` : ""}
      </span>
    </span>
  );
}
