"use client";

import { useMemo, useState } from "react";
import { Ban, Search, X } from "lucide-react";
import { useData } from "@/components/site-data";
import { bugItemAssetId } from "@/data/assets";
import { DataEditButton } from "@/components/admin/data-editor";
import { Section } from "@/components/ui/primitives";
import { ItemImage } from "@/components/media";
import { cn } from "@/lib/cn";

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

export function BannedFinder() {
  const { bannedMoves, bannedAbilities, bugItems } = useData();
  const [q, setQ] = useState("");
  const query = q.trim();

  const moves = useMemo(
    () =>
      bannedMoves
        .map((g) => {
          if (!query || g.category.includes(query)) return { ...g, hit: g.moves };
          return { ...g, hit: g.moves.filter((m) => m.includes(query)) };
        })
        .filter((g) => g.hit.length),
    [query, bannedMoves],
  );
  const abilities = bannedAbilities.filter((a) => !query || a.includes(query));
  const items = bugItems.filter((b) => !query || b.name.includes(query));
  const total = moves.reduce((n, g) => n + g.hit.length, 0) + abilities.length + items.length;

  return (
    <>
      <div className="sticky top-[calc(var(--header-h)+12px)] z-10 mt-12 -mb-2">
        <label className="relative flex h-11 items-center rounded-[10px] border border-line bg-surface shadow-[0_6px_16px_-10px_rgb(23_26_43/0.25)] focus-within:border-primary">
          <Search className="ml-3.5 size-4 shrink-0 text-fg-3" aria-hidden />
          <span className="sr-only">금지 기술·특성·아이템 검색</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="금지 기술, 특성, 아이템 이름으로 확인하기"
            className="h-full w-full bg-transparent px-3 text-[15px] text-fg outline-none"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="검색어 지우기" className="mr-2 inline-flex size-8 items-center justify-center rounded-[6px] text-fg-3 hover:bg-surface-hover hover:text-fg">
              <X className="size-4" aria-hidden />
            </button>
          )}
        </label>
        {query && (
          <p className="mt-2 px-1 text-[13px] text-fg-3" role="status">
            {total ? `'${query}' 검색 결과 ${total}건 — 금지 대상입니다.` : `'${query}'은(는) 아래 금지 목록에 없습니다. 같은 계열('등') 기술인지 분류를 확인해 주세요.`}
          </p>
        )}
      </div>

      <Section id="banned-moves" title="금지 기술" description="'등'이 붙은 분류는 나열된 기술과 같은 계열의 기술도 모두 금지됩니다." actions={<DataEditButton dataset="bannedMoves" />}>
        <div className="overflow-hidden rounded-[12px] border border-line">
          <table className="w-full border-collapse text-left">
            <thead className="bg-bg-subtle text-[13px] text-fg-2">
              <tr>
                <th scope="col" className="w-[34%] px-5 py-3">분류</th>
                <th scope="col" className="px-5 py-3">금지 기술</th>
              </tr>
            </thead>
            <tbody>
              {moves.map((g) => (
                <tr key={`${g.category}-${g.moves.join()}`} className="border-t border-line align-top">
                  <th scope="row" className="px-5 py-4 text-[15px] text-fg-2">
                    <Mark text={g.category} q={query} />
                  </th>
                  <td className="px-5 py-4">
                    <ul className="flex flex-wrap gap-1.5">
                      {g.hit.map((m) => (
                        <li key={m} className="rounded-[6px] border border-line bg-surface px-2 py-0.5 text-[14px] text-fg">
                          <Mark text={m} q={query} />
                        </li>
                      ))}
                      {g.andMore && <li className="px-1 py-0.5 text-[14px] text-fg-3">등</li>}
                    </ul>
                  </td>
                </tr>
              ))}
              {!moves.length && (
                <tr className="border-t border-line">
                  <td colSpan={2} className="px-5 py-6 text-center text-[14px] text-fg-3">
                    일치하는 금지 기술이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="banned-abilities" title="금지 특성" actions={<DataEditButton dataset="bannedAbilities" />}>
        {abilities.length ? (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {abilities.map((a) => (
              <li key={a} className="flex items-center gap-2.5 rounded-[10px] border border-line px-4 py-3 text-fg">
                <Ban className="size-4 shrink-0 text-danger" aria-hidden />
                <Mark text={a} q={query} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14px] text-fg-3">일치하는 금지 특성이 없습니다.</p>
        )}
      </Section>

      <Section id="bug-items" title="버그 아이템" description="버그로 인해 체육관에서 사용할 수 없는 아이템입니다." actions={<DataEditButton dataset="bugItems" />}>
        {items.length ? (
          <ul className="flex flex-wrap gap-3">
            {items.map((b) => (
              <li key={b.id} className={cn("flex items-center gap-3 rounded-[12px] border border-line py-2.5 pr-5 pl-2.5")}>
                <ItemImage id={bugItemAssetId(b.id)} name={b.name} size={44} />
                <span className="text-fg">
                  <Mark text={b.name} q={query} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14px] text-fg-3">일치하는 버그 아이템이 없습니다.</p>
        )}
      </Section>
    </>
  );
}
