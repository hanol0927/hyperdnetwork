"use client";

import { Fragment, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { ChevronDown, Search, SearchX } from "lucide-react";
import type { DCommand as Command } from "@/lib/data/types";
import { useData } from "@/components/site-data";
import { useAssetResolver } from "@/components/site-data";
import { useAdmin } from "@/components/admin/admin-context";
import { CopyButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";
import { AssetImage } from "@/components/media";
import { cn } from "@/lib/cn";

const IS_DEV = process.env.NODE_ENV === "development";

/** "/pb [슬롯 번호]" → 명령어 부분과 [인자] 부분을 구분해 표시 */
function Syntax({ syntax }: { syntax: string }) {
  const parts = syntax.split(/(\[[^\]]+\])/g).filter(Boolean);
  return (
    <code className="rounded-[6px] bg-bg-subtle px-2 py-1 font-mono text-[14px] whitespace-nowrap text-primary">
      {parts.map((p, i) =>
        p.startsWith("[") ? (
          <span key={i} className="text-fg-2">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </code>
  );
}

/** 복사될 텍스트를 눈에 보이게 표기 (끝 공백은 ␣로 표시) */
function visible(text: string) {
  return text.endsWith(" ") ? `${text.trimEnd()}␣` : text;
}

function copyLabel(c: Command) {
  return c.args?.length
    ? `'${c.copy.trimEnd()} ' 복사 — ${c.args.map((a) => a.name).join(", ")}은(는) 붙여넣은 뒤 직접 입력`
    : `${c.copy} 복사`;
}

export function CommandTable() {
  const [q, setQ] = useState("");
  const { commands } = useData();
  const [open, setOpen] = useState<string | null>(null);
  const resolve = useAssetResolver();
  const { editing } = useAdmin();
  const query = q.trim().replace(/^\//, "");
  const rows = commands.filter(
    (c) => !query || (c.command ?? "").includes(query) || c.syntax.includes(query) || c.description.includes(query) || c.examples?.some((e) => e.includes(query)),
  );

  return (
    <div>
      <label className="relative mb-4 flex h-11 items-center rounded-[10px] border border-line bg-surface focus-within:border-primary">
        <Search className="ml-3.5 size-4 shrink-0 text-fg-3" aria-hidden />
        <span className="sr-only">명령어 검색</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="명령어 또는 설명 검색 (예: 창고, 마을)"
          className="h-full w-full bg-transparent px-3 text-[15px] text-fg outline-none"
        />
      </label>

      {rows.length ? (
        <div className="overflow-hidden rounded-[12px] border border-line">
          <table className="w-full border-collapse text-left max-sm:block">
            <thead className="bg-bg-subtle text-[13px] text-fg-2 max-sm:hidden">
              <tr>
                <th scope="col" className="w-[36%] px-4 py-3 sm:w-[32%] sm:px-5">명령어</th>
                <th scope="col" className="px-4 py-3 sm:px-5">설명</th>
                <th scope="col" className="w-[84px] px-3 py-3 text-right">
                  <span className="sr-only">동작</span>
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {rows.map((c, idx) => {
                const imageId = `commands.${c.id}`;
                const img = resolve(imageId);
                const hasShot = Boolean(img && (img.exists || IS_DEV || editing));
                const isOpen = open === c.id;
                return (
                  <Fragment key={c.id}>
                    <tr id={`cmd-${c.id}`} className={cn("scroll-mt-28 align-top target:bg-primary-tint max-sm:grid max-sm:grid-cols-[1fr_auto]", idx > 0 && "border-t border-line")}>
                      <th scope="row" className="px-4 py-4 font-normal max-sm:col-start-1 max-sm:row-start-1 max-sm:pb-2 sm:px-5">
                        <Syntax syntax={c.syntax} />
                        {c.args?.length ? (
                          <p className="mt-2 text-[12px] leading-5 text-fg-3">
                            복사 버튼: <span className="font-mono text-fg-2">{visible(c.copy)}</span>
                            {c.copy.endsWith(" ") && " (뒤 공백 포함)"}
                          </p>
                        ) : null}
                      </th>
                      <td className="px-4 py-4 max-sm:col-span-2 max-sm:row-start-2 max-sm:pt-0 sm:px-5">
                        <p className={cn("text-[15px]", c.description.includes("추가 예정") ? "text-fg-3" : "text-fg")}>{c.description}</p>
                        {c.args?.map((a) => (
                          <p key={a.name} className="mt-1 text-[13px] text-fg-2">
                            <span className="text-fg-3">[{a.name}]</span> {a.note}
                          </p>
                        ))}
                        {c.examples?.length ? (
                          <div className="mt-3">
                            <p className="mb-1.5 text-[12px] text-fg-3">사용 예시</p>
                            <ul className="flex flex-wrap gap-1.5">
                              {c.examples.map((ex) => (
                                <li key={ex} className="flex items-center gap-0.5 rounded-[8px] border border-line bg-surface py-0.5 pr-0.5 pl-2.5">
                                  <code className="font-mono text-[13px] text-fg">{ex}</code>
                                  <CopyButton text={ex} label={`예시 '${ex}' 복사`} size="sm" />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </td>
                      <td className="px-3 py-3 max-sm:col-start-2 max-sm:row-start-1">
                        <div className="flex justify-end gap-1">
                          {hasShot && (
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-controls={`shot-${c.id}`}
                              onClick={() => setOpen(isOpen ? null : c.id)}
                              title="실행 화면 보기"
                              aria-label={`${c.syntax} 실행 화면 보기`}
                              className="inline-flex size-9 items-center justify-center rounded-[8px] text-fg-2 hover:bg-surface-hover hover:text-fg"
                            >
                              <ChevronDown className={cn("size-4 transition-transform duration-200", isOpen && "rotate-180")} aria-hidden />
                            </button>
                          )}
                          <CopyButton text={c.copy} label={copyLabel(c)} />
                        </div>
                      </td>
                    </tr>
                    {hasShot && (
                      <tr className="max-sm:block">
                        <td colSpan={3} className="p-0 max-sm:block">
                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <m.div
                                id={`shot-${c.id}`}
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="px-5 pb-5">
                                  <AssetImage id={imageId} name={c.syntax} zoomable sizes="(max-width: 768px) 100vw, 900px" />
                                </div>
                              </m.div>
                            )}
                          </AnimatePresence>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={SearchX} title={`'${q}'와 일치하는 명령어가 없습니다`}>
          다른 단어로 검색해 보세요.
        </EmptyState>
      )}
      <p className="mt-3 text-[13px] text-fg-3">
        대괄호([ ]) 부분은 직접 입력하는 값입니다. 오른쪽 복사 버튼은 명령어 이름까지만 복사하고, 사용 예시 옆 버튼은 예시 전체를 복사합니다.
      </p>
    </div>
  );
}
