"use client";

import { useRef, useState } from "react";
import { Eye, EyeOff, ImagePlus, Loader2, RotateCcw, Upload } from "lucide-react";
import type { ResolvedAsset } from "@/data/assets";
import { LIMITS, IMAGE_TYPES } from "@/lib/store/types";
import { useAdmin } from "./admin-context";
import { cn } from "@/lib/cn";

/** 4MB를 넘는 사진은 긴 변 2560px의 WebP로 줄여서 올립니다 (픽셀 아트는 원본 유지 우선). */
async function prepare(file: File, pixel: boolean): Promise<{ file: File; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  if (file.size <= LIMITS.imageBytes) {
    bitmap.close();
    return { file, width, height };
  }
  const max = pixel ? Math.max(width, height) : 2560;
  const scale = Math.min(1, max / Math.max(width, height));
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = !pixel;
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.9));
  if (!blob || blob.size > LIMITS.imageBytes) throw new Error("이미지를 4MB 이하로 줄이지 못했습니다. 더 작은 파일을 사용해 주세요.");
  return { file: new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" }), width: w, height: h };
}

async function setHidden(assetId: string, hidden: boolean) {
  const res = await fetch("/api/admin/image/visibility", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ assetId, hidden }),
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(json.error ?? "저장하지 못했습니다.");
}

/**
 * 숨긴 사진 자리 — 편집 모드에서만 얇은 줄로 보이고, 눌러서 다시 표시할 수 있습니다.
 * (방문자 화면에서는 자리 자체가 없습니다)
 */
export function HiddenAssetSlot({ asset, compact }: { asset: ResolvedAsset; compact?: boolean }) {
  const { reload } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex min-h-9 w-full flex-wrap items-center gap-2 rounded-[8px] border border-dashed border-line px-2.5 py-1.5 text-[12px] text-fg-3">
      <EyeOff className="size-3.5 shrink-0" aria-hidden />
      {!compact && <span className="min-w-0 flex-1 truncate">숨긴 사진 자리 · {asset.purpose}</span>}
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            await setHidden(asset.id, false);
            reload();
          } catch (e) {
            setError(e instanceof Error ? e.message : "실패했습니다.");
          } finally {
            setBusy(false);
          }
        }}
        className="inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-primary-tint px-2 py-1 text-primary disabled:opacity-60"
        aria-label={`${asset.purpose} 사진 자리 다시 표시`}
      >
        {busy ? <Loader2 className="size-3 animate-spin" aria-hidden /> : <Eye className="size-3" aria-hidden />}
        {!compact && "다시 표시"}
      </button>
      {error && <span className="w-full text-danger">{error}</span>}
    </div>
  );
}

/**
 * 편집 모드에서 이미지 자리 위에 겹쳐지는 드롭존.
 * 파일을 끌어다 놓거나 눌러서 선택하면 바로 업로드되고 페이지가 갱신됩니다.
 */
export function ImageDropOverlay({ asset, compact }: { asset: ResolvedAsset; compact?: boolean }) {
  const { editing, reload } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!editing) return null;

  async function upload(f: File | undefined) {
    if (!f) return;
    setError(null);
    if (!(IMAGE_TYPES as readonly string[]).includes(f.type)) {
      setError("PNG, JPG, WebP, GIF, AVIF만 가능합니다.");
      return;
    }
    setBusy(true);
    try {
      const p = await prepare(f, Boolean(asset.pixel));
      const fd = new FormData();
      fd.set("assetId", asset.id);
      fd.set("file", p.file);
      fd.set("width", String(p.width));
      fd.set("height", String(p.height));
      const res = await fetch("/api/admin/image", { method: "POST", body: fd });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "업로드에 실패했습니다.");
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "업로드에 실패했습니다.");
    } finally {
      setBusy(false);
    }
  }

  async function hide() {
    if (!confirm(`'${asset.purpose}' 사진 자리를 숨길까요? 방문자 화면에서 이 자리가 사라집니다. (편집 모드에서 다시 표시할 수 있습니다)`)) return;
    setBusy(true);
    setError(null);
    try {
      await setHidden(asset.id, true);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "실패했습니다.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm(`'${asset.purpose}' 이미지를 지우고 원래 상태로 되돌릴까요?`)) return;
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/admin/image?assetId=${encodeURIComponent(asset.id)}`, { method: "DELETE" });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!res.ok) setError(json.error ?? "삭제에 실패했습니다.");
    else reload();
  }

  return (
    <div
      className={cn(
        "absolute inset-0 z-[5] flex flex-col items-center justify-center gap-1.5 rounded-[inherit] border-2 border-dashed text-center transition-colors duration-150",
        over
          ? "border-primary bg-[color-mix(in_oklab,var(--primary)_22%,transparent)]"
          : "border-[color-mix(in_oklab,var(--primary)_55%,transparent)] bg-[color-mix(in_oklab,var(--bg)_55%,transparent)] opacity-0 hover:opacity-100 focus-within:opacity-100",
        (!asset.exists || busy || error) && "opacity-100",
        // 빈 자리에서는 플레이스홀더 글자와 겹치지 않도록 거의 불투명하게
        !asset.exists && !over && "bg-bg-subtle",
      )}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setOver(false);
        void upload(e.dataTransfer.files[0]);
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <input
        ref={input}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          void upload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {busy ? (
        <Loader2 className="size-5 animate-spin text-primary" aria-label="업로드 중" />
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-[8px] bg-primary px-2.5 py-1.5 text-[12px] text-on-primary shadow-[var(--shadow-pop)]"
          aria-label={`${asset.purpose} 이미지 ${asset.exists ? "교체" : "등록"}`}
        >
          {compact ? <Upload className="size-3.5" aria-hidden /> : <ImagePlus className="size-3.5" aria-hidden />}
          {!compact && (asset.exists ? "이미지 교체" : "이미지 등록")}
        </button>
      )}
      {!compact && !busy && <p className="px-2 text-[11px] leading-4 text-fg-2">여기로 끌어다 놓기 · 권장 {asset.size}</p>}
      {asset.uploaded && !busy && (
        <button
          type="button"
          onClick={remove}
          className="inline-flex items-center gap-1 rounded-[6px] bg-surface px-2 py-1 text-[11px] text-danger shadow-[var(--shadow-pop)]"
          aria-label={`${asset.purpose} 등록 이미지 삭제`}
        >
          <RotateCcw className="size-3" aria-hidden />
          {!compact && "되돌리기"}
        </button>
      )}
      {!busy && (
        <button
          type="button"
          onClick={hide}
          className="inline-flex items-center gap-1 rounded-[6px] bg-surface px-2 py-1 text-[11px] text-fg-2 shadow-[var(--shadow-pop)] hover:text-fg"
          aria-label={`${asset.purpose} 사진 자리 숨기기`}
          title="이 사진 자리 숨기기"
        >
          <EyeOff className="size-3" aria-hidden />
          {!compact && "자리 숨기기"}
        </button>
      )}
      {error && <p className="mx-2 rounded-[6px] bg-surface px-2 py-1 text-[11px] text-danger shadow-[var(--shadow-pop)]">{error}</p>}
    </div>
  );
}
