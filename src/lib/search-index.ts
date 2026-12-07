import { flatNav } from "@/data/navigation";
import { boxes, type BoxId } from "@/data/api-rewards";
import { systemGroups } from "@/data/systems";
import type { SiteDataSet } from "@/lib/data/types";
import { boxName, itemName } from "@/lib/data/helpers";

export type SearchKind = "페이지" | "규칙" | "명령어" | "아이템" | "금지 기술" | "금지 특성" | "콘텐츠" | "시스템" | "보상";

export type SearchEntry = {
  id: string;
  kind: SearchKind;
  title: string;
  /** 결과에 표시할 보조 문구 */
  detail: string;
  href: string;
  /** 검색 대상 문자열 (제목 + 본문) */
  haystack: string;
};

/** 현재 데이터(관리자 편집 반영)로 검색 목록을 만듭니다. */
export function buildSearchIndex(data: SiteDataSet): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const push = (e: Omit<SearchEntry, "haystack"> & { extra?: string }) => {
    const { extra, ...rest } = e;
    entries.push({ ...rest, haystack: `${e.title} ${e.detail} ${extra ?? ""}`.toLowerCase() });
  };

  for (const n of flatNav) push({ id: `page-${n.href}`, kind: "페이지", title: n.title, detail: n.description, href: n.href });

  data.serverRules.forEach((r, i) => push({ id: `rule-${r.id}`, kind: "규칙", title: r.text, detail: `서버 규칙 ${i + 1}`, href: `/rules#rule-${i + 1}` }));
  data.gymNotice.forEach((t, i) => push({ id: `gym-notice-${i}`, kind: "규칙", title: t, detail: "체육관 규칙 · 필독 안내", href: "/gym-rules#notice" }));
  data.gymCommonRules.forEach((t, i) => push({ id: `gym-common-${i}`, kind: "규칙", title: t, detail: `체육관 공통 규칙 ${i + 1}`, href: "/gym-rules#common" }));
  data.gymBasicRules.forEach((t, i) => push({ id: `gym-basic-${i}`, kind: "규칙", title: t, detail: `체육관 기본 규칙 ${i + 1}`, href: "/gym-rules#basic" }));

  data.bannedMoves.forEach((g, gi) => {
    g.moves.forEach((m, mi) => push({ id: `move-${gi}-${mi}`, kind: "금지 기술", title: m, detail: `체육관 금지 기술 · ${g.category}`, href: "/gym-rules#banned-moves" }));
    push({ id: `move-cat-${gi}`, kind: "금지 기술", title: g.category, detail: g.moves.join(", ") + (g.andMore ? " 등" : ""), href: "/gym-rules#banned-moves" });
  });
  data.bannedAbilities.forEach((a, i) => push({ id: `ability-${i}`, kind: "금지 특성", title: a, detail: "체육관 금지 특성", href: "/gym-rules#banned-abilities" }));
  data.bugItems.forEach((b) => push({ id: `bug-${b.id}`, kind: "아이템", title: b.name, detail: "체육관 버그 아이템 (사용 금지)", href: "/gym-rules#bug-items" }));

  for (const c of data.commands)
    push({ id: `cmd-${c.id}`, kind: "명령어", title: c.syntax, detail: c.description, href: `/commands#cmd-${c.id}`, extra: `${c.command ?? ""} ${c.examples.join(" ")}` });

  for (const w of data.items) push({ id: `item-${w.key}`, kind: "아이템", title: w.name, detail: "아이템 도감", href: `/items/${w.key}` });

  for (const c of data.contents)
    push({ id: `content-${c.id}`, kind: "콘텐츠", title: c.name, detail: c.description, href: `/contents/${c.id}`, extra: c.tags.join(" ") });

  for (const s of data.systems)
    push({
      id: `system-${s.id}`,
      kind: "시스템",
      title: s.name,
      detail: s.description,
      href: `/systems#system-${s.id}`,
      extra: systemGroups.find((g) => g.id === s.group)?.title,
    });

  for (const id of Object.keys(boxes) as BoxId[]) {
    const names = (data.boxContents[id] ?? []).map((c) => itemName(data, c.key)).join(" ");
    push({ id: `box-${id}`, kind: "보상", title: boxName(data, id), detail: "API 보상 상자", href: `/rewards/api#box-${id}`, extra: names });
  }
  return entries;
}

/** 공백 단위 AND 검색 + 간단한 가중치 */
export function search(entries: SearchEntry[], query: string, limit = 40): SearchEntry[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored: { e: SearchEntry; s: number }[] = [];
  for (const e of entries) {
    if (!terms.every((t) => e.haystack.includes(t))) continue;
    const title = e.title.toLowerCase();
    let s = 0;
    for (const t of terms) {
      if (title === t) s += 100;
      else if (title.startsWith(t) || title.startsWith("/" + t)) s += 50;
      else if (title.includes(t)) s += 20;
      else s += 1;
    }
    if (e.kind === "페이지") s += 5;
    scored.push({ e, s });
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.e);
}
