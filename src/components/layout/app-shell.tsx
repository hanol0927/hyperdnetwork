"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, LazyMotion, MotionConfig, m } from "motion/react";
import { Languages, Menu, Search, X } from "lucide-react";
import { SearchProvider, useSearch } from "./command-palette";
import { SidebarNav } from "./sidebar";
import { ThemeToggle } from "./theme";
import { IconButton } from "@/components/ui/button";
import { Kbd } from "@/components/ui/primitives";
import { BackToTop } from "./back-to-top";
import { SiteDataProvider } from "@/components/site-data";
import { AdminProvider } from "@/components/admin/admin-context";
import { AdminBar } from "@/components/admin/admin-bar";
import type { PublicSiteData } from "@/lib/store/types";
import { useClientValue } from "@/lib/use-client-value";

// Motion 기능 번들은 첫 렌더 이후 비동기로 불러옵니다 (초기 JS 감소).
const loadMotionFeatures = () => import("@/lib/motion-features").then((r) => r.default);

const isApplePlatform = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className="flex shrink-0 items-center gap-2.5 rounded-[8px] pr-2" aria-label="하이퍼드 네트워크 위키 홈">
      <span className="size-9 overflow-hidden rounded-[9px] border border-line bg-surface">
        <Image src="/images/brand/logo.png" alt="" width={36} height={36} className="size-full object-cover" />
      </span>
      <span className="flex items-center gap-2">
        <span className="text-[15px] tracking-[-0.01em] text-fg">HYPERD NETWORK</span>
        <span className="hidden rounded-[5px] bg-primary-tint px-1.5 py-[3px] text-[11px] leading-none text-primary min-[400px]:inline">WIKI</span>
      </span>
    </Link>
  );
}

function SearchTrigger() {
  const { open } = useSearch();
  // 서버에서는 "Ctrl", 브라우저에서 macOS/iOS면 "⌘" (hydration 안전)
  const mac = useClientValue(isApplePlatform, false);
  return (
    <>
      <button
        type="button"
        onClick={open}
        className="hidden h-10 w-full max-w-[420px] items-center gap-2.5 rounded-[10px] border border-line bg-bg-subtle px-3 text-[14px] text-fg-2 transition-colors duration-150 hover:border-[color-mix(in_oklab,var(--primary)_35%,var(--border))] hover:text-fg-2 md:flex"
        aria-label="위키 검색 열기"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 text-left">위키 검색</span>
        <span className="flex items-center gap-1">
          <Kbd>{mac ? "⌘" : "Ctrl"}</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>
      <IconButton label="위키 검색" onClick={open} className="md:hidden">
        <Search className="size-[18px]" aria-hidden />
      </IconButton>
    </>
  );
}

function MobileNav() {
  // 링크를 누르면 onNavigate/onClick 으로 직접 닫습니다 (경로 변화를 effect로 감시하지 않음).
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <IconButton label="메뉴 열기" className="lg:hidden">
          <Menu className="size-5" aria-hidden />
        </IconButton>
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="fixed inset-0 z-50 bg-[rgb(12_14_23/0.4)] lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <m.div
                className="fixed inset-y-0 left-0 z-50 flex w-[min(300px,86vw)] flex-col border-r border-line bg-sidebar lg:hidden"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <Dialog.Title className="sr-only">위키 메뉴</Dialog.Title>
                <div className="flex h-16 items-center justify-between border-b border-line px-4">
                  <Brand onClick={close} />
                  <Dialog.Close asChild>
                    <IconButton label="메뉴 닫기">
                      <X className="size-5" aria-hidden />
                    </IconButton>
                  </Dialog.Close>
                </div>
                <div className="flex-1 overflow-y-auto px-3 py-5">
                  <SidebarNav idPrefix="mobile" onNavigate={close} />
                </div>
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export function AppShell({ children, siteData }: { children: React.ReactNode; siteData: PublicSiteData }) {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">
        <SiteDataProvider value={siteData}>
          <AdminProvider>
            <SearchProvider>
              <a
                href="#main"
                className="fixed top-2 left-2 z-[60] -translate-y-16 rounded-[8px] bg-primary px-4 py-2 text-[14px] text-on-primary transition-transform focus:translate-y-0"
              >
                본문으로 건너뛰기
              </a>
              <header className="fixed inset-x-0 top-0 z-40 h-[var(--header-h)] border-b border-line bg-[color-mix(in_oklab,var(--bg)_92%,transparent)] backdrop-blur-[10px]">
                <div className="mx-auto flex h-full max-w-[1600px] items-center gap-1.5 px-2 sm:gap-3 sm:px-5">
                  <MobileNav />
                  <Brand />
                  <div className="flex min-w-0 flex-1 justify-end px-0 md:justify-center md:px-2">
                    <SearchTrigger />
                  </div>
                  <span
                    className="hidden h-9 items-center gap-1.5 rounded-[8px] px-2.5 text-[13px] text-fg-2 sm:flex"
                    title="현재 언어: 한국어"
                    lang="ko"
                  >
                    <Languages className="size-4 text-fg-3" aria-hidden />
                    한국어
                  </span>
                  <ThemeToggle />
                </div>
              </header>

              <div className="mx-auto flex max-w-[1600px] pt-[var(--header-h)]">
                <aside aria-label="문서 탐색" className="sticky top-[var(--header-h)] hidden h-[calc(100dvh-var(--header-h))] w-[var(--sidebar-w)] shrink-0 overflow-y-auto border-r border-line bg-sidebar px-3 py-6 lg:block">
                  <SidebarNav />
                </aside>
                <div className="min-w-0 flex-1">{children}</div>
              </div>
              <BackToTop />
              <AdminBar />
            </SearchProvider>
          </AdminProvider>
        </SiteDataProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
