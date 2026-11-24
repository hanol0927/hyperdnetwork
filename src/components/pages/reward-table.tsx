"use client";

import { useMemo, useState } from "react";
import { RefreshCw, Search, SearchX } from "lucide-react";
import type { RewardSheetKey, RewardTier } from "@/lib/sheets";
import { EmptyState } from "@/components/ui/primitives";

function Mark({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-[color-mix(in_oklab,var(--brand-300)_35%,transparent)] px-0.5 text-fg">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function RewardTable({ tiers, source }: { sheet: RewardSheetKey; tiers: RewardTier[]; source: "live" | "snapshot" }) {
  const [q, setQ] = useState("");
  const query = q.trim();

  const rows = useMemo(
    () =>
      tiers
        .map((t) => {
          const labelHit = !query || t.label.includes(query);
          const hits = labelHit ? t.rewards : t.rewards.filter((r) => r.includes(query));
          return { ...t, shown: hits };
        })
        .filter((t) => t.shown.length || (!query && t.rewards.length === 0)),
    [tiers, query],
  );

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-end">
        <label className="relative flex h-10 w-full items-center rounded-[10px] border border-line bg-surface focus-within:border-primary lg:w-[300px]">
          <Search className="ml-3 size-4 shrink-0 text-fg-3" aria-hidden />
          <span className="sr-only">보상 검색</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="보상 또는 달성률 검색 (예: 마스터볼)"
            className="h-full w-full bg-transparent px-3 text-[14px] text-fg outline-none"
          />
        </label>
      </div>

      {rows.length ? (
        <div className="overflow-hidden rounded-[12px] border border-line">
          <table className="w-full border-collapse text-left">
            <thead className="bg-bg-subtle text-[13px] text-fg-2">
              <tr>
                <th scope="col" className="w-[38%] px-4 py-3 sm:w-[30%] sm:px-5">달성 조건</th>
                <th scope="col" className="px-4 py-3 sm:px-5">보상</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => {
                const pct = Number(t.label.match(/(\d+(?:\.\d+)?)\s*%/)?.[1]);
                return (
                  <tr key={t.label} className="border-t border-line align-top">
                    <th scope="row" className="px-4 py-4 sm:px-5">
                      <div className="flex items-center gap-3">
                        <div className="min-w-0">
                          <span className="block text-[15px] text-fg">
                            <Mark text={t.label} q={query} />
                          </span>
                          {Number.isFinite(pct) && (
                            <span className="mt-2 block h-1.5 w-full max-w-[140px] overflow-hidden rounded-full bg-surface-hover" aria-hidden>
                              <span className="block h-full rounded-full bg-brand-gradient" style={{ width: `${Math.min(100, pct)}%`, backgroundSize: `${(100 / Math.max(pct, 1)) * 100}% 100%` }} />
                            </span>
                          )}
                        </div>
                      </div>
                    </th>
                    <td className="px-4 py-4 sm:px-5">
                      {t.shown.length ? (
                        <ul className="flex flex-wrap gap-1.5">
                          {t.shown.map((r, i) => (
                            <li key={`${r}-${i}`} className="rounded-[6px] border border-line bg-surface px-2 py-0.5 text-[14px] leading-6 text-fg">
                              <Mark text={r} q={query} />
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-[14px] text-fg-3">정보 추가 예정</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={SearchX} title={`'${query}'이(가) 포함된 보상이 없습니다`}>
          다른 이름으로 검색하거나 다른 카테고리를 확인해 보세요.
        </EmptyState>
      )}

      <p className="mt-3 flex items-center gap-1.5 text-[13px] text-fg-3">
        <RefreshCw className="size-3.5" aria-hidden />
        {source === "live" ? "Google Sheets 원본과 연동되어 10분마다 갱신됩니다." : "저장된 데이터를 표시하고 있습니다."}
      </p>
    </div>
  );
}
