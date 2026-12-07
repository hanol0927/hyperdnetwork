"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { Bell, BellOff, Eye, Loader2, PenSquare, Pencil, Send, Trash2, X } from "lucide-react";
import { useAdmin } from "@/components/admin/admin-context";
import { Markdown } from "@/components/markdown";
import { LIMITS, type PatchNote } from "@/lib/store/types";
import { useLocationHash } from "@/lib/use-client-value";
import { cn } from "@/lib/cn";

type Draft = { id?: string; title: string; body: string };
type Notice = { tone: "error" | "ok"; text: string };

/* 작성기 열기/닫기 — 새 글은 #write, 수정은 NoteActions에서 이벤트로 */
const OPEN_EVENT = "hyperd:edit-patch-note";

function Editor({ initial, onClose, onDone }: { initial: Draft; onClose: () => void; onDone: (notice: Notice) => void }) {
  const { session, reload } = useAdmin();
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [notify, setNotify] = useState(true);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const isNew = !initial.id;
  const discordReady = Boolean(session?.discord?.webhook && session?.discord?.role);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, []);

  async function submit() {
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/admin/patch-notes", {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(isNew ? { title, body, notify } : { id: initial.id, title, body }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string; notified?: PatchNote["notified"] };
    setBusy(false);
    if (!res.ok) {
      setMessage({ tone: "error", text: json.error ?? "저장하지 못했습니다." });
      return;
    }
    reload();
    onDone(
      !isNew
        ? { tone: "ok", text: "패치노트를 수정했습니다." }
        : !json.notified
          ? { tone: "ok", text: "패치노트를 게시했습니다. (디스코드 알림 보내지 않음)" }
          : json.notified.ok
            ? { tone: "ok", text: "패치노트를 게시하고 디스코드에 알림을 보냈습니다." }
            : { tone: "error", text: `패치노트는 게시됐지만 디스코드 알림을 보내지 못했습니다: ${json.notified.error ?? "알 수 없는 오류"}` },
    );
  }

  return (
    <div ref={ref} className="mb-12 scroll-mt-24 rounded-[14px] border border-primary bg-surface p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-[17px] text-fg">{isNew ? "새 패치노트" : "패치노트 수정"}</p>
        <button type="button" onClick={onClose} aria-label="작성 닫기" className="inline-flex size-8 items-center justify-center rounded-[8px] text-fg-2 hover:bg-surface-hover">
          <X className="size-4" aria-hidden />
        </button>
      </div>

      <label htmlFor="pn-title" className="mb-1.5 block text-[13px] text-fg-2">
        제목
      </label>
      <input
        id="pn-title"
        value={title}
        maxLength={LIMITS.title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="예: 12월 2주차 업데이트"
        className="h-11 w-full rounded-[10px] border border-line bg-bg px-3 text-fg outline-none focus:border-primary"
      />

      <div className="mt-4 mb-1.5 flex items-center justify-between">
        <label htmlFor="pn-body" className="text-[13px] text-fg-2">
          내용 <span className="text-fg-3">· ## 제목, - 목록, **굵게**, [링크](https://…)</span>
        </label>
        <button type="button" onClick={() => setPreview((v) => !v)} aria-pressed={preview} className="inline-flex items-center gap-1 rounded-[6px] px-2 py-1 text-[12px] text-fg-2 hover:bg-surface-hover">
          <Eye className="size-3.5" aria-hidden />
          {preview ? "편집" : "미리보기"}
        </button>
      </div>
      {preview ? (
        <div className="min-h-[220px] rounded-[10px] border border-line bg-bg px-4 py-3">
          {body.trim() ? <Markdown source={body} /> : <p className="text-fg-3">내용이 없습니다.</p>}
        </div>
      ) : (
        <textarea
          id="pn-body"
          value={body}
          maxLength={LIMITS.body}
          onChange={(e) => setBody(e.target.value)}
          rows={12}
          placeholder={"## 신규 콘텐츠\n- 폭주 메가진화 레이드 추가\n\n## 변경 사항\n- 체육관 보상 조정"}
          className="w-full resize-y rounded-[10px] border border-line bg-bg px-3 py-2.5 font-[inherit] text-[15px] leading-relaxed text-fg outline-none focus:border-primary"
        />
      )}

      {isNew && (
        <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[14px] text-fg">
          <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="mt-1 size-4 accent-[var(--primary)]" />
          <span>
            디스코드에 알림 보내기
            <span className="block text-[13px] text-fg-2">
              {discordReady
                ? "트레이너 역할에게 '위키에 패치노트가 추가되었습니다' 멘션과 글 링크가 전송됩니다."
                : "웹후크 또는 트레이너 역할 ID가 설정되지 않아 알림이 전송되지 않습니다. (관리자 대시보드에서 확인)"}
            </span>
          </span>
        </label>
      )}

      {message && (
        <p role="alert" className={cn("mt-3 text-[14px]", message.tone === "error" ? "text-danger" : "text-success")}>
          {message.text}
        </p>
      )}

      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="inline-flex h-10 items-center rounded-[8px] px-4 text-[14px] text-fg-2 hover:bg-surface-hover">
          취소
        </button>
        <button
          type="button"
          disabled={busy || !title.trim() || !body.trim()}
          onClick={submit}
          className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-primary px-4 text-[14px] text-on-primary disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : isNew ? <Send className="size-4" aria-hidden /> : <Pencil className="size-4" aria-hidden />}
          {isNew ? "게시" : "수정 저장"}
        </button>
      </div>
    </div>
  );
}

