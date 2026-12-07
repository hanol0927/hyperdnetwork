"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { buildAssetDefs } from "@/data/assets";
import { useAssetHidden, useAssetResolver, useData } from "@/components/site-data";
import { AssetImage } from "@/components/media";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

type Filter = "all" | "missing" | "done";

export function AssetInventory() {
  const resolve = useAssetResolver();
  const data = useData();
  const isHidden = useAssetHidden();
  const resolved = useMemo(() => buildAssetDefs(data).map((a) => ({ ...resolve(a.id, a.name)!, name: a.name })), [resolve, data]);
  const pages = useMemo(() => Array.from(new Set(resolved.map((a) => a.page))), [resolved]);
  const [filter, setFilter] = useState<Filter>("missing");
  const [page, setPage] = useState<string>("all");

  // 실제 파일(scan-assets.mjs가 만든 manifest) 기준으로 계산
  const total = resolved.length;
  const done = resolved.filter((a) => a.exists).length;
  const required = resolved.filter((a) => !a.optional);
  const requiredDone = required.filter((a) => a.exists).length;

  const rows = resolved.filter(
    (a) => (filter === "all" || (filter === "done" ? a.exists : !a.exists)) && (page === "all" || a.page === page),
  );

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { label: "전체 이미지 슬롯", value: done, of: total },
          { label: "필수 슬롯 (미등록 시 플레이스홀더 표시)", value: requiredDone, of: required.length },
        ].map((s) => (
          <div key={s.label} className="rounded-[12px] border border-line p-5">
            <p className="text-[13px] text-fg-3">{s.label}</p>
            <p className="mt-1 text-[22px] text-fg tabular">
              {s.value} <span className="text-[15px] text-fg-3">/ {s.of} 등록</span>
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-hover" role="progressbar" aria-valuemin={0} aria-valuemax={s.of} aria-valuenow={s.value} aria-label={s.label}>
              <div className="h-full rounded-full bg-brand-gradient" style={{ width: `${s.of ? (s.value / s.of) * 100 : 0}%` }} />
            </div>
            <p className="mt-2 text-[13px] text-fg-3 tabular">{s.of ? Math.round((s.value / s.of) * 100) : 0}%</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        {(
          [
            ["missing", `미등록 ${total - done}`],
            ["done", `등록 완료 ${done}`],
            ["all", `전체 ${total}`],
          ] as [Filter, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFilter(id)}
            aria-pressed={filter === id}
            className={cn(
              "h-9 rounded-[8px] px-3 text-[14px] transition-colors",
              filter === id ? "bg-primary-tint text-primary" : "text-fg-2 hover:bg-surface-hover",
            )}
          >
            {label}
          </button>
        ))}
        <select
          value={page}
          onChange={(e) => setPage(e.target.value)}
          aria-label="적용 페이지"
          className="ml-auto h-9 rounded-[8px] border border-line bg-surface px-3 text-[14px] text-fg"
        >
          <option value="all">모든 페이지</option>
          {pages.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 overflow-x-auto rounded-[12px] border border-line">
        <table className="w-full min-w-[860px] border-collapse text-left text-[13px]">
          <thead className="bg-bg-subtle text-fg-2">
            <tr>
              <th className="px-4 py-3">미리보기</th>
              <th className="px-4 py-3">이미지 ID / 용도</th>
              <th className="px-4 py-3">적용 페이지</th>
              <th className="px-4 py-3">권장 규격</th>
              <th className="px-4 py-3">파일 경로</th>
              <th className="px-4 py-3">상태</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-t border-line align-middle">
                <td className="px-4 py-3">
                  <div className="w-20">
                    <AssetImage id={a.id} name={a.name} compact sizes="160px" rounded="rounded-[8px]" />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="font-mono text-fg">{a.id}</p>
                  <p className="text-fg-3">{a.purpose}</p>
                </td>
                <td className="px-4 py-3 text-fg-2">{a.page}</td>
                <td className="px-4 py-3 text-fg-2 tabular">
                  {a.ratio === "auto" ? "원본 비율" : a.ratio.replace("/", ":")}
                  <br />
                  {a.size}
                </td>
                <td className="px-4 py-3 font-mono break-all text-fg-2">public{a.src}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col items-start gap-1">
                    {a.exists ? (
                      <Badge tone="success">
                        <CheckCircle2 className="size-3" aria-hidden /> 등록
                      </Badge>
                    ) : (
                      <Badge>
                        <Circle className="size-3" aria-hidden /> 미등록
                      </Badge>
                    )}
                    {a.optional && <span className="text-[12px] text-fg-3">선택</span>}
                    {isHidden(a.id) && <span className="text-[12px] text-warning">숨김</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
