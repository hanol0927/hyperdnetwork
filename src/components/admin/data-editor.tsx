"use client";

import { useId, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, m } from "motion/react";
import { ArrowDown, ArrowUp, ChevronDown, Loader2, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { SCHEMAS, validateDataset, type Field, type OptionsSource } from "@/lib/data/schemas";
import type { DatasetKey, SiteDataSet } from "@/lib/data/types";
import { useSiteData } from "@/components/site-data";
import { useAdmin } from "./admin-context";
import { cn } from "@/lib/cn";

type Obj = Record<string, unknown>;

const inputCls =
  "w-full rounded-[8px] border border-line bg-bg px-3 text-[14px] text-fg outline-none transition-colors focus:border-primary";
const smallBtn =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-[7px] text-fg-2 transition-colors hover:bg-surface-hover hover:text-fg disabled:opacity-30 disabled:hover:bg-transparent";

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function options(o: OptionsSource, data: SiteDataSet) {
  return typeof o === "function" ? o(data) : o;
}

function RowControls({ i, n, onMove, onRemove, label }: { i: number; n: number; onMove: (d: number) => void; onRemove: () => void; label: string }) {
  return (
    <div className="flex shrink-0 items-center">
      <button type="button" className={smallBtn} disabled={i === 0} onClick={() => onMove(-1)} aria-label={`${label} 위로`}>
        <ArrowUp className="size-3.5" aria-hidden />
      </button>
      <button type="button" className={smallBtn} disabled={i === n - 1} onClick={() => onMove(1)} aria-label={`${label} 아래로`}>
        <ArrowDown className="size-3.5" aria-hidden />
      </button>
      <button type="button" className={cn(smallBtn, "hover:text-danger")} onClick={onRemove} aria-label={`${label} 삭제`}>
        <Trash2 className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}

function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-dashed border-line px-3 text-[13px] text-fg-2 transition-colors hover:border-primary hover:text-primary"
    >
      <Plus className="size-3.5" aria-hidden />
      {label} 추가
    </button>
  );
}

function StringList({ value, onChange, itemLabel, multiline }: { value: string[]; onChange: (v: string[]) => void; itemLabel: string; multiline?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      {value.map((v, i) => (
        <div key={i} className="flex items-start gap-1.5">
          <span className="w-6 shrink-0 pt-2 text-right text-[12px] text-fg-3 tabular">{i + 1}</span>
          {multiline ? (
            <textarea
              value={v}
              rows={2}
              onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
              className={cn(inputCls, "resize-y py-2 leading-relaxed")}
              aria-label={`${itemLabel} ${i + 1}`}
            />
          ) : (
            <input
              value={v}
              onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
              className={cn(inputCls, "h-9")}
              aria-label={`${itemLabel} ${i + 1}`}
            />
          )}
          <RowControls i={i} n={value.length} label={`${itemLabel} ${i + 1}`} onMove={(d) => onChange(move(value, i, d))} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
        </div>
      ))}
      <div>
        <AddButton label={itemLabel} onClick={() => onChange([...value, ""])} />
      </div>
    </div>
  );
}

