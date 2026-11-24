import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { DocPage } from "@/components/layout/doc-page";
import { AssetImage, ComparisonImage, ScreenshotGallery } from "@/components/media";
import { Pending, Section } from "@/components/ui/primitives";
import { catalogByKey, wikiItems } from "@/data/items";
import { allSystems } from "@/data/systems";
import { boxesContaining } from "@/lib/item-sources";

export function generateStaticParams() {
  return wikiItems.map((w) => ({ id: w.key }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const it = catalogByKey[id];
  return it ? { title: `${it.name} · 아이템`, description: `${it.name} 아이템 정보` } : {};
}

export default async function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const w = wikiItems.find((x) => x.key === id);
  if (!w) notFound();
  const it = catalogByKey[id];
  const sources = boxesContaining(id);
  const fields: [string, string | null][] = [
    ["상세 설명", w.description],
    ["사용 방법", w.usage],
    ["획득 방법", w.acquisition],
  ];
  const system = w.relatedSystem ? allSystems.find((s) => s.id === w.relatedSystem) : undefined;

  return (
    <DocPage
      href="/items"
      title={it.name}
      description="아이템 상세 정보"
      extraCrumbs={[{ label: it.name }]}
      headerAside={
        <div className="w-[112px] sm:w-[136px]">
          <AssetImage id={`item.${id}`} sizes="272px" rounded="rounded-[14px]" />
        </div>
      }
    >
      <Section id="info" title="아이템 정보">
        {fields.some(([, v]) => v) ? (
          <dl className="divide-y divide-line border-y border-line">
            {fields.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
                <dt className="text-[14px] text-fg-3">{k}</dt>
                <dd className="text-fg">{v ?? <Pending />}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-fg-3">상세 설명, 사용 방법, 획득 방법은 정보 추가 예정입니다.</p>
        )}
      </Section>

      {(sources.length > 0 || system) && (
        <Section id="related" title="관련 정보" description="위키에 등록된 데이터에서 이 아이템이 등장하는 곳입니다.">
          <ul className="flex flex-col gap-2">
            {sources.map((s) => (
              <li key={s.id}>
                <Link href={`/rewards/api#box-${s.id}`} className="group flex items-center justify-between gap-3 rounded-[10px] border border-line px-4 py-3 transition-colors hover:bg-bg-subtle">
                  <span className="text-fg">
                    API 보상 · {s.name} 구성품
                    {s.qty.some(Boolean) && (
                      <span className="ml-2 text-[14px] text-fg-3 tabular">{s.qty.filter(Boolean).map((q) => `${q!.toLocaleString("ko-KR")}개`).join(" / ")}</span>
                    )}
                  </span>
                  <ArrowUpRight className="size-4 text-fg-3 group-hover:text-primary" aria-hidden />
                </Link>
              </li>
            ))}
            {system && (
              <li>
                <Link href={`/systems#system-${system.id}`} className="group flex items-center justify-between gap-3 rounded-[10px] border border-line px-4 py-3 transition-colors hover:bg-bg-subtle">
                  <span className="text-fg">시스템 · {system.name}</span>
                  <ArrowUpRight className="size-4 text-fg-3 group-hover:text-primary" aria-hidden />
                </Link>
              </li>
            )}
          </ul>
        </Section>
      )}

      <ScreenshotGallery ids={[`item.${id}.tooltip`, `item.${id}.howto`]} className="pt-12" title="참고 이미지" />
      <div className="pt-6">
        <ComparisonImage beforeId={`item.${id}.before`} afterId={`item.${id}.after`} />
      </div>
    </DocPage>
  );
}
