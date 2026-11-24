import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocPage } from "@/components/layout/doc-page";
import { AssetInventory } from "./inventory";

export const metadata: Metadata = {
  title: "Asset Inventory",
  robots: { index: false, follow: false },
};

/**
 * 이미지 에셋 관리 페이지 — 일반 내비게이션에 노출하지 않습니다.
 * 개발 환경에서는 항상, 배포 환경에서는 ASSET_INVENTORY=1 일 때만 열립니다.
 */
export default function AssetInventoryPage() {
  if (process.env.NODE_ENV === "production" && process.env.ASSET_INVENTORY !== "1") notFound();
  return (
    <DocPage
      href="/dev/assets"
      title="Asset Inventory"
      description="위키에 필요한 이미지 슬롯과 등록 상태입니다. public/ 아래 지정된 경로에 파일을 추가하고 개발 서버를 다시 시작하면 반영됩니다."
      extraCrumbs={[{ label: "관리" }, { label: "Asset Inventory" }]}
      wide
      hideToc
    >
      <AssetInventory />
    </DocPage>
  );
}