function FieldInput({ field, value, onChange, data }: { field: Field; value: unknown; onChange: (v: unknown) => void; data: SiteDataSet }) {
  const id = useId();
  const label = (
    <label htmlFor={id} className="mb-1.5 block text-[13px] text-fg-2">
      {field.label}
      {"required" in field && field.required && <span className="text-danger"> *</span>}
    </label>
  );
  const help = field.help ? <p className="mt-1 text-[12px] text-fg-3">{field.help}</p> : null;

  switch (field.type) {
    case "text":
      return (
        <div>
          {label}
          <input id={id} value={String(value ?? "")} placeholder={field.placeholder} maxLength={field.max} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "h-10")} />
          {help}
        </div>
      );
    case "textarea":
      return (
        <div>
          {label}
          <textarea id={id} value={String(value ?? "")} placeholder={field.placeholder} maxLength={field.max} rows={3} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "resize-y py-2 leading-relaxed")} />
          {help}
        </div>
      );
    case "select":
      return (
        <div>
          {label}
          <select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "h-10")}>
            {(field.allowEmpty || !field.required) && <option value="">선택 안 함</option>}
            {options(field.options, data).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {help}
        </div>
      );
    case "boolean":
      return (
        <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-fg">
          <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-[var(--primary)]" />
          {field.label}
        </label>
      );
    case "number":
      return (
        <div>
          {label}
          <input
            id={id}
            type="number"
            inputMode="numeric"
            value={value === null || value === undefined ? "" : String(value)}
            onChange={(e) => onChange(e.target.value === "" ? (field.nullable ? null : 0) : Number(e.target.value))}
            className={cn(inputCls, "h-10 tabular")}
          />
          {help}
        </div>
      );
    case "strings":
      return (
        <div>
          <p className="mb-1.5 text-[13px] text-fg-2">{field.label}</p>
          <StringList value={(value as string[]) ?? []} onChange={onChange} itemLabel={field.itemLabel ?? "항목"} />
          {help}
        </div>
      );
    case "selects": {
      const list = (value as string[]) ?? [];
      const opts = options(field.options, data);
      return (
        <div>
          <p className="mb-1.5 text-[13px] text-fg-2">{field.label}</p>
          <div className="flex flex-col gap-2">
            {list.map((v, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="w-6 shrink-0 text-right text-[12px] text-fg-3 tabular">{i + 1}</span>
                <select value={v} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} className={cn(inputCls, "h-9")} aria-label={`${field.itemLabel ?? "항목"} ${i + 1}`}>
                  {opts.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <RowControls i={i} n={list.length} label={`${field.itemLabel ?? "항목"} ${i + 1}`} onMove={(d) => onChange(move(list, i, d))} onRemove={() => onChange(list.filter((_, j) => j !== i))} />
              </div>
            ))}
            {opts.length > 0 && (
              <div>
                <AddButton label={field.itemLabel ?? "항목"} onClick={() => onChange([...list, opts[0].value])} />
              </div>
            )}
          </div>
          {help}
        </div>
      );
    }
    case "objects": {
      const list = (value as Obj[]) ?? [];
      const blank = Object.fromEntries(field.fields.map((f) => [f.key, f.type === "strings" || f.type === "selects" || f.type === "objects" ? [] : f.type === "boolean" ? false : f.type === "number" ? (f.nullable ? null : 0) : f.type === "select" ? (options(f.options, data)[0]?.value ?? "") : ""]));
      return (
        <div>
          <p className="mb-1.5 text-[13px] text-fg-2">{field.label}</p>
          <div className="flex flex-col gap-2">
            {list.map((o, i) => (
              <div key={i} className="flex items-start gap-1.5 rounded-[10px] border border-line bg-bg-subtle p-2.5">
                <span className="w-5 shrink-0 pt-8 text-right text-[12px] text-fg-3 tabular">{i + 1}</span>
                <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                  {field.fields.map((f) => (
                    <FieldInput key={f.key} field={f} data={data} value={o[f.key]} onChange={(v) => onChange(list.map((x, j) => (j === i ? { ...x, [f.key]: v } : x)))} />
                  ))}
                </div>
                <div className="pt-6">
                  <RowControls i={i} n={list.length} label={`${field.itemLabel ?? "항목"} ${i + 1}`} onMove={(d) => onChange(move(list, i, d))} onRemove={() => onChange(list.filter((_, j) => j !== i))} />
                </div>
              </div>
            ))}
            <div>
              <AddButton label={field.itemLabel ?? "항목"} onClick={() => onChange([...list, blank])} />
            </div>
          </div>
          {help}
        </div>
      );
    }
  }
}

function ObjectFields({ fields, value, onChange, data }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void; data: SiteDataSet }) {
  return (
    <div className="flex flex-col gap-4">
      {fields.map((f) => (
        <FieldInput key={f.key} field={f} data={data} value={value[f.key]} onChange={(v) => onChange({ ...value, [f.key]: v })} />
      ))}
    </div>
  );
}

