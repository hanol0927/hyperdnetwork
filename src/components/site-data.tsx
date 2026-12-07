"use client";

import { createContext, useCallback, useContext } from "react";
import { getAsset } from "@/data/assets";
import type { PublicSiteData } from "@/lib/store/types";

/** 관리자가 저장한 이미지·텍스트 덮어쓰기 (레이아웃에서 한 번 내려받음) */
const SiteDataCtx = createContext<PublicSiteData>({ images: {}, contents: {}, items: {} });

export function SiteDataProvider({ value, children }: { value: PublicSiteData; children: React.ReactNode }) {
  return <SiteDataCtx.Provider value={value}>{children}</SiteDataCtx.Provider>;
}

export function useSiteData() {
  return useContext(SiteDataCtx);
}

export function useAsset(id: string) {
  const { images } = useSiteData();
  return getAsset(id, images);
}

export function useAssetResolver() {
  const { images } = useSiteData();
  return useCallback((id: string) => getAsset(id, images), [images]);
}
