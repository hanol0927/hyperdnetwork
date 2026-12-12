import "server-only";
import { parseCsv } from "@/lib/sheets";
import { itemCatalog } from "@/data/items";
import { apiSheetSnapshot, API_SNAPSHOT_DATE } from "@/data/api-sheet-snapshot";
import type { SiteDataSet } from "@/lib/data/types";

/**
 * API 보상 — '하이퍼드 시트지' 스프레드시트의 「하이퍼드 API」 시트와 연동
 *
 * 시트는 2열짜리 블록이 가로·세로로 놓인 형태입니다.
 *   [제목]                         [값]
 *   API 100개 - 오리진 상자 1개    100      ← 상자 제목 / 확률 합계
 *   텔포권                         10       ← 구성품 / 확률(%)
 *   ...
 *   (빈 칸이 나오면 블록 끝)
 *   퍼드코인 교환처                         ← '교환'이 들어간 제목은 교환처 블록
 *   경험사탕 XL 1개                1개      ← 아이템 / 필요한 퍼드코인
 * 제목 앞에 '섭주' 또는 '서버장'이 있으면 서버장 API 보상으로 분류합니다.
 * 이 형식만 지키면 시트에 상자·구성품을 추가해도 위키에 그대로 반영됩니다.
 */

export const API_SHEET = {
  id: "1P2LcEIeiW1H2XspTxZI0lhQXa_TEeuHmhaiJhDeoF08",
  gid: 0,
  title: "하이퍼드 API",
  url: "https://docs.google.com/spreadsheets/d/1P2LcEIeiW1H2XspTxZI0lhQXa_TEeuHmhaiJhDeoF08/edit#gid=0",
};

export type ApiEntry = {
  /** 시트에 적힌 원문 */
  raw: string;
  /** 수량을 뺀 이름 */
  name: string;
  qty: number | null;
  /** 오른쪽 칸 원문 (확률 또는 교환 비용) */
  value: string;
  /** 확률(%) 또는 교환 비용(퍼드코인 개수) */
  number: number | null;
  /** 이미지·아이템 연결용 키 (아는 아이템이면 그 키, 아니면 이름으로 만든 키) */
  key: string;
};

export type ApiBox = {
  anchor: string;
  title: string;
  audience: "player" | "owner";
  api: number | null;
  name: string;
  count: number | null;
  total: string;
  entries: ApiEntry[];
  /** 상자 이미지 자리 ID */
  assetId: string;
  tone: "blue" | "purple" | "gold" | "purple-gold";
};

export type ApiExchange = { anchor: string; title: string; entries: ApiEntry[] };

export type ApiSheetResult = {
  boxes: ApiBox[];
  exchanges: ApiExchange[];
  source: "live" | "snapshot";
  fetchedAt: string;
  error?: string;
};

const norm = (s: string) => s.replace(/\s+/g, "").toLowerCase();

/** 이름으로 만든 짧고 안정적인 키 (FNV-1a) — 관리자가 이 아이템 이미지를 올릴 수 있도록 */
function hashKey(s: string) {
  let h = 0x811c9dc5;
  for (const ch of norm(s)) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `s-${h.toString(36)}`;
}

function nameIndex(data?: SiteDataSet) {
  const map = new Map<string, string>();
  for (const i of itemCatalog) map.set(norm(i.name), i.key);
  for (const i of data?.catalog ?? []) map.set(norm(i.name), i.key);
  for (const i of data?.items ?? []) map.set(norm(i.name), i.key);
  return map;
}

function entry(raw: string, value: string, index: Map<string, string>): ApiEntry {
  const text = raw.trim();
  const m = text.match(/^(.*?)\s*([\d,]+)\s*개$/);
  const name = (m ? m[1] : text).trim();
  const qty = m ? Number(m[2].replace(/,/g, "")) : null;
  const n = parseFloat(value.replace(/[^\d.]/g, ""));
  return { raw: text, name, qty, value: value.trim(), number: Number.isFinite(n) ? n : null, key: index.get(norm(name)) ?? hashKey(name) };
}

