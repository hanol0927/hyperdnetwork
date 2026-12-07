import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DocPage } from "@/components/layout/doc-page";
import { ItemImage } from "@/components/media";
import { Section } from "@/components/ui/primitives";
import { catalogByKey, wikiItems } from "@/data/items";
import { getStore } from "@/lib/store/server";

export const metadata: Metadata = {
  title: "아이템",
  description: "하이퍼드 네트워크 서버 전용 아이템 도감입니다.",
};

export default async function ItemsPage() {
  const edits = (await getStore()).items;
  return (
    <DocPage href="/items" title="아이템" description="서버 전용 아이템 도감입니다. 아이템을 누르면 상세 페이지로 이동합니다." wide hideToc>
      <Section id="items" title="아이템 목록" description={`총 ${wikiItems.length}종`}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {wikiItems.map((w) => {
            const it = catalogByKey[w.key];
            const description = edits[w.key]?.description ?? w.description;
            return (
              <li key={w.key}>
                <Link
                  href={`/items/${w.key}`}
                  className="group flex h-full flex-col justify-center rounded-[12px] border border-line bg-surface p-4 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[color-mix(in_oklab,var(--primary)_40%,var(--border))] hover:bg-bg-subtle"
                >
                  <div className="flex items-center gap-4">
                    <ItemImage id={`item.${w.key}`} size={64} />
                    <h3 className="min-w-0 flex-1 text-[17px] text-fg transition-colors group-hover:text-primary">{it.name}</h3>
                    <ArrowRight className="size-4 shrink-0 text-fg-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
                  </div>
                  {/* 확인된 설명이 있을 때만 표시 — 미확정 정보는 목록에서 생략 */}
                  {description && <p className="mt-3 line-clamp-3 border-t border-line pt-3 text-[14px] leading-relaxed text-fg-2">{description}</p>}
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>
    </DocPage>
  );
}
