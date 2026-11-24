"use client";

import { m } from "motion/react";

/** 페이지 전환 — 짧은 페이드 + 6px 이동 (260ms) */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <m.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </m.div>
  );
}
