import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { themeScript } from "@/components/layout/theme";
import { site } from "@/data/site";
import { getPublicSiteData } from "@/lib/store/server";
import { getApiSheet } from "@/lib/api-sheet";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.title}` },
  description: site.description,
  applicationName: site.title,
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: site.title,
    title: site.title,
    description: site.description,
    images: [{ url: "/images/brand/logo.png", width: 1254, height: 1254, alt: "하이퍼드 네트워크 로고" }],
  },
  twitter: { card: "summary", title: site.title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0e17" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // 관리자가 올린 이미지·수정한 텍스트 (저장 시 캐시가 무효화되어 다시 만들어짐)
  const siteData = await getPublicSiteData();
  // 통합 검색에서 API 보상 상자·교환처도 찾을 수 있도록 요약만 내려보냅니다 (10분 캐시)
  const api = await getApiSheet(siteData.data);
  siteData.apiSearch = [
    ...api.boxes.map((b) => ({ anchor: b.anchor, title: b.name, detail: `${b.audience === "owner" ? "서버장" : "플레이어"} API${b.api !== null ? ` ${b.api}개` : ""} 보상 상자`, items: b.entries.map((e) => e.name) })),
    ...api.exchanges.map((x) => ({ anchor: x.anchor, title: x.title, detail: "퍼드코인 교환", items: x.entries.map((e) => e.name) })),
  ];
  return (
    <html lang="ko" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* 첫 화면에 필요한 폰트(영문·기호, 자주 쓰는 한글)를 미리 불러와 글꼴 교체 깜빡임을 줄입니다 */}
        <link rel="preload" href="/fonts/JalnanGothic-basic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/JalnanGothic-common.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <AppShell siteData={siteData}>{children}</AppShell>
      </body>
    </html>
  );
}
