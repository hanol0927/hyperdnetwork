import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { del, get, list, put } from "@vercel/blob";
import { emptyStore, type PublicSiteData, type SiteStore } from "./types";
import { defaultData } from "@/data/defaults";
import type { SiteDataSet } from "@/lib/data/types";

/**
 * 관리자 데이터 저장소
 *
 * - 배포(Vercel): Vercel Blob — BLOB_READ_WRITE_TOKEN 환경 변수가 있으면 사용
 *   · 데이터:  hyperd/store/v-<시각>-<무작위>.json  (저장할 때마다 새 파일, 덮어쓰지 않음)
 *   · 이미지:  hyperd/images/<에셋 ID>-<무작위>.<확장자>
 *   공개 Blob 주소는 지역별 CDN에 캐시되어, 같은 주소를 덮어쓰면 지역마다 옛 내용이 남습니다.
 *   그래서 데이터는 항상 새 주소로 저장하고, 최신 버전은 list()(캐시 없는 Blob API)로 찾습니다.
 *   각 버전 파일의 내용은 바뀌지 않으므로 CDN 캐시와 상관없이 항상 정확합니다.
 * - 로컬 개발: Blob 토큰이 없으면 .data/store.json 과 public/uploads/ 에 저장
 * - 이미지를 교체·되돌려도 이전 파일은 지우지 않습니다. 옛 주소를 담은 캐시된 페이지가
 *   잠시 남아 있을 수 있어, 바로 지우면 이미지가 깨지기 때문입니다.
 * - 배포 환경에서 토큰이 없으면 읽기는 빈 데이터, 쓰기는 오류(저장소 미연결)
 */

const VERSION_PREFIX = "hyperd/store/";
const LEGACY_PATH = "hyperd/store.json";
const KEEP_VERSIONS = 20;
const TAG = "site-store";
const LOCAL_DIR = join(process.cwd(), ".data");
const LOCAL_FILE = join(LOCAL_DIR, "store.json");
const LOCAL_UPLOADS = join(process.cwd(), "public", "uploads");

export type StorageMode = "blob" | "local" | "none";

export function storageMode(): StorageMode {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.NODE_ENV === "development") return "local";
  return "none";
}

export class StorageUnavailableError extends Error {
  constructor() {
    super("이미지·데이터 저장소가 연결되지 않았습니다. Vercel 프로젝트에 Blob 저장소를 연결해 주세요.");
  }
}

function normalize(raw: unknown): SiteStore {
  const base = emptyStore();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<SiteStore>;
  return {
    version: 1,
    images: r.images && typeof r.images === "object" ? r.images : base.images,
    contents: r.contents && typeof r.contents === "object" ? r.contents : base.contents,
    items: r.items && typeof r.items === "object" ? r.items : base.items,
    patchNotes: Array.isArray(r.patchNotes) ? r.patchNotes : base.patchNotes,
    data: r.data && typeof r.data === "object" ? r.data : base.data,
    hiddenAssets: Array.isArray(r.hiddenAssets) ? r.hiddenAssets.filter((x) => typeof x === "string") : base.hiddenAssets,
  };
}

/** 저장된 버전 목록 (최신 순) — list()는 CDN을 거치지 않는 Blob API입니다. */
async function listVersions() {
  const { blobs } = await list({ prefix: VERSION_PREFIX, limit: 1000 });
  return blobs.sort((x, y) => new Date(y.uploadedAt).getTime() - new Date(x.uploadedAt).getTime());
}

/** 원본에서 직접 읽기 (캐시 없음) */
async function readRaw(): Promise<SiteStore> {
  const mode = storageMode();
  if (mode === "blob") {
    const [latest] = await listVersions();
    if (latest) {
      // 버전 파일은 내용이 절대 바뀌지 않으므로 CDN을 거쳐도 항상 정확합니다.
      const res = await fetch(latest.url, { cache: "no-store" });
      if (!res.ok) throw new Error(`저장소를 읽지 못했습니다 (${res.status})`);
      return normalize(await res.json());
    }
    // 이전 방식(hyperd/store.json 한 파일)으로 저장된 데이터 이전: 원본 저장소에서 직접 읽기
    const legacy = await get(LEGACY_PATH, { access: "public", useCache: false }).catch(() => null);
    if (legacy && legacy.statusCode === 200) return normalize(await new Response(legacy.stream).json());
    return emptyStore();
  }
  if (mode === "local") {
    try {
      return normalize(JSON.parse(await readFile(LOCAL_FILE, "utf8")));
    } catch {
      return emptyStore();
    }
  }
  return emptyStore();
}

