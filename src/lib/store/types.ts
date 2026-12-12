/**
 * 관리자가 편집하는 데이터 (클라이언트·서버 공용 타입)
 *
 * 원본 데이터(src/data)는 그대로 두고, 관리자가 바꾼 값만 "덮어쓰기"로 저장합니다.
 * 덮어쓴 값을 지우면 원본 값으로 돌아갑니다.
 */

import type { SiteDataSet } from "@/lib/data/types";

export type ImageOverride = {
  url: string;
  width: number;
  height: number;
  updatedAt: string;
};

export type ContentTextField = "description";
export type ItemTextField = "description" | "usage" | "acquisition";

export type PatchNote = {
  id: string;
  title: string;
  /** 간단한 마크다운 (제목 ##, 목록 -, 굵게 **, 링크 [텍스트](주소)) */
  body: string;
  createdAt: string;
  updatedAt: string;
  /** 디스코드 알림 전송 결과 */
  notified?: { at: string; ok: boolean; error?: string };
};

export type SiteStore = {
  version: 1;
  images: Record<string, ImageOverride>;
  contents: Record<string, Partial<Record<ContentTextField, string>>>;
  items: Record<string, Partial<Record<ItemTextField, string>>>;
  patchNotes: PatchNote[];
  /** 관리자가 편집기에서 저장한 데이터 묶음 (묶음 단위로 원본을 덮어씀) */
  data: Partial<SiteDataSet>;
  /** 관리자가 숨긴 사진 자리 ID — 방문자 화면에서 자리 자체가 사라집니다 */
  hiddenAssets: string[];
};

export const emptyStore = (): SiteStore => ({ version: 1, images: {}, contents: {}, items: {}, patchNotes: [], data: {}, hiddenAssets: [] });

/** 클라이언트로 내려보내는 공개 데이터 (패치노트 본문 제외) */
export type PublicSiteData = Pick<SiteStore, "images" | "contents" | "items" | "hiddenAssets"> & {
  /** 덮어쓰기가 반영된 최종 데이터 */
  data: SiteDataSet;
  /** 관리자가 덮어쓴 묶음 이름 (편집기에서 '원본으로 되돌리기' 표시용) */
  overridden: string[];
  /** 통합 검색용 API 보상 요약 (하이퍼드 시트지에서 불러옴) */
  apiSearch?: { anchor: string; title: string; detail: string; items: string[] }[];
};

export const LIMITS = {
  text: 5000,
  title: 120,
  body: 20000,
  /** Vercel 함수 요청 본문 한도(4.5MB)보다 작게 */
  imageBytes: 4 * 1024 * 1024,
} as const;

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"] as const;
