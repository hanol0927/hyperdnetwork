/**
 * 서버 통계 데이터 (Bklit 차트 확장용)
 *
 * 현재 제공된 실제 통계가 없으므로 비어 있습니다. 더미 데이터를 넣지 마세요.
 * 서버 API·시트 등 실제 출처가 생기면 아래 형식으로 채우고,
 * Bklit 공식 설치 문서(https://bklit.com/docs/installation)에 따라 차트 컴포넌트를 추가합니다.
 *
 * 형식은 시계열/분류형 차트 라이브러리가 공통으로 받는 { x, y } 행 구조라
 * Bklit(shadcn 기반) 차트의 data prop으로 그대로 넘길 수 있습니다.
 */

export type StatPoint = {
  /** x축: ISO 날짜(2026-12-13) 또는 분류 이름 */
  x: string;
  y: number;
};

export type StatSeries = {
  id: string;
  label: string;
  /** 표시 단위 (명, 회, % 등) */
  unit: string;
  kind: "timeseries" | "category";
  points: StatPoint[];
  /** 데이터 출처 — 출처가 없는 통계는 표시하지 않습니다 */
  source: { name: string; url?: string };
  /** 마지막 갱신 시각 (ISO) */
  updatedAt: string;
};

export const serverStats: StatSeries[] = [];

/** 실제 데이터가 있는 시리즈만 반환 */
export function availableStats() {
  return serverStats.filter((s) => s.points.length > 0 && s.source.name);
}