/** 페이지 렌더링용 — 저장 시 무효화되는 캐시 */
const cachedStore = unstable_cache(
  async () => {
    try {
      return await readRaw();
    } catch (e) {
      console.error("[store] 읽기 실패", e);
      return emptyStore();
    }
  },
  // 키를 바꾸면 이전 배포의 캐시를 버리고 새로 읽습니다. 저장할 때마다 태그로 즉시 무효화됩니다.
  ["hyperd-site-store-v4"],
  { tags: [TAG] },
);

/** 캐시에 예전 형식으로 저장된 값이 있어도 항상 최신 형식으로 맞춰서 돌려줍니다. */
export async function getStore(): Promise<SiteStore> {
  return normalize(await cachedStore());
}

/** 원본 기본값 + 관리자가 저장한 묶음 = 사이트에 보이는 최종 데이터 */
export function mergeData(s: SiteStore): SiteDataSet {
  const data = { ...defaultData, ...s.data } as SiteDataSet;
  // 상자 구성품은 상자별로 병합 (새 상자가 생겨도 기본값 유지)
  data.boxContents = { ...defaultData.boxContents, ...(s.data.boxContents ?? {}) };
  data.boxNames = { ...defaultData.boxNames, ...(s.data.boxNames ?? {}) };
  // 이전 방식(콘텐츠 설명 개별 덮어쓰기) 반영 — 콘텐츠 묶음을 한 번 저장하면 그 안에 포함됩니다.
  if (!s.data.contents)
    data.contents = data.contents.map((c) => (s.contents[c.id]?.description ? { ...c, description: s.contents[c.id].description! } : c));
  return data;
}

export async function getData(): Promise<SiteDataSet> {
  return mergeData(await getStore());
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const s = await getStore();
  return { images: s.images, contents: s.contents, items: s.items, hiddenAssets: s.hiddenAssets, data: mergeData(s), overridden: Object.keys(s.data) };
}

/** 같은 서버 인스턴스 안에서 저장이 겹치지 않도록 순서대로 처리 */
let queue: Promise<unknown> = Promise.resolve();

/** 읽기 → 수정 → 새 버전으로 쓰기 */
export async function updateStore<T>(mutate: (s: SiteStore) => T): Promise<T> {
  const mode = storageMode();
  if (mode === "none") throw new StorageUnavailableError();

  const run = async () => {
    const store = await readRaw();
    const result = mutate(store);
    const body = JSON.stringify(store);
    if (mode === "blob") {
      await put(`${VERSION_PREFIX}v-${Date.now()}.json`, body, {
        access: "public",
        contentType: "application/json",
        addRandomSuffix: true,
        // 내용이 바뀌지 않는 파일이므로 오래 캐시해도 안전
        cacheControlMaxAge: 60 * 60 * 24 * 365,
      });
      await pruneVersions();
    } else {
      await mkdir(LOCAL_DIR, { recursive: true });
      await writeFile(LOCAL_FILE, body, "utf8");
    }
    revalidateAll();
    return result;
  };
  const next = queue.then(run, run);
  queue = next.catch(() => {});
  return next;
}

/** 오래된 데이터 버전 정리 (최근 20개 보관 — 실수했을 때 Blob 화면에서 되살릴 수 있도록) */
async function pruneVersions() {
  try {
    const old = (await listVersions()).slice(KEEP_VERSIONS);
    if (old.length) await del(old.map((b) => b.url));
  } catch (e) {
    console.warn("[store] 이전 버전 정리 실패", e);
  }
}

/** 저장 직후 모든 페이지가 다음 방문 때 새 데이터로 다시 만들어지도록 */
export function revalidateAll() {
  revalidateTag(TAG, { expire: 0 });
  revalidatePath("/", "layout");
}

const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export async function saveImageFile(assetId: string, file: File): Promise<string> {
  const mode = storageMode();
  if (mode === "none") throw new StorageUnavailableError();
  const ext = EXT[file.type] ?? "bin";
  const safeId = assetId.replace(/[^a-z0-9.-]/gi, "_");
  if (mode === "blob") {
    const blob = await put(`hyperd/images/${safeId}.${ext}`, file, {
      access: "public",
      contentType: file.type,
      addRandomSuffix: true,
    });
    return blob.url;
  }
  const name = `${safeId}-${Date.now().toString(36)}.${ext}`;
  await mkdir(LOCAL_UPLOADS, { recursive: true });
  await writeFile(join(LOCAL_UPLOADS, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${name}`;
}
