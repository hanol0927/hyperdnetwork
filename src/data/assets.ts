/**
 * 이미지 에셋 중앙 설정
 *
 * 모든 이미지의 경로·대체 텍스트·용도·권장 규격을 이 파일에서 관리합니다.
 * 파일을 public/ 아래 지정된 경로에 추가하면 플레이스홀더가 자동으로 실제 이미지로 바뀝니다.
 * (dev / build 시작 시 scripts/scan-assets.mjs 가 파일 존재 여부를 다시 확인합니다.)
 */
import { contents } from "./contents";
import { contentDetailSlots } from "./contents";
import { commands } from "./commands";
import { itemCatalog, itemDetailSlots, wikiItems } from "./items";
import { allSystems } from "./systems";
import { boxes } from "./api-rewards";
import manifest from "./generated/asset-manifest.json";
import type { SiteDataSet } from "@/lib/data/types";

export type AssetRatio = "21/9" | "16/9" | "1/1" | "3/4" | "auto";
export type AssetFit = "cover" | "contain";

export type AssetDef = {
  id: string;
  src: string;
  alt: string;
  /** 이미지 용도 (플레이스홀더·인벤토리에 표시) */
  purpose: string;
  /** 적용 페이지 */
  page: string;
  ratio: AssetRatio;
  /** 권장 해상도 */
  size: string;
  fit: AssetFit;
  /** 픽셀 아트 — 보간 없이 표시 */
  pixel?: boolean;
  /** 선택 이미지: 실제 서비스에서 미등록 시 영역 자체를 표시하지 않음 */
  optional?: boolean;
};

const SPEC = {
  hero: { ratio: "21/9", size: "2560 × 1097", fit: "cover" },
  banner: { ratio: "21/9", size: "1920 × 823", fit: "cover" },
  thumb: { ratio: "16/9", size: "1280 × 720", fit: "cover" },
  shot: { ratio: "16/9", size: "1920 × 1080", fit: "contain" },
  item: { ratio: "1/1", size: "256 × 256", fit: "contain", pixel: true },
  box: { ratio: "1/1", size: "512 × 512", fit: "contain" },
  person: { ratio: "3/4", size: "768 × 1024", fit: "cover" },
  badge: { ratio: "1/1", size: "256 × 256", fit: "contain", pixel: true },
  gui: { ratio: "auto", size: "원본 해상도 유지", fit: "contain" },
} as const;

const list: AssetDef[] = [];
const add = (a: Omit<AssetDef, "ratio" | "size" | "fit"> & { spec: keyof typeof SPEC }) => {
  const { spec, ...rest } = a;
  list.push({ ...SPEC[spec], ...rest } as AssetDef);
};

/* 브랜드 / 홈 */
list.push({
  id: "brand.logo",
  src: "/images/brand/logo.png",
  alt: "하이퍼드 네트워크 로고",
  purpose: "헤더·사이드바 서버 로고",
  page: "공통",
  ratio: "1/1",
  size: "SVG 또는 고해상도 PNG",
  fit: "contain",
});
add({ id: "home.hero", src: "/images/home/hero.webp", alt: "하이퍼드 네트워크 서버 전경", purpose: "메인 히어로 서버 전경", page: "홈", spec: "hero", optional: true });
add({ id: "home.world", src: "/images/home/server-world.webp", alt: "하이퍼드 네트워크 월드", purpose: "서버 월드 소개", page: "홈", spec: "banner", optional: true });
add({ id: "brand.mascot", src: "/images/brand/mascot.png", alt: "하이퍼드 네트워크 마스코트", purpose: "포켓몬 또는 서버 마스코트", page: "홈", spec: "person", optional: true });

/* 서버 규칙 */
add({ id: "rules.strip-mining", src: "/images/rules/strip-mining.webp", alt: "야생 일자굴 채굴 금지 사례", purpose: "일자굴 금지 사례", page: "서버 규칙", spec: "shot", optional: true });
add({ id: "rules.farm-limit", src: "/images/rules/farm-limit.webp", alt: "마을 농사 2층 제한 사례", purpose: "마을 농사 2층 제한 사례", page: "서버 규칙", spec: "shot", optional: true });
add({ id: "rules.compare", src: "/images/rules/compare.webp", alt: "허용 사례와 금지 사례 비교", purpose: "허용·금지 사례 비교", page: "서버 규칙", spec: "shot", optional: true });

