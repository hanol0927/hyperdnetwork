"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { Search, SearchX, Users } from "lucide-react";
import { contentCategories, type ContentCategory } from "@/data/contents";
import { ContentThumbnail } from "@/components/media";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { useData } from "@/components/site-data";
import { DataEditButton } from "@/components/admin/data-editor";

type Filter = "all" | ContentCategory;

export function ContentsExplorer() {
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const { contents } = useData();

  const list = useMemo(
    () =>
      contents.filter(
        (c) =>
          (filter === "all" || c.category === filter) &&
          (!query || `${c.name} ${c.description} ${c.tags.join(" ")}`.toLowerCase().includes(query)),
      ),
    [filter, query, contents],
  );

  const tabs: { id: Filter; title: string; count: number }[] = [
    { id: "all", title: "전체", count: contents.length },
    ...contentCategories.map((c) => ({ id: c.id, title: c.title, count: contents.filter((x) => x.category === c.id).length })),
  ];

  const groups = contentCategories
    .map((cat) => ({ ...cat, items: list.filter((c) => c.category === cat.id) }))
    .filter((g) => g.items.length);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="콘텐츠 분류" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
          {tabs.map((t) => {
            const on = filter === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={on}
                onClick={() => setFilter(t.id)}
                className={cn(
                  "relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] px-3 text-[14px] transition-colors duration-150",
                  on ? "text-primary" : "text-fg-2 hover:bg-surface-hover hover:text-fg",
                )}
              >
                {on && <m.span layoutId="content-filter" className="absolute inset-0 rounded-[8px] bg-primary-tint" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                <span className="relative">{t.title}</span>
                <span className={cn("relative text-[12px] tabular", on ? "text-primary" : "text-fg-3")}>{t.count}</span>
              </button>
            );
          })}
        </div>
        <label className="relative flex h-10 w-full items-center rounded-[10px] border border-line bg-surface focus-within:border-primary lg:w-[280px]">
          <Search className="ml-3 size-4 shrink-0 text-fg-3" aria-hidden />
          <span className="sr-only">콘텐츠 검색</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="콘텐츠 검색" className="h-full w-full bg-transparent px-3 text-[14px] text-fg outline-none" />
        </label>
      </div>

      {groups.length ? (
        <div className="mt-8 flex flex-col gap-12">
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`cat-${g.id}`}>
              <h2 id={`cat-${g.id}`} className="mb-5 flex items-baseline gap-2 text-[22px] tracking-[-0.01em] text-fg">
                {g.title}
                <span className="text-[14px] text-fg-3 tabular">{g.items.length}</span>
              </h2>
              <m.ul layout className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout" initial={false}>
                  {g.items.map((c) => (
                    <m.li
                      key={c.id}
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      className="relative"
                    >
                      <DataEditButton dataset="contents" focusId={c.id} label="수정" title={`${c.name} 수정`} className="absolute top-2 right-2 z-10 shadow-[var(--shadow-pop)]" />
                      <Link href={`/contents/${c.id}`} className="group flex h-full flex-col">
                        <div className="overflow-hidden rounded-[12px]">
                          <div className="transition-transform duration-300 group-hover:scale-[1.02]">
                            <ContentThumbnail id={`content.${c.id}`} name={c.name} />
                          </div>
                        </div>
                        <h3 className="mt-3 text-[17px] text-fg transition-colors group-hover:text-primary">{c.name}</h3>
                        <p className="mt-1 text-[14px] leading-relaxed text-fg-2">{c.description}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {c.players.trim() && (
                            <Badge tone="mint">
                              <Users className="size-3" aria-hidden />
                              {c.players}
                            </Badge>
                          )}
                          {c.tags.map((t) => (
                            <Badge key={t} tone={["PvE", "PvP", "SOLO", "CO-OP"].includes(t) ? "primary" : "neutral"}>
                              {t}
                            </Badge>
                          ))}
                        </div>
                      </Link>
                    </m.li>
                  ))}
                </AnimatePresence>
              </m.ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState icon={SearchX} title="조건에 맞는 콘텐츠가 없습니다">
            검색어를 바꾸거나 다른 분류를 선택해 보세요.
          </EmptyState>
        </div>
      )}
    </div>
  );
}
