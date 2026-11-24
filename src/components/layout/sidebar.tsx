"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import { ChevronDown } from "lucide-react";
import { navigation, findNav } from "@/data/navigation";
import { cn } from "@/lib/cn";

export function SidebarNav({ onNavigate, idPrefix = "side" }: { onNavigate?: () => void; idPrefix?: string }) {
  const pathname = usePathname();
  const active = findNav(pathname)?.href;
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  return (
    <nav aria-label="위키 문서" className="flex flex-col gap-5">
      {navigation.map((group) => {
        const isCollapsed = collapsed[group.id];
        const listId = `${idPrefix}-${group.id}`;
        return (
          <div key={group.id}>
            <button
              type="button"
              aria-expanded={!isCollapsed}
              aria-controls={listId}
              onClick={() => setCollapsed((c) => ({ ...c, [group.id]: !c[group.id] }))}
              className="group flex h-8 w-full items-center justify-between rounded-[6px] px-3 text-[12px] tracking-[0.02em] text-fg-2 transition-colors duration-150 hover:text-fg"
            >
              {group.title}
              <ChevronDown
                className={cn("size-3.5 transition-transform duration-200", isCollapsed && "-rotate-90")}
                aria-hidden
              />
            </button>
            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <m.ul
                  id={listId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-1 flex flex-col gap-0.5 overflow-hidden"
                >
                  {group.items.map((item) => {
                    const isActive = item.href === active;
                    const Icon = item.icon;
                    return (
                      <li key={item.href} className="relative">
                        {isActive && (
                          <m.span
                            layoutId={`${idPrefix}-active`}
                            className="absolute inset-0 rounded-[8px] bg-primary-tint"
                            transition={{ type: "spring", stiffness: 520, damping: 42 }}
                          />
                        )}
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "relative flex h-9 items-center gap-2.5 rounded-[8px] px-3 text-[14px] transition-colors duration-150",
                            isActive ? "text-primary" : "text-fg-2 hover:bg-surface-hover hover:text-fg",
                          )}
                        >
                          <Icon className={cn("size-4 shrink-0", isActive ? "text-primary" : "text-fg-3")} aria-hidden />
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </m.ul>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </nav>
  );
}
