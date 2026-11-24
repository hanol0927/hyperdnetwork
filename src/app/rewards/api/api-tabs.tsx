"use client";

import { useEffect, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { m } from "motion/react";
import { useLocationHash } from "@/lib/use-client-value";
import { cn } from "@/lib/cn";

const tabs = [
  { id: "player", label: "플레이어 API" },
  { id: "owner", label: "서버장 API" },
] as const;

export function ApiTabs({ player, owner, ownerAnchors }: { player: React.ReactNode; owner: React.ReactNode; ownerAnchors: string[] }) {
  // 탭은 URL 해시에서 파생됩니다 (#box-premium-hyper → 서버장 탭).
  // 사용자가 탭을 직접 고르면 그 해시에 대해서만 선택을 기억하고, 해시가 바뀌면 다시 해시를 따릅니다.
  const hash = useLocationHash();
  const fromHash = ownerAnchors.includes(hash) ? "owner" : "player";
  const [choice, setChoice] = useState<{ hash: string; value: string } | null>(null);
  const value = choice && choice.hash === hash ? choice.value : fromHash;
  const setValue = (v: string) => setChoice({ hash, value: v });

  // 해시 대상이 비활성 탭 안에 있어 브라우저 기본 앵커 이동이 실패하므로, 탭이 열린 뒤 위치를 맞춥니다.
  // (상태 변경 없이 DOM만 조작)
  useEffect(() => {
    if (!hash) return;
    const id = requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(id);
  }, [hash]);

  return (
    <Tabs.Root value={value} onValueChange={setValue}>
      <Tabs.List aria-label="API 보상 구분" className="mb-6 inline-flex gap-1 rounded-[10px] border border-line bg-bg-subtle p-1">
        {tabs.map((t) => (
          <Tabs.Trigger
            key={t.id}
            value={t.id}
            className={cn(
              "relative h-9 rounded-[7px] px-4 text-[14px] transition-colors duration-150",
              value === t.id ? "text-fg" : "text-fg-2 hover:text-fg",
            )}
          >
            {value === t.id && (
              <m.span
                layoutId="api-tab"
                className="absolute inset-0 rounded-[7px] border border-line bg-surface shadow-[0_1px_2px_rgb(23_26_43/0.06)]"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative">{t.label}</span>
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((t) => (
        <Tabs.Content key={t.id} value={t.id} className="outline-none">
          <m.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
            {t.id === "player" ? player : owner}
          </m.div>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
