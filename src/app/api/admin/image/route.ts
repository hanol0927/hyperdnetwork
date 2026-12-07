import { requireAdmin } from "@/lib/admin-auth";
import { assetById } from "@/data/assets";
import { deleteImageFile, saveImageFile, StorageUnavailableError, updateStore } from "@/lib/store/server";
import { IMAGE_TYPES, LIMITS } from "@/lib/store/types";

function fail(e: unknown) {
  const status = e instanceof StorageUnavailableError ? 503 : 500;
  return Response.json({ error: e instanceof Error ? e.message : "저장하지 못했습니다." }, { status });
}

/** 이미지 등록·교체: multipart/form-data { assetId, file, width, height } */
export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const form = await req.formData().catch(() => null);
  const assetId = String(form?.get("assetId") ?? "");
  const file = form?.get("file");
  const width = Math.round(Number(form?.get("width")));
  const height = Math.round(Number(form?.get("height")));

  if (!assetById[assetId]) return Response.json({ error: "알 수 없는 이미지 자리입니다." }, { status: 400 });
  if (!(file instanceof File)) return Response.json({ error: "이미지 파일이 없습니다." }, { status: 400 });
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type))
    return Response.json({ error: "PNG, JPG, WebP, GIF, AVIF 이미지만 올릴 수 있습니다." }, { status: 415 });
  if (file.size > LIMITS.imageBytes) return Response.json({ error: "이미지가 4MB를 넘습니다." }, { status: 413 });
  if (!(width > 0 && height > 0 && width <= 10000 && height <= 10000))
    return Response.json({ error: "이미지 크기를 읽지 못했습니다." }, { status: 400 });

  try {
    const url = await saveImageFile(assetId, file);
    const previous = await updateStore((s) => {
      const prev = s.images[assetId]?.url;
      s.images[assetId] = { url, width, height, updatedAt: new Date().toISOString() };
      return prev;
    });
    await deleteImageFile(previous);
    return Response.json({ ok: true, url });
  } catch (e) {
    return fail(e);
  }
}

/** 등록한 이미지 삭제 → 원래 자리(플레이스홀더 또는 기본 파일)로 돌아감 */
export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const assetId = new URL(req.url).searchParams.get("assetId") ?? "";
  if (!assetById[assetId]) return Response.json({ error: "알 수 없는 이미지 자리입니다." }, { status: 400 });
  try {
    const previous = await updateStore((s) => {
      const prev = s.images[assetId]?.url;
      delete s.images[assetId];
      return prev;
    });
    await deleteImageFile(previous);
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
