import { requireAdmin } from "@/lib/admin-auth";
import { SCHEMAS, validateDataset } from "@/lib/data/schemas";
import type { DatasetKey } from "@/lib/data/types";
import { mergeData, StorageUnavailableError, updateStore } from "@/lib/store/server";

function fail(e: unknown, fallback = 400) {
  return Response.json(
    { error: e instanceof Error ? e.message : "저장하지 못했습니다." },
    { status: e instanceof StorageUnavailableError ? 503 : fallback },
  );
}

const isKey = (k: unknown): k is DatasetKey => typeof k === "string" && Object.hasOwn(SCHEMAS, k);

/** 데이터 묶음 저장: { key, value } */
export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const b = (await req.json().catch(() => null)) as { key?: unknown; value?: unknown } | null;
  if (!isKey(b?.key)) return Response.json({ error: "알 수 없는 데이터입니다." }, { status: 400 });
  const key = b.key;
  try {
    await updateStore((s) => {
      // 다른 묶음을 참조하는 선택지는 저장 시점의 최신 데이터로 검증
      const value = validateDataset(key, b.value, mergeData(s));
      (s.data as Record<string, unknown>)[key] = value;
    });
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

/** 원본으로 되돌리기: ?key= */
export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const key = new URL(req.url).searchParams.get("key");
  if (!isKey(key)) return Response.json({ error: "알 수 없는 데이터입니다." }, { status: 400 });
  try {
    await updateStore((s) => {
      delete (s.data as Record<string, unknown>)[key];
    });
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
