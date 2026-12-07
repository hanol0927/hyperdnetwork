/**
 * 데이터 묶음 편집 스키마 — 관리자 편집기 화면과 서버 검증이 같은 정의를 씁니다.
 */
import { contentCategories } from "@/data/contents";
import { itemCatalog } from "@/data/items";
import { boxes, type BoxId } from "@/data/api-rewards";
import { SYSTEM_ICONS, systemGroups } from "@/data/systems";
import type { DatasetKey, SiteDataSet } from "./types";

export type Option = { value: string; label: string };
/** 선택지가 현재 데이터에 따라 달라지는 경우 (예: 콘텐츠 목록) */
export type OptionsSource = Option[] | ((data: SiteDataSet) => Option[]);

export type Field =
  | { key: string; label: string; type: "text"; required?: boolean; max?: number; placeholder?: string; help?: string }
  | { key: string; label: string; type: "textarea"; required?: boolean; max?: number; placeholder?: string; help?: string }
  | { key: string; label: string; type: "select"; options: OptionsSource; required?: boolean; allowEmpty?: boolean; help?: string }
  | { key: string; label: string; type: "boolean"; help?: string }
  | { key: string; label: string; type: "number"; nullable?: boolean; min?: number; max?: number; help?: string }
  | { key: string; label: string; type: "strings"; max?: number; itemLabel?: string; help?: string }
  | { key: string; label: string; type: "selects"; options: OptionsSource; itemLabel?: string; help?: string }
  | { key: string; label: string; type: "objects"; fields: Field[]; itemLabel?: string; help?: string };

export type DatasetSchema =
  | {
      kind: "list";
      title: string;
      description?: string;
      itemLabel: string;
      fields: Field[];
      /** 새 항목 기본값 */
      create: () => Record<string, unknown>;
      /** 자동으로 만드는 고유 ID 필드 */
      idField?: string;
      summary: (item: Record<string, unknown>, data: SiteDataSet) => string;
      max?: number;
    }
  | { kind: "strings"; title: string; description?: string; itemLabel: string; max?: number }
  | { kind: "text"; title: string; description?: string; multiline?: boolean; max?: number }
  | { kind: "object"; title: string; description?: string; fields: Field[] };

const rid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;

const catalogOptions = (data: SiteDataSet): Option[] => {
  const map = new Map<string, string>();
  itemCatalog.forEach((i) => map.set(i.key, i.name));
  data.catalog.forEach((i) => map.set(i.key, i.name));
  data.items.forEach((i) => map.set(i.key, i.name));
  return [...map].map(([value, label]) => ({ value, label }));
};
const boxOptions = (data: SiteDataSet): Option[] => Object.values(boxes).map((b) => ({ value: b.id, label: data.boxNames?.[b.id] || b.name }));
const tierFields: Field[] = [
  { key: "api", label: "API 수량", type: "number", min: 0, max: 10_000_000 },
  { key: "box", label: "보상 상자", type: "select", options: boxOptions, required: true },
  { key: "count", label: "상자 개수 (비우면 표기 안 함)", type: "number", nullable: true, min: 0, max: 100000 },
];
const boxContentFields: Field[] = [
  { key: "key", label: "아이템", type: "select", options: catalogOptions, required: true },
  { key: "qty", label: "수량 (비우면 표기 안 함)", type: "number", nullable: true, min: 0, max: 10_000_000 },
];