/** 기존 상자 이미지·색을 그대로 이어 쓰도록, 같은 API 구간의 상자 자리에 연결 */
const KNOWN_BOX: Record<string, { asset: string; tone: ApiBox["tone"] }> = {
  "player-100": { asset: "box.origin", tone: "blue" },
  "player-300": { asset: "box.hyper", tone: "purple" },
  "player-500": { asset: "box.legend", tone: "gold" },
  "owner-300": { asset: "box.gacha-board", tone: "blue" },
  "owner-500": { asset: "box.premium-hyper", tone: "purple-gold" },
};

export function parseApiSheet(grid: string[][], data?: SiteDataSet) {
  const index = nameIndex(data);
  const cell = (r: number, c: number) => (grid[r]?.[c] ?? "").trim();
  const used = new Set<string>();
  const boxes: ApiBox[] = [];
  const exchanges: ApiExchange[] = [];
  const width = Math.max(0, ...grid.map((r) => r.length));
  const anchors = new Set<string>();
  const uniq = (a: string) => {
    let x = a;
    for (let i = 2; anchors.has(x); i++) x = `${a}-${i}`;
    anchors.add(x);
    return x;
  };

  for (let c = 0; c < width; c++) {
    for (let r = 0; r < grid.length; r++) {
      if (used.has(`${r},${c}`) || !cell(r, c)) continue;
      // 블록: (r, c) 제목부터 c열이 비기 전까지
      const title = cell(r, c);
      const headValue = cell(r, c + 1);
      const rows: [string, string][] = [];
      let rr = r + 1;
      for (; rr < grid.length && cell(rr, c); rr++) rows.push([cell(rr, c), cell(rr, c + 1)]);
      for (let k = r; k < rr; k++) {
        used.add(`${k},${c}`);
        used.add(`${k},${c + 1}`);
      }
      r = rr - 1;

      const entries = rows.map(([a, b]) => entry(a, b, index));
      if (/교환/.test(title)) {
        exchanges.push({ anchor: uniq(`exchange-${exchanges.length + 1}`), title, entries });
        continue;
      }
      const m = title.match(/^(섭주|서버장)?\s*API\s*([\d,]+)\s*개?\s*[-–—:]\s*(.+?)(?:\s+([\d,]+)\s*개)?$/i);
      const audience: ApiBox["audience"] = m?.[1] ? "owner" : /섭주|서버장/.test(title) ? "owner" : "player";
      const api = m ? Number(m[2].replace(/,/g, "")) : null;
      const name = (m ? m[3] : title).trim();
      const count = m?.[4] ? Number(m[4].replace(/,/g, "")) : null;
      const known = api !== null ? KNOWN_BOX[`${audience}-${api}`] : undefined;
      boxes.push({
        anchor: uniq(`box-${audience}-${api ?? boxes.length + 1}`),
        title,
        audience,
        api,
        name,
        count,
        total: headValue,
        entries,
        assetId: known?.asset ?? `box.${hashKey(name)}`,
        tone: known?.tone ?? "blue",
      });
    }
  }
  boxes.sort((a, b) => (a.audience === b.audience ? (a.api ?? 0) - (b.api ?? 0) : a.audience === "player" ? -1 : 1));
  return { boxes, exchanges };
}

export async function getApiSheet(data?: SiteDataSet): Promise<ApiSheetResult> {
  const url = `https://docs.google.com/spreadsheets/d/${API_SHEET.id}/export?format=csv&gid=${API_SHEET.gid}`;
  try {
    const res = await fetch(url, { next: { revalidate: 600, tags: ["api-sheet"] }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (/^\s*<!DOCTYPE html/i.test(text)) throw new Error("시트가 공개 상태가 아닙니다");
    const parsed = parseApiSheet(parseCsv(text), data);
    if (!parsed.boxes.length) throw new Error("시트에서 API 보상을 찾지 못했습니다");
    return { ...parsed, source: "live", fetchedAt: new Date().toISOString() };
  } catch (e) {
    return {
      ...parseApiSheet(apiSheetSnapshot, data),
      source: "snapshot",
      fetchedAt: API_SNAPSHOT_DATE,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

/** 아이템이 들어 있는 API 보상 상자 (아이템 상세 '관련 정보'용) */
export function apiBoxesContaining(sheet: ApiSheetResult, key: string) {
  return sheet.boxes
    .filter((b) => b.entries.some((e) => e.key === key))
    .map((b) => ({ anchor: b.anchor, name: b.name, entries: b.entries.filter((e) => e.key === key) }));
}