function ListEditor({ dataset, value, onChange, data, initialOpen = null }: { dataset: DatasetKey; value: Obj[]; onChange: (v: Obj[]) => void; data: SiteDataSet; initialOpen?: number | null }) {
  const schema = SCHEMAS[dataset];
  const [open, setOpen] = useState<number | null>(initialOpen);
  if (schema.kind !== "list") return null;
  return (
    <div className="flex flex-col gap-2">
      {value.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={(schema.idField && String(item[schema.idField])) || i} className={cn("rounded-[10px] border bg-surface", isOpen ? "border-primary" : "border-line")}>
            <div className="flex items-center gap-1 pr-1.5">
              <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2.5 text-left">
                <span className="w-5 shrink-0 text-right text-[12px] text-fg-3 tabular">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-[14px] text-fg">{schema.summary(item, data)}</span>
                <ChevronDown className={cn("size-4 shrink-0 text-fg-3 transition-transform duration-200", isOpen && "rotate-180")} aria-hidden />
              </button>
              <RowControls
                i={i}
                n={value.length}
                label={`${schema.itemLabel} ${i + 1}`}
                onMove={(d) => {
                  onChange(move(value, i, d));
                  if (isOpen) setOpen(i + d);
                }}
                onRemove={() => {
                  if (!confirm(`'${schema.summary(item, data)}' ${schema.itemLabel}을(를) 삭제할까요? 저장해야 반영됩니다.`)) return;
                  onChange(value.filter((_, j) => j !== i));
                  setOpen(null);
                }}
              />
            </div>
            <AnimatePresence initial={false}>
              {isOpen && (
                <m.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                  <div className="border-t border-line px-3 py-4 sm:px-4">
                    <ObjectFields fields={schema.fields} value={item} data={data} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      <div>
        <AddButton
          label={schema.itemLabel}
          onClick={() => {
            onChange([...value, schema.create()]);
            setOpen(value.length);
          }}
        />
      </div>
    </div>
  );
}

/**
 * 섹션 옆에 붙는 "편집" 버튼 — 편집 모드에서만 보입니다.
 * 누르면 해당 데이터 묶음 편집기가 열리고, 저장하면 사이트 전체에 바로 반영됩니다.
 */
export function DataEditButton({
  dataset,
  label = "편집",
  className,
  focusId,
  only,
  title,
}: {
  dataset: DatasetKey;
  label?: string;
  className?: string;
  /** 목록 편집기에서 처음부터 펼쳐 둘 항목의 ID (예: 이 콘텐츠만 바로 수정) */
  focusId?: string;
  /** 묶음의 일부 칸만 보여줄 때 (예: 홈 묶음의 '주요 콘텐츠'만) — 저장은 묶음 전체로 */
  only?: string[];
  /** 편집 창 제목 (기본: 묶음 이름) */
  title?: string;
}) {
  const { editing, reload } = useAdmin();
  const { data, overridden } = useSiteData();
  const schema = SCHEMAS[dataset];
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!editing) return null;

  const start = () => {
    setDraft(structuredClone(data[dataset]));
    setError(null);
    setOpen(true);
  };

  async function save() {
    setError(null);
    try {
      validateDataset(dataset, draft, data);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return;
    }
    setBusy(true);
    const res = await fetch("/api/admin/data", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: dataset, value: draft }) });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!res.ok) return setError(json.error ?? "저장하지 못했습니다.");
    setOpen(false);
    reload();
  }

  async function restore() {
    if (!confirm(`'${schema.title}'을(를) 원본 데이터로 되돌릴까요? 관리자가 바꾼 내용이 모두 사라집니다.`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/data?key=${dataset}`, { method: "DELETE" });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!res.ok) return setError(json.error ?? "되돌리지 못했습니다.");
    setOpen(false);
    reload();
  }

  return (
    <Dialog.Root open={open} onOpenChange={(o) => (o ? start() : setOpen(false))}>
      <Dialog.Trigger asChild>
        <button type="button" className={cn("inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] bg-primary-tint px-2.5 text-[13px] text-primary transition-colors hover:bg-primary-tint-strong", className)}>
          <Pencil className="size-3.5" aria-hidden />
          {label}
        </button>
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div className="fixed inset-0 z-[60] bg-[rgb(12_14_23/0.4)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <m.div
                className="fixed inset-y-0 right-0 z-[60] flex w-[min(640px,100vw)] flex-col border-l border-line bg-surface shadow-[var(--shadow-pop)]"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
                  <div className="min-w-0">
                    <Dialog.Title className="text-[18px] text-fg">{title ?? `${schema.title} 편집`}</Dialog.Title>
                    {schema.description && <p className="mt-0.5 text-[13px] text-fg-2">{schema.description}</p>}
                  </div>
                  <Dialog.Close className={smallBtn} aria-label="닫기">
                    <X className="size-4" aria-hidden />
                  </Dialog.Close>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
                  {schema.kind === "list" && (
                    <ListEditor
                      dataset={dataset}
                      value={draft as Obj[]}
                      onChange={setDraft}
                      data={data}
                      initialOpen={focusId && schema.idField ? Math.max(-1, (draft as Obj[]).findIndex((x) => x[schema.idField!] === focusId)) : null}
                    />
                  )}
                  {schema.kind === "strings" && <StringList value={draft as string[]} onChange={setDraft} itemLabel={schema.itemLabel} multiline />}
                  {schema.kind === "text" &&
                    (schema.multiline ? (
                      <textarea value={String(draft ?? "")} onChange={(e) => setDraft(e.target.value)} rows={5} className={cn(inputCls, "resize-y py-2 leading-relaxed")} aria-label={schema.title} />
                    ) : (
                      <input value={String(draft ?? "")} onChange={(e) => setDraft(e.target.value)} className={cn(inputCls, "h-10")} aria-label={schema.title} />
                    ))}
                  {schema.kind === "object" && <ObjectFields fields={only ? schema.fields.filter((f) => only.includes(f.key)) : schema.fields} value={draft as Obj} onChange={setDraft} data={data} />}
                </div>

                <div className="border-t border-line px-5 py-3">
                  {error && (
                    <p role="alert" className="mb-2 text-[13px] text-danger">
                      {error}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    {overridden.includes(dataset) && (
                      <button type="button" disabled={busy} onClick={restore} className="inline-flex h-10 items-center gap-1.5 rounded-[8px] px-3 text-[13px] text-fg-2 hover:bg-surface-hover hover:text-danger">
                        <RotateCcw className="size-3.5" aria-hidden />
                        원본으로 되돌리기
                      </button>
                    )}
                    <div className="ml-auto flex gap-2">
                      <Dialog.Close className="inline-flex h-10 items-center rounded-[8px] px-4 text-[14px] text-fg-2 hover:bg-surface-hover">취소</Dialog.Close>
                      <button type="button" disabled={busy} onClick={save} className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-primary px-5 text-[14px] text-on-primary disabled:opacity-60">
                        {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
                        저장
                      </button>
                    </div>
                  </div>
                </div>
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