export const SCHEMAS: Record<DatasetKey, DatasetSchema> = {
  site: {
    kind: "object",
    title: "홈 · 서버 일정",
    fields: [
      { key: "heroLine1", label: "소개 문구 1줄", type: "text", required: true, max: 80 },
      { key: "heroLine2", label: "소개 문구 2줄", type: "text", max: 80 },
      { key: "openAt", label: "서버 오픈 일시 (카운트다운 기준)", type: "text", required: true, placeholder: "2026-12-13T16:00:00+09:00", help: "형식: 2026-12-13T16:00:00+09:00 (한국 시간)" },
      { key: "openLabel", label: "서버 오픈 표시 문구", type: "text", required: true, max: 40 },
      { key: "shutdownFrom", label: "셧다운 시작", type: "text", required: true, max: 10 },
      { key: "shutdownTo", label: "셧다운 종료", type: "text", required: true, max: 10 },
      {
        key: "featured",
        label: "홈 주요 콘텐츠 (첫 번째가 크게 표시)",
        type: "selects",
        itemLabel: "콘텐츠",
        options: (d) => d.contents.map((c) => ({ value: c.id, label: c.name })),
      },
    ],
  },
  serverRules: {
    kind: "list",
    title: "서버 규칙",
    itemLabel: "규칙",
    idField: "id",
    create: () => ({ id: rid("rule"), text: "", kind: "prohibited" }),
    summary: (r) => String(r.text || "새 규칙"),
    fields: [
      { key: "text", label: "규칙 내용", type: "textarea", required: true, max: 300 },
      {
        key: "kind",
        label: "구분",
        type: "select",
        required: true,
        options: [
          { value: "required", label: "필수" },
          { value: "prohibited", label: "금지" },
          { value: "limit", label: "제한" },
        ],
      },
    ],
  },
  gymNotice: { kind: "strings", title: "체육관 필독 안내", itemLabel: "안내 문구", max: 300 },
  gymCommonRules: { kind: "strings", title: "체육관 공통 규칙", itemLabel: "규칙", max: 300 },
  gymBasicRules: { kind: "strings", title: "체육관 기본 규칙", itemLabel: "규칙", max: 300 },
  gymLevelExample: { kind: "text", title: "레벨 제한 예시", multiline: true, max: 300 },
  bannedMoves: {
    kind: "list",
    title: "금지 기술",
    itemLabel: "분류",
    create: () => ({ category: "", moves: [], andMore: false }),
    summary: (g) => `${g.category || "새 분류"} · ${(g.moves as string[]).length}개`,
    fields: [
      { key: "category", label: "분류 이름", type: "text", required: true, max: 40 },
      { key: "moves", label: "금지 기술", type: "strings", itemLabel: "기술", max: 30 },
      { key: "andMore", label: "'등' 표시 (같은 계열 기술도 금지)", type: "boolean" },
    ],
  },
  bannedAbilities: { kind: "strings", title: "금지 특성", itemLabel: "특성", max: 30 },
  bugItems: {
    kind: "list",
    title: "버그 아이템",
    itemLabel: "아이템",
    idField: "id",
    create: () => ({ id: rid("bug"), name: "" }),
    summary: (b) => String(b.name || "새 아이템"),
    fields: [{ key: "name", label: "아이템 이름", type: "text", required: true, max: 40 }],
  },
  commands: {
    kind: "list",
    title: "명령어",
    itemLabel: "명령어",
    idField: "id",
    create: () => ({ id: rid("cmd"), syntax: "/", description: "", copy: "/", args: [], examples: [] }),
    summary: (c) => String(c.syntax || "새 명령어"),
    fields: [
      { key: "syntax", label: "사용 구조", type: "text", required: true, max: 60, help: "직접 입력하는 값은 [대괄호]로 감싸 주세요. 예: /pb [슬롯 번호]" },
      { key: "copy", label: "복사 버튼으로 복사할 텍스트", type: "text", required: true, max: 60, help: "인자가 있으면 명령어 이름과 공백까지만 적어 주세요. 예: '/pb '" },
      { key: "description", label: "설명", type: "textarea", required: true, max: 300 },
      {
        key: "args",
        label: "인자 설명",
        type: "objects",
        itemLabel: "인자",
        fields: [
          { key: "name", label: "이름", type: "text", required: true, max: 30 },
          { key: "note", label: "설명", type: "text", required: true, max: 100 },
        ],
      },
      { key: "examples", label: "사용 예시", type: "strings", itemLabel: "예시", max: 80 },
    ],
  },
  contents: {
    kind: "list",
    title: "콘텐츠",
    itemLabel: "콘텐츠",
    idField: "id",
    create: () => ({ id: rid("content"), name: "", category: "battle", description: "", tags: [], players: "" }),
    summary: (c) => `${c.name || "새 콘텐츠"} · ${contentCategories.find((x) => x.id === c.category)?.title ?? ""}`,
    fields: [
      { key: "name", label: "이름", type: "text", required: true, max: 40 },
      { key: "category", label: "분류", type: "select", required: true, options: contentCategories.map((c) => ({ value: c.id, label: c.title })) },
      { key: "description", label: "설명", type: "textarea", required: true, max: 300 },
      { key: "tags", label: "태그", type: "strings", itemLabel: "태그", max: 20, help: "PvE, PvP, SOLO, CO-OP 은 강조색으로 표시됩니다." },
      { key: "players", label: "참여 인원 (모르면 비워 두세요)", type: "text", max: 20, placeholder: "예: 최대 4인" },
    ],
  },
  items: {
    kind: "list",
    title: "아이템 도감",
    description: "아이템별 설명·사용 방법·획득 방법은 각 아이템 상세 페이지에서 수정합니다.",
    itemLabel: "아이템",
    idField: "key",
    create: () => ({ key: rid("item"), name: "" }),
    summary: (i) => String(i.name || "새 아이템"),
    fields: [{ key: "name", label: "아이템 이름", type: "text", required: true, max: 40 }],
  },
  catalog: {
    kind: "list",
    title: "보상 아이템 이름",
    description: "API 보상 상자 구성품 등에 쓰이는 아이템 이름입니다. 아이템 도감에 있는 아이템(텔포권 등)의 이름은 '아이템 도감'에서 바꿉니다. 새 아이템을 추가하면 상자 구성품에서 고를 수 있습니다.",
    itemLabel: "아이템",
    idField: "key",
    create: () => ({ key: rid("reward"), name: "" }),
    summary: (i) => String(i.name || "새 아이템"),
    fields: [{ key: "name", label: "아이템 이름", type: "text", required: true, max: 40 }],
  },
  systems: {
    kind: "list",
    title: "시스템",
    itemLabel: "시스템",
    idField: "id",
    create: () => ({ id: rid("system"), group: systemGroups[0].id, name: "", description: "", icon: "sliders", command: "" }),
    summary: (s) => `${s.name || "새 시스템"} · ${systemGroups.find((g) => g.id === s.group)?.title ?? ""}`,
    fields: [
      { key: "name", label: "이름", type: "text", required: true, max: 40 },
      { key: "group", label: "분류", type: "select", required: true, options: systemGroups.map((g) => ({ value: g.id, label: g.title })) },
      { key: "description", label: "설명", type: "textarea", required: true, max: 300 },
      { key: "icon", label: "아이콘", type: "select", required: true, options: Object.entries(SYSTEM_ICONS).map(([value, v]) => ({ value, label: v.label })) },
      { key: "command", label: "관련 명령어", type: "select", allowEmpty: true, options: (d) => d.commands.map((c) => ({ value: c.id, label: c.syntax })) },
    ],
  },
  playerApiTiers: {
    kind: "list",
    title: "플레이어 API 보상",
    itemLabel: "보상 구간",
    create: () => ({ api: 0, box: "origin", count: 1 }),
    summary: (t, d) => `${Number(t.api).toLocaleString("ko-KR")}개 → ${d.boxNames?.[t.box as BoxId] || boxes[t.box as BoxId]?.name || ""}${t.count != null ? ` ${t.count}개` : ""}`,
    fields: tierFields,
  },
  ownerApiTiers: {
    kind: "list",
    title: "서버장 API 보상",
    itemLabel: "보상 구간",
    create: () => ({ api: 0, box: "premium-hyper", count: null }),
    summary: (t, d) => `${Number(t.api).toLocaleString("ko-KR")}개 → ${d.boxNames?.[t.box as BoxId] || boxes[t.box as BoxId]?.name || ""}${t.count != null ? ` ${t.count}개` : ""}`,
    fields: tierFields,
  },
  boxContents: {
    kind: "object",
    title: "보상 상자 구성품",
    description: "목록에 없는 아이템은 '보상 아이템 이름'에 먼저 추가하면 선택할 수 있습니다.",
    fields: Object.values(boxes).map((b) => ({ key: b.id, label: b.name, type: "objects" as const, itemLabel: "구성품", fields: boxContentFields })),
  },
  boxNames: {
    kind: "object",
    title: "보상 상자 이름",
    description: "API 보상 표, 상자 제목, 아이템 상세의 '관련 정보', 통합 검색에 함께 반영됩니다.",
    fields: Object.values(boxes).map((b) => ({ key: b.id, label: `${b.name} (원래 이름)`, type: "text" as const, required: true, max: 40 })),
  },
};