export function PatchNoteComposer() {
  const { isAdmin } = useAdmin();
  const hash = useLocationHash();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dismissedHash, setDismissedHash] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    const onEdit = (e: Event) => setDraft((e as CustomEvent<Draft>).detail);
    window.addEventListener(OPEN_EVENT, onEdit);
    return () => window.removeEventListener(OPEN_EVENT, onEdit);
  }, []);

  if (!isAdmin) return null;
  // #write 로 들어오면 새 글 작성기를 바로 엽니다.
  const current = draft ?? (hash === "write" && !dismissedHash ? { title: "", body: "" } : null);

  const close = () => {
    setDraft(null);
    setDismissedHash(true);
    if (location.hash === "#write") history.replaceState(null, "", location.pathname);
  };

  return (
    <AnimatePresence initial={false} mode="wait">
      {current ? (
        <m.div key={current.id ?? "new"} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
          <Editor
            initial={current}
            onClose={close}
            onDone={(n) => {
              setNotice(n);
              close();
            }}
          />
        </m.div>
      ) : (
        <m.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-10">
          {notice && (
            <p role="status" className={cn("mb-3 text-[14px]", notice.tone === "error" ? "text-danger" : "text-success")}>
              {notice.text}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              setNotice(null);
              setDraft({ title: "", body: "" });
            }}
            className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-primary px-4 text-[14px] text-on-primary hover:bg-primary-hover"
          >
            <PenSquare className="size-4" aria-hidden />
            새 패치노트 작성
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function NoteActions({ note }: { note: PatchNote }) {
  const { isAdmin, reload } = useAdmin();
  const [busy, setBusy] = useState(false);
  if (!isAdmin) return null;

  async function remove() {
    if (!confirm(`'${note.title}' 패치노트를 삭제할까요? 되돌릴 수 없습니다.`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/patch-notes?id=${encodeURIComponent(note.id)}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) reload();
    else alert(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "삭제하지 못했습니다.");
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent<Draft>(OPEN_EVENT, { detail: { id: note.id, title: note.title, body: note.body } }))}
        className="inline-flex h-7 items-center gap-1 rounded-[6px] bg-primary-tint px-2 text-[12px] text-primary"
      >
        <Pencil className="size-3" aria-hidden />
        수정
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={remove}
        className="inline-flex h-7 items-center gap-1 rounded-[6px] px-2 text-[12px] text-danger hover:bg-surface-hover disabled:opacity-50"
      >
        <Trash2 className="size-3" aria-hidden />
        삭제
      </button>
      {note.notified && (
        <span className={cn("inline-flex items-center gap-1 text-[12px]", note.notified.ok ? "text-fg-2" : "text-warning")} title={note.notified.error}>
          {note.notified.ok ? <Bell className="size-3" aria-hidden /> : <BellOff className="size-3" aria-hidden />}
          {note.notified.ok ? "디스코드 알림 전송됨" : "디스코드 알림 실패"}
        </span>
      )}
    </div>
  );
}
