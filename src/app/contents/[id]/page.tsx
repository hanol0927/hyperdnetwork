import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { DocPage } from "@/components/layout/doc-page";
import { AssetImage, ScreenshotGallery } from "@/components/media";
import { Badge, Section } from "@/components/ui/primitives";
import { contentCategories, contentDetailSlots, contents } from "@/data/contents";
import { DataEditButton } from "@/components/admin/data-editor";
import { getAsset } from "@/data/assets";
import { getData, getStore } from "@/lib/store/server";
import { EditableText } from "@/components/admin/editable-text";

export function generateStaticParams() {
  return contents.map((c) => ({ id: c.id }));
}
// 관리자가 새로 추가한 콘텐츠도 첫 방문 때 페이지가 만들어집니다.
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const c = (await getData()).contents.find((x) => x.id === id);
  return c ? { title: `${c.name} · 콘텐츠`, description: c.description } : {};
}

/** 콘텐츠와 연결된 위키 문서 (데이터에 근거한 링크만) */
const related: Record<string, { href: string; label: string }[]> = {
  pokedex: [{ href: "/rewards/pokedex", label: "도감 보상" }],
  "gym-battle": [
    { href: "/gym-rules", label: "체육관 규칙" },
  ],
  "raid-den": [{ href: "/items/raid-den-summon", label: "레이드굴 소환권" }],
  "dynamax-adventure": [{ href: "/items/dynamax-adventure-ticket", label: "다이맥스 어드벤처 이용권" }],
  cosmetics: [{ href: "/rewards/api", label: "API 보상 (랜덤 치장권 · 치장 확정권)" }],
};

export default async function ContentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getData();
  const c = data.contents.find((x) => x.id === id);
  if (!c) notFound();
  const cat = contentCategories.find((x) => x.id === c.category)!;
  const store = await getStore();
  const banner = getAsset(`content.${id}.banner`, store.images, c.name);
  const links = related[id] ?? [];
  const edit = store.contents[id] ?? {};
  const description = c.description;

  return (
    <DocPage href="/contents" title={c.name} description={description} extraCrumbs={[{ label: c.name }]}>
      <div className="mb-10">
        {banner?.exists ? (
          <AssetImage id={`content.${id}.banner`} name={c.name} priority zoomable sizes="(max-width: 768px) 100vw, 800px" />
        ) : (
          <AssetImage id={`content.${id}`} name={c.name} priority sizes="(max-width: 768px) 100vw, 800px" />
        )}
      </div>

      <Section id="overview" title="개요" actions={<DataEditButton dataset="contents" focusId={c.id} label="이름 · 정보 수정" title={`${c.name} 수정`} />}>
        <dl className="divide-y divide-line border-y border-line">
          <div className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
            <dt className="text-[14px] text-fg-3">분류</dt>
            <dd className="text-fg">{cat.title}</dd>
          </div>
          <div className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
            <dt className="text-[14px] text-fg-3">유형</dt>
            <dd className="flex flex-wrap gap-1.5">
              {c.tags.map((t) => (
                <Badge key={t} tone={["PvE", "PvP", "SOLO", "CO-OP"].includes(t) ? "primary" : "neutral"}>
                  {t}
                </Badge>
              ))}
            </dd>
          </div>
          {c.players.trim() && (
            <div className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
              <dt className="text-[14px] text-fg-3">참여 인원</dt>
              <dd className="text-fg">{c.players}</dd>
            </div>
          )}
          <div className="grid gap-1 py-4 sm:grid-cols-[140px_1fr] sm:gap-6">
            <dt className="text-[14px] text-fg-3">설명</dt>
            <dd className="text-fg">
              {description}
            </dd>
          </div>
        </dl>
      </Section>

      <Section id="how-to" title="이용 방법">
        <EditableText kind="content" id={id} field="howto" label="이용 방법" value={edit.howto} original={undefined} markdown />
      </Section>

      {links.length > 0 && (
        <Section id="related" title="관련 문서">
          <ul className="grid gap-2 sm:grid-cols-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="group flex items-center justify-between gap-3 rounded-[10px] border border-line px-4 py-3 transition-colors hover:bg-bg-subtle">
                  <span className="text-fg">{l.label}</span>
                  <ArrowUpRight className="size-4 text-fg-3 group-hover:text-primary" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <ScreenshotGallery name={c.name} ids={contentDetailSlots.map((s) => `content.${id}.${s.suffix}`)} className="pt-12" title="스크린샷" />
    </DocPage>
  );
}