/* ───────────── 검증 ───────────── */

const DEFAULT_TEXT_MAX = 2000;
const MAX_LIST = 300;

function resolveOptions(o: OptionsSource, data: SiteDataSet) {
  return typeof o === "function" ? o(data) : o;
}

function clean(field: Field, raw: unknown, data: SiteDataSet, path: string): unknown {
  const fail = (msg: string): never => {
    throw new Error(`${path}: ${msg}`);
  };
  switch (field.type) {
    case "text":
    case "textarea": {
      const v = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : "";
      if (field.type === "text" && v.includes("\n")) fail("줄바꿈을 넣을 수 없습니다");
      if (field.required && !v) fail("값을 입력해 주세요");
      if (v.length > (field.max ?? DEFAULT_TEXT_MAX)) fail(`${field.max ?? DEFAULT_TEXT_MAX}자 이하로 입력해 주세요`);
      return v;
    }
    case "select": {
      const v = typeof raw === "string" ? raw : "";
      if (!v && (field.allowEmpty || !field.required)) return "";
      if (!resolveOptions(field.options, data).some((o) => o.value === v)) fail("목록에 있는 값을 골라 주세요");
      return v;
    }
    case "boolean":
      return raw === true;
    case "number": {
      if ((raw === null || raw === "" || raw === undefined) && field.nullable) return null;
      const n = Number(raw);
      if (!Number.isFinite(n)) fail("숫자를 입력해 주세요");
      if (field.min !== undefined && n < field.min) fail(`${field.min} 이상이어야 합니다`);
      if (field.max !== undefined && n > field.max) fail(`${field.max} 이하여야 합니다`);
      return n;
    }
    case "strings": {
      if (!Array.isArray(raw)) return [];
      if (raw.length > MAX_LIST) fail("항목이 너무 많습니다");
      return raw
        .map((x) => (typeof x === "string" ? x.trim() : ""))
        .filter(Boolean)
        .map((x, i) => (x.length > (field.max ?? 200) ? fail(`${i + 1}번째 항목이 너무 깁니다`) : x));
    }
    case "selects": {
      if (!Array.isArray(raw)) return [];
      const opts = resolveOptions(field.options, data);
      // 같은 항목을 두 번 고른 경우 한 번만 남깁니다
      return [...new Set(raw.filter((x): x is string => typeof x === "string" && opts.some((o) => o.value === x)))];
    }
    case "objects": {
      if (!Array.isArray(raw)) return [];
      if (raw.length > MAX_LIST) fail("항목이 너무 많습니다");
      return raw.map((o, i) => cleanObject(field.fields, o, data, `${path} ${i + 1}번째`));
    }
  }
}

