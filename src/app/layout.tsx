import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { themeScript } from "@/components/layout/theme";
import { site } from "@/data/site";

/**
 * Bithumb Gothic Original — SIL Open Font License 1.1 (Copyright © 2026 Bithumb Co., Ltd.)
 * 원본 TTF(public/fonts)를 무손실 WOFF2로 변환해 로컬에서 제공합니다. 외부 CDN 미사용.
 * 제공된 굵기는 하나뿐이므로 weight 범위를 선언해 브라우저의 가짜 볼드 합성을 막습니다.
 */
const bithumb = localFont({
  src: "./fonts/BithumbGothic-Original.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-bithumb",
  fallback: ["Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", "sans-serif"],
  adjustFontFallback: "Arial",
});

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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-theme="light" className={bithumb.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
