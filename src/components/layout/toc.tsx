"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, m } from "motion/react";
import { ChevronDown, ListTree } from "lucide-react";
import { cn } from "@/lib/cn";

type Heading = { id: string; text: string };
type TocState = { headings: Heading[]; active: string | null };

/**
 * 목차 상태는 DOM(본문 h2[data-toc])과 스크롤 위치에서 파생되는 "외부 상태"입니다.
 * effect에서 setState로 복사하지 않고 useSyncExternalStore로 직접 구독합니다.
 *  - 스크롤/리사이즈: 활성 섹션 갱신
 *  - MutationObserver(childList): 페이지 이동·탭 전환으로 제목이 바뀌면 갱신
 * 구독 해제 시 모든 리스너와 옵저버를 정리합니다.
 */
function subscribe(cb: () => void) {
  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(cb);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  const mo = new MutationObserver(schedule);
  mo.observe(document.body, { childList: true, subtree: true });
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    mo.disconnect();
  };
}

/** 스냅샷은 문자열(원시값)로 반환해 값이 같으면 리렌더링되지 않도록 합니다. */
function getSnapshot(): string {
  const els = Array.from(document.querySelectorAll<HTMLElement>("main h2[data-toc]"));
  if (!els.length) return "";
  // 화면 상단 30% 지점을 지난 마지막 제목을 활성 섹션으로 표시
  const line = window.innerHeight * 0.3;
  let active = els[0].id;
  for (const el of els) if (el.getBoundingClientRect().top <= line) active = el.id;
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = els[els.length - 1].id;
  return JSON.stringify({ headings: els.map((el) => ({ id: el.id, text: el.textContent ?? "" })), active });
}

const EMPTY: TocState = { headings: [], active: null };

function useHeadings(): TocState {
  const snap = useSyncExternalStore(subscribe, getSnapshot, () => "");
  return useMemo(() => (snap ? (JSON.parse(snap) as TocState) : EMPTY), [snap]);
}

function jump(e: React.MouseEvent, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}

export function Toc() {
  const { headings, active } = useHeadings();
  if (headings.length < 2) return null;
  return (
    <nav aria-label="이 페이지의 목차" className="text-[13px]">
      <p className="mb-3 flex items-center gap-2 text-fg-3">
        <ListTree className="size-4" aria-hidden />
        이 페이지
      </p>
      <ul className="relative flex flex-col border-l border-line">
        {headings.map((h) => {
          const on = h.id === active;
          return (
            <li key={h.id} className="relative">
              {on && (
                <m.span
                  layoutId="toc-active"
                  className="absolute top-0 -left-px h-full w-[2px] rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <a
                href={`#${h.id}`}
                onClick={(e) => jump(e, h.id)}
                aria-current={on ? "location" : undefined}
                className={cn(
                  "block py-1.5 pl-4 leading-5 transition-colors duration-150",
                  on ? "text-primary" : "text-fg-3 hover:text-fg",
                )}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** 모바일·태블릿용 접이식 목차 */
export function MobileToc() {
  const { headings, active } = useHeadings();
  const [open, setOpen] = useState(false);
  if (headings.length < 2) return null;
  const current = headings.find((h) => h.id === active)?.text;
  return (
    <div className="mb-8 rounded-[10px] border border-line bg-bg-subtle xl:hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-full items-center gap-2 px-4 text-[14px] text-fg-2"
      >
        <ListTree className="size-4 text-fg-3" aria-hidden />
        목차
        {current && <span className="ml-1 truncate text-fg-2">· {current}</span>}
        <ChevronDown className={cn("ml-auto size-4 shrink-0 transition-transform duration-200", open && "rotate-180")} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <m.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden px-2 pb-2"
          >
            {headings.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  onClick={(e) => {
                    jump(e, h.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "block rounded-[6px] px-3 py-2 text-[14px]",
                    h.id === active ? "bg-primary-tint text-primary" : "text-fg-2 hover:bg-surface-hover",
                  )}
                >
                  {h.text}
                </a>
              </li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
