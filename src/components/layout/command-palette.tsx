"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, m } from "motion/react";
import { CornerDownLeft, FileText, Search, SearchX } from "lucide-react";
import { buildSearchIndex, search, type SearchEntry } from "@/lib/search-index";
import { useSiteData } from "@/components/site-data";
import { flatNav } from "@/data/navigation";
import { Kbd } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

const SearchCtx = createContext<{ open: () => void }>({ open: () => {} });
export const useSearch = () => useContext(SearchCtx);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const value = useMemo(() => ({ open: () => setOpen(true) }), []);
  return (
    <SearchCtx.Provider value={value}>
      {children}
      <CommandPalette open={open} onOpenChange={setOpen} />
    </SearchCtx.Provider>
  );
}


function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const { data, apiSearch } = useSiteData();
  const searchIndex = useMemo(() => buildSearchIndex(data, apiSearch), [data, apiSearch]);
  const quickLinks = useMemo(() => searchIndex.filter((e) => e.kind === "페이지" && e.href !== "/"), [searchIndex]);
  const results = useMemo(() => (query.trim() ? search(searchIndex, query) : quickLinks), [query, searchIndex, quickLinks]);


  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = useCallback(
    (e: SearchEntry) => {
      onOpenChange(false);
      router.push(e.href);
    },
    [router, onOpenChange],
  );

  function onKeyDown(ev: React.KeyboardEvent) {
    if (!results.length) return;
    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (ev.key === "ArrowUp") {
      ev.preventDefault();
      setActive((a) => (a - 1 + results.length) % results.length);
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      const r = results[active];
      if (r) go(r);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence
        onExitComplete={() => {
          // 닫힘 애니메이션이 끝난 뒤 검색어를 초기화 (effect 동기화 대신 이벤트에서 처리)
          setQuery("");
          setActive(0);
        }}
      >
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="fixed inset-0 z-50 bg-[rgb(12_14_23/0.38)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined} onKeyDown={onKeyDown}>
              <m.div
                className="fixed top-[12vh] left-1/2 z-50 flex max-h-[72vh] w-[calc(100vw-24px)] max-w-[620px] flex-col overflow-hidden rounded-[14px] border border-line bg-surface shadow-[var(--shadow-pop)]"
                initial={{ opacity: 0, y: -8, scale: 0.98, x: "-50%" }}
                animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
                exit={{ opacity: 0, y: -6, scale: 0.98, x: "-50%" }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <Dialog.Title className="sr-only">위키 통합 검색</Dialog.Title>
                <div className="flex items-center gap-3 border-b border-line px-4">
                  <Search className="size-[18px] shrink-0 text-fg-3" aria-hidden />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActive(0);
                    }}
                    placeholder="규칙, 명령어, 아이템, 금지 기술, 콘텐츠 검색"
                    className="h-14 w-full bg-transparent text-[15px] text-fg outline-none"
                    role="combobox"
                    aria-expanded
                    aria-controls="search-results"
                    aria-activedescendant={results[active] ? `sr-${results[active].id}` : undefined}
                    aria-label="검색어"
                  />
                  <Kbd>ESC</Kbd>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto p-2">
                  {!query.trim() && <p className="px-3 pt-2 pb-1 text-[12px] text-fg-3">바로가기</p>}
                  {results.length ? (
                    <ul id="search-results" role="listbox" ref={listRef} aria-label="검색 결과">
                      {results.map((r, i) => {
                        const Icon = flatNav.find((n) => n.href === r.href)?.icon ?? FileText;
                        return (
                          <li
                            key={r.id}
                            id={`sr-${r.id}`}
                            role="option"
                            aria-selected={i === active}
                            data-index={i}
                            onMouseMove={() => setActive(i)}
                            onClick={() => go(r)}
                            className={cn(
                              "flex cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2.5 transition-colors duration-100",
                              i === active ? "bg-primary-tint" : "hover:bg-surface-hover",
                            )}
                          >
                            <Icon className={cn("size-4 shrink-0", i === active ? "text-primary" : "text-fg-3")} aria-hidden />
                            <div className="min-w-0 flex-1">
                              <p className={cn("truncate text-[14px] leading-6", i === active ? "text-primary" : "text-fg")}>{r.title}</p>
                              <p className="truncate text-[12px] leading-5 text-fg-3">{r.detail}</p>
                            </div>
                            <span className="shrink-0 text-[11px] text-fg-3">{r.kind}</span>
                            {i === active && <CornerDownLeft className="size-3.5 shrink-0 text-primary" aria-hidden />}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="flex flex-col items-center px-6 py-12 text-center">
                      <SearchX className="mb-3 size-6 text-fg-3" aria-hidden />
                      <p className="text-fg">&lsquo;{query}&rsquo;에 대한 결과가 없습니다</p>
                      <p className="mt-1 text-[13px] text-fg-3">다른 이름이나 짧은 단어로 검색해 보세요.</p>
                    </div>
                  )}
                </div>

                <div className="hidden items-center gap-4 border-t border-line px-4 py-2.5 text-[12px] text-fg-3 sm:flex">
                  <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> 이동</span>
                  <span className="flex items-center gap-1.5"><Kbd>Enter</Kbd> 열기</span>
                  <span className="ml-auto">{query.trim() ? `${results.length}개 결과` : `${searchIndex.length}개 항목 검색 가능`}</span>
                </div>
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