/* 체육관 */
add({ id: "gym.overview", src: "/images/gym/screenshots/overview.webp", alt: "체육관 전경", purpose: "체육관 전경", page: "체육관 규칙", spec: "shot", optional: true });
add({ id: "gym.leader", src: "/images/gym/screenshots/leader.webp", alt: "체육관 관장", purpose: "체육관 관장 이미지", page: "체육관 규칙", spec: "shot", optional: true });
add({ id: "gym.battle-start", src: "/images/gym/screenshots/battle-start.webp", alt: "체육관 배틀 시작 화면", purpose: "배틀 시작 화면", page: "체육관 규칙", spec: "shot", optional: true });
add({ id: "gym.entry", src: "/images/gym/screenshots/entry.webp", alt: "포켓몬 엔트리 설정 화면", purpose: "포켓몬 엔트리 설정 화면", page: "체육관 규칙", spec: "shot", optional: true });
add({ id: "gym.level-limit", src: "/images/gym/screenshots/level-limit.webp", alt: "체육관 레벨 제한 안내", purpose: "레벨 제한 안내 이미지", page: "체육관 규칙", spec: "shot", optional: true });
add({ id: "gym.banned-balloon", src: "/images/items/balloon.png", alt: "풍선", purpose: "금지 아이템 텍스처 (풍선)", page: "체육관 규칙", spec: "item" });

/* 명령어 */
for (const c of commands) {
  add({ id: `commands.${c.id}`, src: `/images/commands/${c.id}.webp`, alt: `${c.command} 실행 화면`, purpose: `${c.command} 실행 결과`, page: "명령어", spec: "gui", optional: true });
}

/* 아이템 — 공통 에셋 (도감·보상 상자에서 재사용) */
for (const i of itemCatalog) {
  add({ id: `item.${i.key}`, src: `/images/items/${i.file}`, alt: i.name, purpose: `${i.name} 아이템 이미지`, page: "아이템 · API 보상", spec: "item" });
}
for (const w of wikiItems) {
  const name = itemCatalog.find((i) => i.key === w.key)?.name ?? w.key;
  for (const s of itemDetailSlots) {
    add({ id: `item.${w.key}.${s.suffix}`, src: `/images/items/${w.key}/${s.suffix}.webp`, alt: `${name} — ${s.label}`, purpose: `${name} · ${s.label}`, page: "아이템 상세", spec: "gui", optional: true });
  }
}

/* 콘텐츠 */
for (const c of contents) {
  add({ id: `content.${c.id}`, src: `/images/contents/${c.id}/thumbnail.webp`, alt: `${c.name} 대표 이미지`, purpose: `${c.name} 대표 썸네일`, page: "콘텐츠 · 홈", spec: "thumb" });
  add({ id: `content.${c.id}.banner`, src: `/images/contents/${c.id}/banner.webp`, alt: `${c.name} 배너`, purpose: `${c.name} 상세 배너`, page: "콘텐츠 상세", spec: "banner", optional: true });
  for (const s of contentDetailSlots) {
    add({ id: `content.${c.id}.${s.suffix}`, src: `/images/contents/${c.id}/${s.suffix}.webp`, alt: `${c.name} — ${s.label}`, purpose: `${c.name} · ${s.label}`, page: "콘텐츠 상세", spec: "shot", optional: true });
  }
}

/* 시스템 GUI */
const systemFiles: Record<string, [string, string][]> = {
  storage: [
    ["systems.storage", "개인 창고 GUI"],
    ["systems.chest-shortcuts", "상자 정리 단축키"],
  ],
};
for (const s of allSystems) {
  const entries = systemFiles[s.id] ?? [[`systems.${s.id}`, `${s.name} 화면`]];
  for (const [id, label] of entries) {
    add({ id, src: `/images/systems/${id.split(".")[1]}.webp`, alt: label, purpose: label, page: "시스템", spec: "gui", optional: true });
  }
}

/* API 보상 상자 */
for (const b of Object.values(boxes)) {
  add({ id: `box.${b.id}`, src: `/images/rewards/api/${b.id}.png`, alt: b.name, purpose: `${b.name} 이미지`, page: "API 보상", spec: "box" });
}

export const assets: AssetDef[] = list;
export const assetById: Record<string, AssetDef> = Object.fromEntries(list.map((a) => [a.id, a]));

type ManifestFiles = Record<string, { w: number; h: number }>;
const files = (manifest as { files: ManifestFiles }).files;

export function assetFile(src: string) {
  return files[src];
}

/**
 * 관리자가 새로 추가한 콘텐츠·아이템·명령어·시스템·버그 아이템의 이미지 자리.
 * 고정 목록에 없는 ID라도 정해진 형식이면 규격을 자동으로 만들어 줍니다.
 */
