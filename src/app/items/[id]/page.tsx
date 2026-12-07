import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { DocPage } from "@/components/layout/doc-page";
import { AssetImage, ComparisonImage, ScreenshotGallery } from "@/components/media";
import { Section } from "@/components/ui/primitives";
import { wikiItems } from "@/data/items";
import { boxesContaining, itemBaseText } from "@/lib/data/helpers";
import { getData, getStore } from "@/lib/store/server";
import { ItemInfoFields } from "./item-info";
import { DataEditButton } from "@/components/admin/data-editor";

export function generateStaticParams() {
  return wikiItems.map((w) => ({ id: w.key }));
}
// 관리자가 새로 추가한 아이템도 첫 방문 때 페이지가 만들어집니다.
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const it = (await getData()).items.find((i) => i.key === id);
  return it ? { title: `${it.name} · 아이템`, description: `${it.name} 아이템 정보` } : {};
}

export default async function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getData();
  const it = data.items.find((x) => x.key === id);
  if (!it) notFound();
  const w = itemBaseText(id);
  const sources = boxesContaining(data, id);
  const edit = (await getStore()).items[id] ?? {};
  const related = wikiItems.find((x) => x.key === id)?.relatedSystem;
  const system = related ? data.systems.find((s) => s.id === related) : undefined;

  return (
    <DocPage
      href="/items"
      title={it.name}
      description="아이템 상세 정보"
      extraCrumbs={[{ label: it.name }]}
      headerAside={
        <div className="w-[112px] sm:w-[136px]">
          <AssetImage id={`item.${id}`} name={it.name} sizes="272px" rounded="rounded-[14px]" />
        </div>
      }
    >
      <Section id="info" title="아이템 정보" actions={<DataEditButton dataset="items" focusId={it.key} label="이름 수정" title={`${it.name} 이름 수정`} />}>
        <ItemInfoFields
          id={id}
          fields={[
            { field: "description", label: "상세 설명", value: edit.description ?? w.description, original: w.description },
            { field: "usage", label: "사용 방법", value: edit.usage ?? w.usage, original: w.usage },
            { field: "acquisition", label: "획득 방법", value: edit.acquisition ?? w.acquisition, original: w.acquisition },
          ]}
        />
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

      <ScreenshotGallery name={it.name} ids={[`item.${id}.tooltip`, `item.${id}.howto`]} className="pt-12" title="참고 이미지" />
      <div className="pt-6">
        <ComparisonImage beforeId={`item.${id}.before`} afterId={`item.${id}.after`} />
      </div>
    </DocPage>
  );
}
