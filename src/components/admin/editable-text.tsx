"use client";

import { useState } from "react";
import { Check, Loader2, Pencil, RotateCcw, X } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { useAdmin } from "./admin-context";
import { cn } from "@/lib/cn";

/**
 * 관리자 편집 모드에서 바로 고칠 수 있는 텍스트.
 * - value: 화면에 보일 현재 값 (덮어쓰기 > 원본)
 * - original: 원본 데이터 값 (되돌리기 기준)
 * - 비어 있으면 placeholder("정보 추가 예정")를 보여줍니다.
 */
export function EditableText({
  kind,
  id,
  field,
  label,
  value,
  original,
  placeholder = "정보 추가 예정",
  markdown = false,
  className,
}: {
  kind: "content" | "item";
  id: string;
  field: string;
  label: string;
  value: string | null | undefined;
  original: string | null | undefined;
  placeholder?: string;
  markdown?: boolean;
  className?: string;
}) {
  const { editing, reload } = useAdmin();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const overridden = (value ?? "") !== (original ?? "");

  async function save(next: string) {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/text", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, field, value: next }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "저장하지 못했습니다.");
      return;
    }
    setOpen(false);
    reload();
  }

  const display = value ? (
    markdown ? <Markdown source={value} /> : <span className="whitespace-pre-line">{value}</span>
  ) : (
    <span className="text-fg-3">{placeholder}</span>
  );

  if (!editing) return <div className={className}>{display}</div>;

  if (open)
    return (
      <div className={cn("rounded-[10px] border border-primary bg-surface p-3", className)}>
        <label className="mb-1.5 block text-[12px] text-fg-2">
          {label} 수정{markdown && " · ## 제목, - 목록, **굵게**, [링크](주소) 사용 가능"}
        </label>
        <textarea
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={markdown ? 8 : 3}
          className="w-full resize-y rounded-[8px] border border-line bg-bg px-3 py-2 text-[15px] leading-relaxed text-fg outline-none focus:border-primary"
        />
        {error && <p className="mt-1.5 text-[13px] text-danger">{error}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => save(draft)}
            className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-primary px-3 text-[13px] text-on-primary disabled:opacity-60"
          >
            {busy ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Check className="size-3.5" aria-hidden />}
            저장
          </button>
          <button type="button" onClick={() => setOpen(false)} className="inline-flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-[13px] text-fg-2 hover:bg-surface-hover">
            <X className="size-3.5" aria-hidden />
            취소
          </button>
          {overridden && (
            <button
              type="button"
              disabled={busy}
              onClick={() => save("")}
              className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-[8px] px-3 text-[13px] text-fg-2 hover:bg-surface-hover"
              title="관리자가 수정한 내용을 지우고 원본 데이터로 되돌립니다"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              원본으로 되돌리기
            </button>
          )}
        </div>
      </div>
    );

  return (
    <div className={cn("group relative -m-2 rounded-[10px] border border-dashed border-transparent p-2 hover:border-[color-mix(in_oklab,var(--primary)_45%,transparent)]", className)}>
      {display}
      <button
        type="button"
        onClick={() => {
          setDraft(value ?? "");
          setError(null);
          setOpen(true);
        }}
        className="mt-1.5 inline-flex h-7 items-center gap-1 rounded-[6px] bg-primary-tint px-2 text-[12px] text-primary"
        aria-label={`${label} 수정`}
      >
        <Pencil className="size-3" aria-hidden />
        {label} 수정
      </button>
    </div>
  );
}
