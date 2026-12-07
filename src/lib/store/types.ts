/**
 * 관리자가 편집하는 데이터 (클라이언트·서버 공용 타입)
 *
 * 원본 데이터(src/data)는 그대로 두고, 관리자가 바꾼 값만 "덮어쓰기"로 저장합니다.
 * 덮어쓴 값을 지우면 원본 값으로 돌아갑니다.
 */

export type ImageOverride = {
  url: string;
  width: number;
  height: number;
  updatedAt: string;
};

export type ContentTextField = "description" | "howto";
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
};

export const emptyStore = (): SiteStore => ({ version: 1, images: {}, contents: {}, items: {}, patchNotes: [] });

/** 클라이언트로 내려보내는 공개 데이터 (패치노트 본문 제외) */
export type PublicSiteData = Pick<SiteStore, "images" | "contents" | "items">;

export const LIMITS = {
  text: 5000,
  title: 120,
  body: 20000,
  /** Vercel 함수 요청 본문 한도(4.5MB)보다 작게 */
  imageBytes: 4 * 1024 * 1024,
} as const;

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"] as const;
