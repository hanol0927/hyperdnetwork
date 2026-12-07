import { requireAdmin } from "@/lib/admin-auth";
import { resolveAssetDef } from "@/data/assets";
import { StorageUnavailableError, updateStore } from "@/lib/store/server";

/** 사진 자리 숨기기/다시 표시: { assetId, hidden } */
export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const b = (await req.json().catch(() => null)) as { assetId?: unknown; hidden?: unknown } | null;
  const assetId = typeof b?.assetId === "string" ? b.assetId : "";
  if (!resolveAssetDef(assetId)) return Response.json({ error: "알 수 없는 사진 자리입니다." }, { status: 400 });
  const hidden = b?.hidden === true;
  try {
    await updateStore((s) => {
      const set = new Set(s.hiddenAssets);
      if (hidden) set.add(assetId);
      else set.delete(assetId);
      s.hiddenAssets = [...set];
    });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "저장하지 못했습니다." },
      { status: e instanceof StorageUnavailableError ? 503 : 500 },
    );
  }
}
