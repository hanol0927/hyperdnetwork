"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, m } from "motion/react";
import { ChevronLeft, ChevronRight, ImageIcon, ImageOff, Maximize2, X } from "lucide-react";
import type { ResolvedAsset } from "@/data/assets";
import { useAsset, useAssetHidden } from "@/components/site-data";
import { useAdmin } from "@/components/admin/admin-context";
import { HiddenAssetSlot, ImageDropOverlay } from "@/components/admin/image-drop";
import { cn } from "@/lib/cn";

const IS_DEV = process.env.NODE_ENV === "development";

const ratioClass: Record<string, string> = {
  "21/9": "aspect-[21/9]",
  "16/9": "aspect-video",
  "1/1": "aspect-square",
  "3/4": "aspect-[3/4]",
  auto: "aspect-video",
};

/* ───────── Placeholder ───────── */
export function ImagePlaceholder({
  asset,
  compact,
  className,
  broken,
}: {
  asset: ResolvedAsset;
  /** 작은 슬롯(아이템 아이콘 등): 아이콘만 표시 */
  compact?: boolean;
  className?: string;
  broken?: boolean;
}) {
  const Icon = broken ? ImageOff : ImageIcon;
  return (
    <div
      role="img"
      aria-label={broken ? `${asset.alt} (이미지를 불러오지 못했습니다)` : `${asset.alt} (이미지 준비 중)`}
      className={cn(
        "relative flex h-full w-full flex-col items-center justify-center gap-1.5 overflow-hidden bg-[color-mix(in_oklab,var(--brand-300)_9%,var(--bg-subtle))] text-center text-fg-3",
        "[background-image:radial-gradient(color-mix(in_oklab,var(--brand-400)_16%,transparent)_1px,transparent_1px)] [background-size:14px_14px]",
        className,
      )}
    >
      <Icon className={cn("shrink-0", compact ? "size-[38%] max-h-6 max-w-6 opacity-70" : "size-6")} aria-hidden />
      {!compact && (
        <div className="max-w-[90%] px-2 text-[12px] leading-[1.5]">
          <p className="text-fg-2">{broken ? "이미지를 불러오지 못했습니다" : asset.purpose}</p>
          {IS_DEV && (
            <p className="mt-0.5 font-mono text-[11px] break-all text-fg-3">
              {asset.ratio === "auto" ? "원본 비율" : asset.ratio.replace("/", ":")} · {asset.size}
              <br />
              {asset.src}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ───────── AssetImage ───────── */
export type AssetImageProps = {
  id: string;
  className?: string;
  /** 비율 상자를 쓰지 않고 부모 크기를 채움 */
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  compact?: boolean;
  /** 확대 가능 여부 (이미지가 등록된 경우에만 동작) */
  zoomable?: boolean;
  /** 이미지 제목 / 설명 — 라이트박스에 표시 */
  title?: string;
  caption?: string;
  rounded?: string;
  onOpen?: () => void;
  /** 관리자가 추가한 항목의 이름 (플레이스홀더·대체 텍스트용) */
  name?: string;
};

export function AssetImage({
  id,
  className,
  fill,
  sizes = "(max-width: 768px) 100vw, 800px",
  priority,
  compact,
  zoomable = false,
  title,
  caption,
  rounded = "rounded-[12px]",
  onOpen,
  name,
}: AssetImageProps) {
  const asset = useAsset(id, name);
  const isHidden = useAssetHidden();
  const { editing } = useAdmin();
  const [broken, setBroken] = useState(false);
  const [open, setOpen] = useState(false);
  if (!asset) return null;
  // 관리자가 숨긴 자리: 방문자에게는 아무것도, 편집 모드에서는 '다시 표시' 줄만 보여줍니다.
  if (isHidden(asset.id)) return editing ? <HiddenAssetSlot asset={asset} compact={compact} /> : null;
  // 선택 이미지는 실제 서비스에서 미등록 시 영역을 만들지 않습니다. (관리자 편집 모드에서는 등록할 수 있게 표시)
  if (!asset.exists && asset.optional && !IS_DEV && !editing) return null;

  const autoRatio = asset.ratio === "auto" && asset.exists && asset.width && asset.height;
  const boxStyle = autoRatio ? { aspectRatio: `${asset.width} / ${asset.height}` } : undefined;
  const box = cn(
    "relative overflow-hidden border border-line bg-bg-subtle",
    rounded,
    fill ? "h-full w-full" : !autoRatio && ratioClass[asset.ratio],
    className,
  );

  if (!asset.exists || broken)
    return (
      <div className={box} style={boxStyle}>
        <ImagePlaceholder asset={asset} compact={compact} broken={broken} />
        <ImageDropOverlay asset={asset} compact={compact} />
      </div>
    );

  const canZoom = zoomable && !compact;
  const img = (
    <Image
      src={asset.src}
      alt={asset.alt}
      fill
      sizes={sizes}
      priority={priority}
      quality={asset.pixel ? 100 : 90}
      onError={() => setBroken(true)}
      className={cn(
        asset.fit === "cover" ? "object-cover" : "object-contain",
        asset.pixel && "pixelated",
        canZoom && "transition-transform duration-300 group-hover:scale-[1.02]",
      )}
    />
  );

  if (!canZoom)
    return (
      <div className={box} style={boxStyle}>
        {img}
        <ImageDropOverlay asset={asset} compact={compact} />
      </div>
    );

  if (editing)
    return (
      <div className={box} style={boxStyle}>
        {img}
        <ImageDropOverlay asset={asset} compact={compact} />
      </div>
    );

  return (
    <>
      <button
        type="button"
        onClick={() => (onOpen ? onOpen() : setOpen(true))}
        className={cn(box, "group block w-full cursor-zoom-in")}
        style={boxStyle}
        aria-label={`${asset.alt} 크게 보기`}
      >
        {img}
        <span className="absolute right-2 bottom-2 inline-flex size-8 items-center justify-center rounded-[8px] bg-[rgb(12_14_23/0.55)] text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="size-4" aria-hidden />
        </span>
      </button>
      {!onOpen && (
        <Lightbox items={[{ asset, title, caption }]} index={open ? 0 : null} onIndexChange={(i) => setOpen(i !== null)} />
      )}
    </>
  );
}

/* ───────── Lightbox ───────── */
type LightboxItem = { asset: ResolvedAsset; title?: string; caption?: string };

export function Lightbox({
  items,
  index,
  onIndexChange,
}: {
  items: LightboxItem[];
  index: number | null;
  onIndexChange: (i: number | null) => void;
}) {
  const [dir, setDir] = useState(0);
  const count = items.length;
  const go = useCallback(
    (d: number) => {
      if (index === null || count < 2) return;
      setDir(d);
      onIndexChange((index + d + count) % count);
    },
    [index, count, onIndexChange],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  const cur = index !== null ? items[index] : null;

  return (
    <Dialog.Root open={index !== null} onOpenChange={(o) => !o && onIndexChange(null)}>
      <AnimatePresence>
        {cur && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="fixed inset-0 z-[70] bg-[rgb(8_9_15/0.88)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <m.div
                className="fixed inset-0 z-[70] flex flex-col items-center justify-center p-4 sm:p-10"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.target === e.currentTarget && onIndexChange(null)}
              >
                <Dialog.Title className="sr-only">{cur.title ?? cur.asset.alt}</Dialog.Title>
                <Dialog.Close
                  className="absolute top-4 right-4 inline-flex size-10 items-center justify-center rounded-[10px] text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="닫기 (ESC)"
                >
                  <X className="size-5" aria-hidden />
                </Dialog.Close>

                <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                  <m.div
                    key={cur.asset.id}
                    custom={dir}
                    initial={{ opacity: 0, x: dir * 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: dir * -40 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    drag={count > 1 ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.25}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -60) go(1);
                      else if (info.offset.x > 60) go(-1);
                    }}
                    className="relative h-[72vh] w-full max-w-[1400px] touch-pan-y"
                  >
                    <Image
                      src={cur.asset.src}
                      alt={cur.asset.alt}
                      fill
                      sizes="100vw"
                      quality={100}
                      className={cn("object-contain select-none", cur.asset.pixel && "pixelated")}
                      draggable={false}
                    />
                  </m.div>
                </AnimatePresence>

                {(cur.title || cur.caption || count > 1) && (
                  <div className="mt-4 max-w-[720px] text-center text-white">
                    {cur.title && <p className="text-[15px]">{cur.title}</p>}
                    {cur.caption && <p className="mt-1 text-[13px] text-white/70">{cur.caption}</p>}
                    {count > 1 && (
                      <p className="mt-1 text-[12px] text-white/60 tabular">
                        {index! + 1} / {count}
                      </p>
                    )}
                  </div>
                )}

                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="이전 이미지"
                      className="absolute top-1/2 left-3 hidden size-11 -translate-y-1/2 items-center justify-center rounded-[10px] text-white/80 hover:bg-white/10 hover:text-white sm:inline-flex"
                    >
                      <ChevronLeft className="size-6" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="다음 이미지"
                      className="absolute top-1/2 right-3 hidden size-11 -translate-y-1/2 items-center justify-center rounded-[10px] text-white/80 hover:bg-white/10 hover:text-white sm:inline-flex"
                    >
                      <ChevronRight className="size-6" aria-hidden />
                    </button>
                  </>
                )}
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
