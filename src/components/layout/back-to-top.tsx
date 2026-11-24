"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 640);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <m.button
          type="button"
          aria-label="맨 위로 이동"
          title="맨 위로 이동"
          onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.18 }}
          className="fixed right-4 bottom-4 z-30 inline-flex size-11 items-center justify-center rounded-[10px] border border-line bg-surface text-fg-2 shadow-[var(--shadow-pop)] transition-colors hover:text-primary sm:right-6 sm:bottom-6"
        >
          <ArrowUp className="size-[18px]" aria-hidden />
        </m.button>
      )}
    </AnimatePresence>
  );
}
