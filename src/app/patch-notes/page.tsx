import type { Metadata } from "next";
import { Megaphone } from "lucide-react";
import { DocPage } from "@/components/layout/doc-page";
import { Markdown } from "@/components/markdown";
import { EmptyState } from "@/components/ui/primitives";
import { getStore } from "@/lib/store/server";
import { NoteActions, PatchNoteComposer } from "./patch-note-admin";

export const metadata: Metadata = {
  title: "패치노트",
  description: "하이퍼드 네트워크 서버 업데이트 소식입니다.",
};

const fmt = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export default async function PatchNotesPage() {
  const notes = (await getStore()).patchNotes;
  return (
    <DocPage href="/patch-notes" title="패치노트" description="서버 업데이트 소식을 최신 순으로 확인하세요.">
      <PatchNoteComposer />
      {notes.length ? (
        <div className="flex flex-col">
          {notes.map((n, i) => (
            <article key={n.id} aria-labelledby={n.id} className={i ? "mt-12 border-t border-line pt-12" : ""}>
              <header className="mb-5">
                <p className="text-[13px] text-fg-2 tabular">
                  <time dateTime={n.createdAt}>{fmt.format(new Date(n.createdAt))}</time>
                  {n.updatedAt !== n.createdAt && <span className="ml-2 text-fg-3">(수정됨)</span>}
                </p>
                <h2 id={n.id} data-toc className="mt-1 scroll-mt-24 text-[24px] leading-snug tracking-[-0.01em] text-fg">
                  {n.title}
                </h2>
                <NoteActions note={n} />
              </header>
              <Markdown source={n.body} />
            </article>
          ))}
        </div>
      ) : (
        <EmptyState icon={Megaphone} title="아직 등록된 패치노트가 없습니다">
          업데이트 소식이 올라오면 이곳에 표시됩니다.
        </EmptyState>
      )}
    </DocPage>
  );
}