const SLUG = "[a-z0-9][a-z0-9-]{0,47}";
const PATTERNS: { re: RegExp; make: (m: RegExpMatchArray, name: string) => Omit<AssetDef, "id"> }[] = [
  {
    re: new RegExp(`^content\\.(${SLUG})$`),
    make: (m, n) => ({ ...SPEC.thumb, src: `/images/contents/${m[1]}/thumbnail.webp`, alt: `${n} 대표 이미지`, purpose: `${n} 대표 썸네일`, page: "콘텐츠 · 홈" }),
  },
  {
    re: new RegExp(`^content\\.(${SLUG})\\.banner$`),
    make: (m, n) => ({ ...SPEC.banner, src: `/images/contents/${m[1]}/banner.webp`, alt: `${n} 배너`, purpose: `${n} 상세 배너`, page: "콘텐츠 상세", optional: true }),
  },
  {
    re: new RegExp(`^content\\.(${SLUG})\\.(howto|play|reward)$`),
    make: (m, n) => {
      const label = contentDetailSlots.find((x) => x.suffix === m[2])!.label;
      return { ...SPEC.shot, src: `/images/contents/${m[1]}/${m[2]}.webp`, alt: `${n} — ${label}`, purpose: `${n} · ${label}`, page: "콘텐츠 상세", optional: true };
    },
  },
  {
    re: new RegExp(`^item\\.(${SLUG})$`),
    make: (m, n) => ({ ...SPEC.item, src: `/images/items/${m[1]}.png`, alt: n, purpose: `${n} 아이템 이미지`, page: "아이템 · API 보상" }),
  },
  {
    re: new RegExp(`^item\\.(${SLUG})\\.(tooltip|before|after|howto)$`),
    make: (m, n) => {
      const label = itemDetailSlots.find((x) => x.suffix === m[2])!.label;
      return { ...SPEC.gui, src: `/images/items/${m[1]}/${m[2]}.webp`, alt: `${n} — ${label}`, purpose: `${n} · ${label}`, page: "아이템 상세", optional: true };
    },
  },
  {
    re: new RegExp(`^commands\\.(${SLUG})$`),
    make: (m, n) => ({ ...SPEC.gui, src: `/images/commands/${m[1]}.webp`, alt: `${n} 실행 화면`, purpose: `${n} 실행 결과`, page: "명령어", optional: true }),
  },
  {
    re: new RegExp(`^systems\\.(${SLUG})$`),
    make: (m, n) => ({ ...SPEC.gui, src: `/images/systems/${m[1]}.webp`, alt: `${n} 화면`, purpose: `${n} 화면`, page: "시스템", optional: true }),
  },
  {
    re: new RegExp(`^bug\\.(${SLUG})$`),
    make: (m, n) => ({ ...SPEC.item, src: `/images/items/bug-${m[1]}.png`, alt: n, purpose: `금지 아이템 텍스처 (${n})`, page: "체육관 규칙" }),
  },
];

/** 고정 목록 또는 형식에 맞는 ID의 규격. name은 플레이스홀더·대체 텍스트에 쓰일 이름 */
export function resolveAssetDef(id: string, name?: string): AssetDef | undefined {
  if (assetById[id]) return assetById[id];
  for (const p of PATTERNS) {
    const m = id.match(p.re);
    if (m) return { id, ...p.make(m, name ?? m[1]) };
  }
  return undefined;
}

/** 버그 아이템 이미지 ID (기존 풍선은 원래 ID 유지) */
export const bugItemAssetId = (id: string) => (id === "balloon" ? "gym.banned-balloon" : `bug.${id}`);

/** 현재 데이터(관리자가 추가한 항목 포함)의 전체 이미지 자리 목록 — 이미지 관리 화면용 */
export function buildAssetDefs(data: SiteDataSet): (AssetDef & { name?: string })[] {
  const out: (AssetDef & { name?: string })[] = [...list];
  const seen = new Set(out.map((a) => a.id));
  const push = (id: string, name: string) => {
    if (seen.has(id)) return;
    const def = resolveAssetDef(id, name);
    if (def) {
      out.push({ ...def, name });
      seen.add(id);
    }
  };
  for (const c of data.contents) {
    push(`content.${c.id}`, c.name);
    push(`content.${c.id}.banner`, c.name);
    for (const s of contentDetailSlots) push(`content.${c.id}.${s.suffix}`, c.name);
  }
  for (const i of data.items) {
    push(`item.${i.key}`, i.name);
    for (const s of itemDetailSlots) push(`item.${i.key}.${s.suffix}`, i.name);
  }
  for (const c of data.commands) push(`commands.${c.id}`, c.syntax);
  for (const s of data.systems) push(`systems.${s.id}`, s.name);
  for (const b of data.bugItems) push(bugItemAssetId(b.id), b.name);
  return out;
}

/** 관리자가 올린 이미지(덮어쓰기)를 반영해 에셋을 해석합니다. */
export type ImageOverrides = Record<string, { url: string; width: number; height: number }>;

export function getAsset(id: string, overrides?: ImageOverrides, name?: string) {
  const def = resolveAssetDef(id, name);
  if (!def) return undefined;
  const o = overrides?.[id];
  if (o) return { ...def, src: o.url, exists: true, uploaded: true, width: o.width, height: o.height };
  const file = files[def.src];
  return { ...def, exists: Boolean(file), uploaded: false, width: file?.w, height: file?.h };
}

export type ResolvedAsset = NonNullable<ReturnType<typeof getAsset>>;
