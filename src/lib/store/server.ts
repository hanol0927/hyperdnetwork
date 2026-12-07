import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { BlobNotFoundError, BlobPreconditionFailedError, head, put } from "@vercel/blob";
import { emptyStore, type PublicSiteData, type SiteStore } from "./types";

/**
 * 관리자 데이터 저장소
 *
 * - 배포(Vercel): Vercel Blob — BLOB_READ_WRITE_TOKEN 환경 변수가 있으면 사용
 *   · 데이터:  hyperd/store.json (한 파일)
 *   · 이미지:  hyperd/images/<에셋 ID>-<무작위>.<확장자>
 * - 로컬 개발: Blob 토큰이 없으면 .data/store.json 과 public/uploads/ 에 저장
 * - 이미지를 교체·되돌려도 이전 파일은 지우지 않습니다. 옛 주소를 담은 캐시된 페이지가
 *   잠시 남아 있을 수 있어, 바로 지우면 이미지가 깨지기 때문입니다.
 * - 배포 환경에서 토큰이 없으면 읽기는 빈 데이터, 쓰기는 오류(저장소 미연결)
 */

const STORE_PATH = "hyperd/store.json";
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
  };
}

/** 원본에서 직접 읽기 (캐시 없음). etag는 동시 저장 충돌 감지용 */
async function readRaw(): Promise<{ store: SiteStore; etag?: string }> {
  const mode = storageMode();
  if (mode === "blob") {
    // 1) head(): Blob API에서 직접 받는 최신 메타데이터 — 조건부 쓰기에 쓸 etag의 기준
    let meta;
    try {
      meta = await head(STORE_PATH);
    } catch (e) {
      if (e instanceof BlobNotFoundError) return { store: emptyStore() };
      throw e;
    }
    // 2) 본문: 공개 URL은 CDN에 최대 60초 캐시되므로, etag를 쿼리에 붙여 항상 최신 버전을 받습니다.
    //    (캐시된 옛 내용을 읽으면 etag가 어긋나 저장이 실패하거나, 지워진 이미지 주소가 다시 쓰일 수 있음)
    const res = await fetch(`${meta.url}?v=${encodeURIComponent(meta.etag)}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`저장소를 읽지 못했습니다 (${res.status})`);
    return { store: normalize(await res.json()), etag: meta.etag };
  }
  if (mode === "local") {
    try {
      return { store: normalize(JSON.parse(await readFile(LOCAL_FILE, "utf8"))) };
    } catch {
      return { store: emptyStore() };
    }
  }
  return { store: emptyStore() };
}

/** 페이지 렌더링용 — 저장 시 무효화되는 캐시 */
export const getStore = unstable_cache(
  async () => {
    try {
      return (await readRaw()).store;
    } catch (e) {
      console.error("[store] 읽기 실패", e);
      return emptyStore();
    }
  },
  // 키를 바꾸면 이전 배포의 캐시를 버리고 새로 읽습니다.
  // revalidate: 저장 시 즉시 무효화되지만, 혹시 어긋난 캐시가 남아도 5분 안에 스스로 바로잡힙니다.
  ["hyperd-site-store-v2"],
  { tags: [TAG], revalidate: 300 },
);

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const s = await getStore();
  return { images: s.images, contents: s.contents, items: s.items };
}

/**
 * 읽기 → 수정 → 쓰기. Blob에서는 etag 조건부 쓰기로 다른 관리자의 동시 저장을 덮어쓰지 않으며,
 * 충돌하면 최신 데이터로 한 번 더 시도합니다.
 */
export async function updateStore<T>(mutate: (s: SiteStore) => T): Promise<T> {
  const mode = storageMode();
  if (mode === "none") throw new StorageUnavailableError();

  for (let attempt = 0; attempt < 3; attempt++) {
    const { store, etag } = await readRaw();
    const result = mutate(store);
    const body = JSON.stringify(store);
    try {
      if (mode === "blob") {
        await put(STORE_PATH, body, {
          access: "public",
          contentType: "application/json",
          addRandomSuffix: false,
          cacheControlMaxAge: 60,
          ...(etag ? { ifMatch: etag } : { allowOverwrite: true }),
        });
      } else {
        await mkdir(LOCAL_DIR, { recursive: true });
        await writeFile(LOCAL_FILE, body, "utf8");
      }
      revalidateAll();
      return result;
    } catch (e) {
      const conflict = e instanceof BlobPreconditionFailedError || (e instanceof Error && /precondition/i.test(e.message));
      if (conflict && attempt < 2) {
        await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
        continue;
      }
      if (conflict) throw new Error("다른 저장 작업과 겹쳤습니다. 잠시 후 다시 시도해 주세요.");
      throw e;
    }
  }
  throw new Error("저장 충돌이 반복되었습니다. 잠시 후 다시 시도해 주세요.");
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
