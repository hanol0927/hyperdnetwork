/**
 * API 보상 — 원문 수량·순서 그대로입니다.
 * 획득 확률 / 보장 보상은 제공되지 않았으므로 표시하지 않습니다.
 */

export type BoxId = "origin" | "hyper" | "legend" | "premium-hyper" | "gacha-board";

/** UI 구분용 색상 — 실제 희귀도를 의미하지 않습니다. */
export type BoxTone = "blue" | "purple" | "gold" | "purple-gold";

export type RewardBox = {
  id: BoxId;
  name: string;
  tone: BoxTone;
  /** 구성품: key = itemCatalog key, qty = 원문에 수량이 적힌 경우만 */
  contents: { key: string; qty?: number }[] | null;
};

export const boxes: Record<BoxId, RewardBox> = {
  origin: {
    id: "origin",
    name: "오리진 박스",
    tone: "blue",
    contents: [
      { key: "teleport-ticket" },
      { key: "ability-capsule" },
      { key: "exp-candy-l" },
      { key: "rare-candy" },
      { key: "random-cosmetic-ticket" },
      { key: "heart-scale" },
      { key: "pokebuilder", qty: 500 },
      { key: "quick-ball", qty: 3 },
      { key: "ultra-ball", qty: 3 },
      { key: "dream-ball", qty: 3 },
      { key: "dusk-ball", qty: 3 },
      { key: "exp-share" },
      { key: "purd-coin" },
      { key: "silver-crown" },
      { key: "master-ball" },
      { key: "storage-expansion" },
      { key: "random-mint" },
    ],
  },
  hyper: {
    id: "hyper",
    name: "하이퍼 박스",
    tone: "purple",
    contents: [
      { key: "purd-coin", qty: 1 },
      { key: "purd-coin", qty: 2 },
      { key: "heart-scale" },
      { key: "gold-crown" },
      { key: "pokebuilder", qty: 5000 },
      { key: "raid-summon-67" },
      { key: "box-500" },
      { key: "cosmetic-ticket" },
      { key: "invitation" },
      { key: "exp-share" },
      { key: "master-ball" },
      { key: "storage-expansion" },
      { key: "enhance-stone" },
    ],
  },
  legend: {
    id: "legend",
    name: "전설 박스",
    tone: "gold",
    contents: [{ key: "purd-coin" }, { key: "random-legendary-ticket" }],
  },
  "premium-hyper": {
    id: "premium-hyper",
    name: "고급 하이퍼 상자",
    tone: "purple-gold",
    contents: [
      { key: "teleport-ticket", qty: 5 },
      { key: "purd-coin", qty: 1 },
      { key: "exp-candy-xl", qty: 2 },
      { key: "pokebuilder", qty: 1000 },
      { key: "gold-crown" },
      { key: "exp-share" },
      { key: "storage-expansion" },
      { key: "pokebuilder", qty: 5000 },
      { key: "raid-summon-67" },
      { key: "box-777" },
      { key: "invitation" },
      { key: "random-mint" },
      { key: "master-ball" },
      { key: "cosmetic-ticket" },
    ],
  },
  "gacha-board": {
    id: "gacha-board",
    name: "뽑기판",
    tone: "blue",
    // 구성품 정보가 제공되지 않았습니다.
    contents: null,
  },
};

export type ApiTier = { api: number; box: BoxId; count: number | null };

/** 플레이어 API 보상 (원문 순서) */
export const playerApiTiers: ApiTier[] = [
  { api: 100, box: "origin", count: 1 },
  { api: 1000, box: "origin", count: 11 },
  { api: 300, box: "hyper", count: 1 },
  { api: 3000, box: "hyper", count: 11 },
  { api: 500, box: "legend", count: 1 },
  { api: 5000, box: "legend", count: 11 },
];

/** 서버장 API 보상 — 원문에 개수 표기가 없습니다. */
export const ownerApiTiers: ApiTier[] = [
  { api: 300, box: "gacha-board", count: null },
  { api: 500, box: "premium-hyper", count: null },
];

export const playerBoxes: BoxId[] = ["origin", "hyper", "legend"];
export const ownerBoxes: BoxId[] = ["gacha-board", "premium-hyper"];
