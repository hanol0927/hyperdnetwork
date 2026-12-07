"use client";

import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { AlertTriangle, LayoutDashboard, LogOut, PenSquare, ShieldCheck } from "lucide-react";
import { useAdmin } from "./admin-context";
import { cn } from "@/lib/cn";

/** 로그인한 관리자에게만 보이는 하단 도구 막대 */
export function AdminBar() {
  const { isAdmin, session, editing, setEditing, logout } = useAdmin();
  const noStorage = session?.storage === "none";

  return (
    <AnimatePresence>
      {isAdmin && (
        <m.div
          role="toolbar"
          aria-label="관리자 도구"
          initial={{ opacity: 0, y: 16, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: 16, x: "-50%" }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 left-1/2 z-40 flex max-w-[calc(100vw-24px)] items-center gap-1 overflow-x-auto rounded-[12px] border border-line bg-surface p-1.5 shadow-[var(--shadow-pop)]"
        >
          <span className="flex shrink-0 items-center gap-1.5 px-2 text-[13px] text-primary">
            <ShieldCheck className="size-4" aria-hidden />
            <span className="hidden sm:inline">관리자</span>
          </span>
          {noStorage && (
            <Link
              href="/admin"
              className="flex shrink-0 items-center gap-1 rounded-[8px] px-2 py-1.5 text-[12px] text-warning hover:bg-surface-hover"
              title="저장소가 연결되지 않아 저장할 수 없습니다"
            >
              <AlertTriangle className="size-3.5" aria-hidden />
              저장소 미연결
            </Link>
          )}
          <button
            type="button"
            role="switch"
            aria-checked={editing}
            onClick={() => setEditing(!editing)}
            className="flex h-9 shrink-0 items-center gap-2 rounded-[8px] px-2.5 text-[13px] text-fg-2 hover:bg-surface-hover"
          >
            <span className={cn("relative block h-5 w-9 shrink-0 rounded-full transition-colors duration-150", editing ? "bg-primary" : "bg-line")}>
              <span className={cn("absolute top-0.5 left-0 size-4 rounded-full bg-white shadow transition-transform duration-150", editing ? "translate-x-[18px]" : "translate-x-0.5")} />
            </span>
            편집 모드
          </button>
          <span className="mx-0.5 h-5 w-px shrink-0 bg-line" aria-hidden />
          <Link href="/patch-notes#write" className="flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] px-2.5 text-[13px] text-fg-2 hover:bg-surface-hover hover:text-fg">
            <PenSquare className="size-4" aria-hidden />
            <span className="hidden sm:inline">패치노트 작성</span>
          </Link>
          <Link href="/admin" className="flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] px-2.5 text-[13px] text-fg-2 hover:bg-surface-hover hover:text-fg">
            <LayoutDashboard className="size-4" aria-hidden />
            <span className="hidden sm:inline">대시보드</span>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] px-2.5 text-[13px] text-fg-2 hover:bg-surface-hover hover:text-danger"
            aria-label="관리자 로그아웃"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
