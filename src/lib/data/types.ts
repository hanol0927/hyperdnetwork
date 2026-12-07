/**
 * 위키 전체 데이터 묶음 (관리자 편집 대상)
 *
 * 원본(src/data/*)에서 만든 기본값 위에, 관리자가 편집기에서 저장한 묶음을 통째로 덮어씁니다.
 * "원본으로 되돌리기"를 하면 해당 묶음의 덮어쓰기만 지워집니다.
 */
import type { BoxId } from "@/data/api-rewards";

export type RuleKind = "prohibited" | "limit" | "required";
export type ContentCategory = "battle" | "growth" | "life" | "community";

export type DServerRule = { id: string; text: string; kind: RuleKind; images?: string[] };
export type DBannedMoveGroup = { category: string; moves: string[]; andMore: boolean };
export type DBugItem = { id: string; name: string };
export type DCommand = {
  id: string;
  syntax: string;
  description: string;
  copy: string;
  args: { name: string; note: string }[];
  examples: string[];
  /** 원문 표기 (검색용) */
  command?: string;
};
export type DContent = {
  id: string;
  name: string;
  category: ContentCategory;
  description: string;
  tags: string[];
  players: string;
};
export type DItem = { key: string; name: string };
export type DSystem = { id: string; group: string; name: string; description: string; icon: string; command: string };
export type DApiTier = { api: number; box: BoxId; count: number | null };
export type DBoxContent = { key: string; qty: number | null };

export type SiteDataSet = {
  site: {
    heroLine1: string;
    heroLine2: string;
    openAt: string;
    openLabel: string;
    shutdownFrom: string;
    shutdownTo: string;
    featured: string[];
  };
  serverRules: DServerRule[];
  gymNotice: string[];
  gymCommonRules: string[];
  gymBasicRules: string[];
  gymLevelExample: string;
  bannedMoves: DBannedMoveGroup[];
  bannedAbilities: string[];
  bugItems: DBugItem[];
  commands: DCommand[];
  contents: DContent[];
  items: DItem[];
  /** 보상 상자 등에 쓰이는 공통 아이템 이름 (아이템 도감에 있는 아이템은 items에서 관리) */
  catalog: DItem[];
  systems: DSystem[];
  playerApiTiers: DApiTier[];
  ownerApiTiers: DApiTier[];
  boxContents: Record<BoxId, DBoxContent[]>;
  /** 보상 상자 이름 (오리진 박스, 고급 하이퍼 상자 등) */
  boxNames: Record<BoxId, string>;
};

export type DatasetKey = keyof SiteDataSet;
