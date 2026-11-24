import { boxes } from "@/data/api-rewards";

/** API 보상 상자 구성품에서 해당 아이템이 들어 있는 상자를 찾습니다 (제공된 데이터 기준). */
export function boxesContaining(key: string) {
  return Object.values(boxes)
    .filter((b) => b.contents?.some((c) => c.key === key))
    .map((b) => ({
      id: b.id,
      name: b.name,
      qty: b.contents!.filter((c) => c.key === key).map((c) => c.qty),
    }));
}