function cleanObject(fields: Field[], raw: unknown, data: SiteDataSet, path: string) {
  const src = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const out: Record<string, unknown> = {};
  for (const f of fields) out[f.key] = clean(f, src[f.key], data, `${path} · ${f.label}`);
  return out;
}

const ID_RE = /^[a-z0-9][a-z0-9-]{0,47}$/;

/**
 * 저장 전 검증·정리. 문제가 있으면 한국어 오류 메시지를 담아 예외를 던집니다.
 * data: 다른 묶음을 참조하는 선택지(콘텐츠·명령어 목록 등)를 확인하기 위한 현재 전체 데이터
 */
export function validateDataset(key: DatasetKey, raw: unknown, data: SiteDataSet): unknown {
  const schema = SCHEMAS[key];
  if (!schema) throw new Error("알 수 없는 데이터입니다.");
  switch (schema.kind) {
    case "text": {
      const v = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : "";
      if (v.length > (schema.max ?? DEFAULT_TEXT_MAX)) throw new Error(`${schema.max}자 이하로 입력해 주세요.`);
      return v;
    }
    case "strings":
      return clean({ key, label: schema.title, type: "strings", max: schema.max }, raw, data, schema.title);
    case "object": {
      const obj = cleanObject(schema.fields, raw, data, schema.title);
      if (key === "site" && !Number.isFinite(Date.parse(String(obj.openAt))))
        throw new Error("서버 오픈 일시 형식이 올바르지 않습니다. 예: 2026-12-13T16:00:00+09:00");
      return obj;
    }
    case "list": {
      if (!Array.isArray(raw)) throw new Error("목록 형식이 아닙니다.");
      if (raw.length > (schema.max ?? MAX_LIST)) throw new Error("항목이 너무 많습니다.");
      const seen = new Set<string>();
      return raw.map((item, i) => {
        const obj = cleanObject(schema.fields, item, data, `${schema.itemLabel} ${i + 1}번째`);
        if (schema.idField) {
          const id = (item as Record<string, unknown>)?.[schema.idField];
          if (typeof id !== "string" || !ID_RE.test(id)) throw new Error(`${schema.itemLabel} ${i + 1}번째: 내부 ID가 올바르지 않습니다.`);
          if (seen.has(id)) throw new Error(`${schema.itemLabel} ${i + 1}번째: 중복된 항목입니다.`);
          seen.add(id);
          obj[schema.idField] = id;
          // 서버 규칙의 기존 이미지 자리 연결 유지
          const images = (item as Record<string, unknown>)?.images;
          if (key === "serverRules" && Array.isArray(images)) obj.images = images.filter((x) => typeof x === "string");
          // 명령어 원문 표기 유지
          const command = (item as Record<string, unknown>)?.command;
          if (key === "commands" && typeof command === "string") obj.command = command;
        }
        return obj;
      });
    }
  }
}
