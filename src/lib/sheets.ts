import "server-only";
import { rewardSheet } from "@/data/site";
import { SNAPSHOT_DATE, sheetSnapshots } from "@/data/sheets-snapshot";

/**
 * Google Sheets 보상 데이터 연동
 *
 * 시트는 "블록" 형태로 구성되어 있습니다.
 *  - 첫 블록: 제목 / 안내 문구
 *  - 이후 블록: 첫 행 = 달성 조건(열 제목), 아래 행 = 각 열의 보상
 * 블록 사이는 빈 행으로 구분됩니다. 이 구조만 지키면 시트에 행·열이 추가되어도 그대로 반영됩니다.
 */

export type RewardSheetKey = "pokedex";

export const SHEETS: Record<RewardSheetKey, { title: string; gid: number }> = {
  pokedex: { title: "도감 보상", gid: 1051792463 },
};

export type RewardTier = {
  /** 시트의 달성 조건 원문 (예: "도감 5%", "1체육관 에스퍼") */
  label: string;
  rewards: string[];
};

export type ParsedSheet = {
  title: string | null;
  notes: string[];
  tiers: RewardTier[];
};

export type SheetResult = ParsedSheet & {
  source: "live" | "snapshot";
  fetchedAt: string;
  error?: string;
};

const blank = (row: string[] | undefined) => !row || row.every((c) => !c || !c.trim());

export function parseSheet(grid: string[][]): ParsedSheet {
  const blocks: string[][][] = [];
  let cur: string[][] = [];
  for (const row of grid) {
    if (blank(row)) {
      if (cur.length) blocks.push(cur);
      cur = [];
    } else cur.push(row.map((c) => (c ?? "").trim()));
  }
  if (cur.length) blocks.push(cur);

  let title: string | null = null;
  const notes: string[] = [];
  const tiers: RewardTier[] = [];

  blocks.forEach((block, bi) => {
    // 제목 블록: 첫 블록이면서 다음 행에 여러 열 제목이 오지 않는 경우
    if (bi === 0 && blocks.length > 1) {
      block.forEach((row, ri) => {
        const cells = row.filter(Boolean);
        if (ri === 0 && cells.length) {
          title = cells[0];
          notes.push(...cells.slice(1));
        } else notes.push(...cells);
      });
      return;
    }
    const [head, ...rows] = block;
    head.forEach((label, col) => {
      if (!label) return;
      const rewards = rows.map((r) => r[col]).filter((v): v is string => Boolean(v && v.trim()));
      tiers.push({ label, rewards });
    });
  });

  // 시트 편집자용 입력 안내 문구는 위키에 노출하지 않습니다.
  const visibleNotes = notes.filter((n) => !/입력하세요/.test(n));
  return { title, notes: visibleNotes, tiers };
}

/** 따옴표·줄바꿈을 지원하는 최소 CSV 파서 */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

export async function getRewardSheet(key: RewardSheetKey): Promise<SheetResult> {
  const sheet = SHEETS[key];
  const url = `https://docs.google.com/spreadsheets/d/${rewardSheet.id}/export?format=csv&gid=${sheet.gid}`;
  try {
    const res = await fetch(url, { next: { revalidate: 600, tags: ["reward-sheets"] }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (/^\s*<!DOCTYPE html/i.test(text)) throw new Error("시트가 공개 상태가 아닙니다");
    const parsed = parseSheet(parseCsv(text));
    if (!parsed.tiers.length) throw new Error("시트에서 보상 데이터를 찾지 못했습니다");
    return { ...parsed, source: "live", fetchedAt: new Date().toISOString() };
  } catch (e) {
    return {
      ...parseSheet(sheetSnapshots[sheet.title]),
      source: "snapshot",
      fetchedAt: SNAPSHOT_DATE,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

export function sheetUrl(key: RewardSheetKey) {
  return `https://docs.google.com/spreadsheets/d/${rewardSheet.id}/edit#gid=${SHEETS[key].gid}`;
}
