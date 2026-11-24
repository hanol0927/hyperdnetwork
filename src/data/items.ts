/**
 * 아이템 데이터
 *
 * - itemCatalog: 위키 전체(아이템 도감, API 보상 상자 구성품 등)에서 공통으로 쓰는 아이템 목록.
 *   같은 아이템 이미지는 여기 한 곳에서만 등록하고 여러 페이지가 재사용합니다.
 * - wikiItems: 아이템 페이지에 상세 문서가 있는 아이템.
 *
 * 제공되지 않은 설명·사용 방법·획득 방법은 null 로 두며, 화면에는 '정보 추가 예정'으로 표시됩니다.
 */

export type CatalogItem = {
  key: string;
  name: string;
  /** 아이템 이미지 파일명 (public/images/items/<file>) */
  file: string;
};

export const itemCatalog: CatalogItem[] = [
  { key: "teleport-ticket", name: "텔포권", file: "teleport-ticket.png" },
  { key: "shiny-change-ticket", name: "이로치변경권", file: "shiny-change-ticket.png" },
  { key: "ultra-hole-ticket", name: "울트라홀 입장권", file: "ultra-hole-ticket.png" },
  { key: "heart-scale", name: "하트비늘", file: "heart-scale.png" },
  { key: "pokebuilder", name: "포크빌더", file: "pokebuilder.png" },
  { key: "storage-expansion", name: "창고확장권", file: "storage-expansion.png" },
  { key: "dynamax-adventure-ticket", name: "다이맥스 어드벤처 이용권", file: "dynamax-adventure-ticket.png" },
  { key: "raid-den-summon", name: "레이드굴 소환권", file: "raid-den-summon.png" },
  { key: "ability-capsule", name: "특성캡슐", file: "ability-capsule.png" },
  { key: "exp-candy-l", name: "경험사탕 L", file: "exp-candy-l.png" },
  { key: "exp-candy-xl", name: "경험사탕 XL", file: "exp-candy-xl.png" },
  { key: "rare-candy", name: "이상한사탕", file: "rare-candy.png" },
  { key: "random-cosmetic-ticket", name: "랜덤 치장권", file: "random-cosmetic-ticket.png" },
  { key: "cosmetic-ticket", name: "치장 확정권", file: "cosmetic-ticket.png" },
  { key: "quick-ball", name: "퀵볼", file: "quick-ball.png" },
  { key: "ultra-ball", name: "하이퍼볼", file: "ultra-ball.png" },
  { key: "dream-ball", name: "드림볼", file: "dream-ball.png" },
  { key: "dusk-ball", name: "다크볼", file: "dusk-ball.png" },
  { key: "master-ball", name: "마스터볼", file: "master-ball.png" },
  { key: "exp-share", name: "학습장치", file: "exp-share.png" },
  { key: "purd-coin", name: "퍼드코인", file: "purd-coin.png" },
  { key: "silver-crown", name: "은왕관", file: "silver-crown.png" },
  { key: "gold-crown", name: "금왕관", file: "gold-crown.png" },
  { key: "random-mint", name: "랜덤민트", file: "random-mint.png" },
  { key: "raid-summon-67", name: "6·7성 랜덤 레이드 소환권", file: "raid-summon-6-7.png" },
  { key: "box-500", name: "500개 상자", file: "box-500.png" },
  { key: "box-777", name: "777개 상자", file: "box-777.png" },
  { key: "invitation", name: "초대권", file: "invitation.png" },
  { key: "enhance-stone", name: "강화석", file: "enhance-stone.png" },
  { key: "random-legendary-ticket", name: "랜덤 전설 획득권", file: "random-legendary-ticket.png" },
];

export const catalogByKey = Object.fromEntries(itemCatalog.map((i) => [i.key, i])) as Record<string, CatalogItem>;

export type WikiItem = {
  key: string;
  description: string | null;
  usage: string | null;
  acquisition: string | null;
  /** 같은 이름의 시스템 문서가 있는 경우 */
  relatedSystem?: string;
};

export const wikiItems: WikiItem[] = [
  { key: "teleport-ticket", description: null, usage: null, acquisition: null },
  { key: "shiny-change-ticket", description: null, usage: null, acquisition: null },
  { key: "ultra-hole-ticket", description: null, usage: null, acquisition: null },
  { key: "heart-scale", description: null, usage: null, acquisition: null },
  { key: "pokebuilder", description: null, usage: null, acquisition: null, relatedSystem: "pokebuilder" },
  { key: "storage-expansion", description: null, usage: null, acquisition: null },
  { key: "dynamax-adventure-ticket", description: null, usage: null, acquisition: null },
  { key: "raid-den-summon", description: null, usage: null, acquisition: null },
];

/** 아이템 상세 페이지의 선택 이미지 슬롯 */
export const itemDetailSlots = [
  { suffix: "tooltip", label: "인게임 아이템 설명 Tooltip" },
  { suffix: "before", label: "아이템 사용 전 화면" },
  { suffix: "after", label: "아이템 사용 후 화면" },
  { suffix: "howto", label: "아이템 사용 방법" },
] as const;
