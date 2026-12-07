import { catalogByKey, wikiItems } from "@/data/items";
import { boxes, type BoxId } from "@/data/api-rewards";
import type { SiteDataSet } from "./types";

/** 아이템 이름: 아이템 도감 → 공통 아이템(둘 다 편집 가능) → 원본 목록 → 키 순으로 찾음 */
export const isWikiItem = (data: SiteDataSet, key: string) => data.items.some((i) => i.key === key);

export function itemName(data: SiteDataSet, key: string) {
  return data.items.find((i) => i.key === key)?.name ?? data.catalog.find((i) => i.key === key)?.name ?? catalogByKey[key]?.name ?? key;
}

/** 아이템 상세 텍스트의 원본 값 (관리자가 추가한 아이템은 모두 비어 있음) */
export function itemBaseText(key: string) {
  const w = wikiItems.find((x) => x.key === key);
  return { description: w?.description ?? null, usage: w?.usage ?? null, acquisition: w?.acquisition ?? null };
}

/** 보상 상자 이름 (관리자가 바꾼 이름 우선) */
export function boxName(data: SiteDataSet, id: BoxId) {
  return data.boxNames?.[id] || boxes[id]?.name || id;
}

/** 보상 상자 구성품에서 해당 아이템이 들어 있는 상자 */
export function boxesContaining(data: SiteDataSet, key: string) {
  return (Object.keys(data.boxContents) as BoxId[])
    .filter((id) => boxes[id] && data.boxContents[id].some((c) => c.key === key))
    .map((id) => ({ id, name: boxName(data, id), qty: data.boxContents[id].filter((c) => c.key === key).map((c) => c.qty) }));
}
