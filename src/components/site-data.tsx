"use client";

import { createContext, useCallback, useContext } from "react";
import { getAsset } from "@/data/assets";
import { defaultData } from "@/data/defaults";
import type { PublicSiteData } from "@/lib/store/types";

/** 관리자가 저장한 이미지·텍스트·데이터 묶음 (레이아웃에서 한 번 내려받음) */
const SiteDataCtx = createContext<PublicSiteData>({ images: {}, contents: {}, items: {}, hiddenAssets: [], data: defaultData, overridden: [] });

export function SiteDataProvider({ value, children }: { value: PublicSiteData; children: React.ReactNode }) {
  return <SiteDataCtx.Provider value={value}>{children}</SiteDataCtx.Provider>;
}

export function useSiteData() {
  return useContext(SiteDataCtx);
}

/** 덮어쓰기가 반영된 최종 데이터 묶음 */
export function useData() {
  return useContext(SiteDataCtx).data;
}

/** 관리자가 숨긴 사진 자리인지 */
export function useAssetHidden() {
  const { hiddenAssets } = useSiteData();
  return useCallback((id: string) => hiddenAssets.includes(id), [hiddenAssets]);
}

export function useAsset(id: string, name?: string) {
  const { images } = useSiteData();
  return getAsset(id, images, name);
}

export function useAssetResolver() {
  const { images } = useSiteData();
  return useCallback((id: string, name?: string) => getAsset(id, images, name), [images]);
}
