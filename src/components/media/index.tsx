"use client";

/**
 * 용도별 이미지 컴포넌트 — 모두 AssetImage를 기반으로 하며 중앙 설정(src/data/assets.ts)의 id를 받습니다.
 */
import { AssetImage, type AssetImageProps } from "./asset-image";
import { useAssetHidden } from "@/components/site-data";
import { useAdmin } from "@/components/admin/admin-context";

export { AssetImage, ImagePlaceholder, Lightbox as ImageLightbox } from "./asset-image";
export { ScreenshotGallery, ComparisonImage } from "./gallery";

/** 히어로 이미지 — 우선 로딩, 부모를 가득 채움 */
export function HeroImage(props: Omit<AssetImageProps, "fill" | "priority">) {
  return <AssetImage {...props} fill priority sizes="100vw" rounded="rounded-none" />;
}

/** 콘텐츠 썸네일 — 16:9, cover */
export function ContentThumbnail(props: AssetImageProps) {
  return <AssetImage sizes="(max-width: 768px) 100vw, 480px" {...props} />;
}

/** 아이템 이미지 — 1:1, contain, 픽셀 아트 보간 없음 */
export function ItemImage({ size = 48, ...props }: AssetImageProps & { size?: number }) {
  const isHidden = useAssetHidden();
  const { editing } = useAdmin();
  if (isHidden(props.id)) return editing ? <AssetImage {...props} compact /> : null;
  return (
    <div style={{ width: size, height: size }} className="shrink-0">
      <AssetImage sizes={`${size * 2}px`} compact={size < 96} rounded="rounded-[8px]" {...props} fill />
    </div>
  );
}
