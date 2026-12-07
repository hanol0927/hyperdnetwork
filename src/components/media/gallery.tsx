"use client";

import { useState } from "react";
import { useAssetHidden, useAssetResolver } from "@/components/site-data";
import { useAdmin } from "@/components/admin/admin-context";
import { AssetImage, Lightbox } from "./asset-image";
import { cn } from "@/lib/cn";

const IS_DEV = process.env.NODE_ENV === "development";

/**
 * ScreenshotGallery — 등록된 이미지만 라이트박스로 묶습니다.
 * 선택 이미지가 하나도 없으면 실제 서비스에서는 아무것도 렌더링하지 않습니다.
 */
export function ScreenshotGallery({
  ids,
  className,
  columns = 2,
  title,
  name,
}: {
  ids: string[];
  /** 관리자가 추가한 항목의 이름 */
  name?: string;
  className?: string;
  columns?: 1 | 2 | 3;
  title?: string;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const resolve = useAssetResolver();
  const isHidden = useAssetHidden();
  const { editing } = useAdmin();
  const resolved = ids
    .filter((id) => editing || !isHidden(id))
    .map((id) => resolve(id, name)).filter((a): a is NonNullable<typeof a> => Boolean(a));
  const visible = resolved.filter((a) => a.exists || !a.optional || IS_DEV || editing);
  if (!visible.length) return null;
  const existing = visible.filter((a) => a.exists && !isHidden(a.id));

  return (
    <div className={className}>
      {title && <p className="mb-3 text-[14px] text-fg-2">{title}</p>}
      <div className={cn("grid gap-3", columns === 2 && "sm:grid-cols-2", columns === 3 && "sm:grid-cols-2 lg:grid-cols-3")}>
        {visible.map((a) => (
          <figure key={a.id} className="min-w-0">
            <AssetImage
              id={a.id}
              name={name}
              zoomable
              sizes="(max-width: 640px) 100vw, 400px"
              onOpen={a.exists ? () => setIndex(existing.findIndex((e) => e.id === a.id)) : undefined}
            />
            {a.exists && !isHidden(a.id) && <figcaption className="mt-2 text-[13px] text-fg-3">{a.purpose}</figcaption>}
          </figure>
        ))}
      </div>
      <Lightbox items={existing.map((asset) => ({ asset, title: asset.purpose }))} index={index} onIndexChange={setIndex} />
    </div>
  );
}

/** 사용 전/후 비교 — 두 이미지가 모두 등록된 경우 슬라이더로 비교합니다. */
export function ComparisonImage({ beforeId, afterId, labels = ["사용 전", "사용 후"] }: { beforeId: string; afterId: string; labels?: [string, string] }) {
  const resolve = useAssetResolver();
  const { editing } = useAdmin();
  const before = resolve(beforeId);
  const after = resolve(afterId);
  const [pos, setPos] = useState(50);
  if (!before || !after) return null;
  if (!before.exists || !after.exists || editing) return <ScreenshotGallery ids={[beforeId, afterId]} />;

  return (
    <div className="relative aspect-video overflow-hidden rounded-[12px] border border-line bg-bg-subtle">
      <AssetImage id={afterId} fill rounded="rounded-none" className="absolute inset-0 border-0" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <AssetImage id={beforeId} fill rounded="rounded-none" className="border-0" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-[2px] bg-white shadow" style={{ left: `${pos}%` }} />
      <span className="absolute top-3 left-3 rounded-[6px] bg-[rgb(12_14_23/0.6)] px-2 py-1 text-[12px] text-white">{labels[0]}</span>
      <span className="absolute top-3 right-3 rounded-[6px] bg-[rgb(12_14_23/0.6)] px-2 py-1 text-[12px] text-white">{labels[1]}</span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`${labels[0]} / ${labels[1]} 비교 위치`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
