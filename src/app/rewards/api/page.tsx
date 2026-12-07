import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/layout/doc-page";
import { AssetImage, ItemImage } from "@/components/media";
import { Callout } from "@/components/ui/primitives";
import { boxes, ownerBoxes, playerBoxes, type BoxId, type BoxTone } from "@/data/api-rewards";
import { getData } from "@/lib/store/server";
import { boxName, isWikiItem, itemName } from "@/lib/data/helpers";
import { DataEditButton } from "@/components/admin/data-editor";
import { EditOnly } from "@/components/admin/admin-context";
import type { DApiTier, SiteDataSet } from "@/lib/data/types";
import { ApiTabs } from "./api-tabs";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "API 보상",
  description: "플레이어 API·서버장 API 수량별 보상과 보상 상자 구성품입니다.",
};

/* UI 구분용 색상 — 실제 희귀도와 무관 */
const tone: Record<BoxTone, { panel: string; label: string; dot: string }> = {
  blue: {
    panel: "border-[color-mix(in_oklab,var(--brand-300)_55%,var(--border))] bg-[color-mix(in_oklab,var(--brand-200)_14%,var(--surface))]",
    label: "블루",
    dot: "bg-[var(--brand-300)]",
  },
  purple: {
    panel: "border-[color-mix(in_oklab,var(--brand-600)_35%,var(--border))] bg-[color-mix(in_oklab,var(--brand-600)_7%,var(--surface))]",
    label: "퍼플",
    dot: "bg-[var(--brand-600)]",
  },
  gold: {
    panel: "border-[color-mix(in_oklab,#d4a017_45%,var(--border))] bg-[color-mix(in_oklab,#e8b730_10%,var(--surface))]",
    label: "골드",
    dot: "bg-[#d4a017]",
  },
  "purple-gold": {
    panel: "border-[color-mix(in_oklab,var(--brand-600)_35%,var(--border))] bg-[linear-gradient(110deg,color-mix(in_oklab,var(--brand-600)_8%,var(--surface))_0%,color-mix(in_oklab,#e8b730_11%,var(--surface))_100%)]",
    label: "퍼플·골드",
    dot: "bg-[linear-gradient(135deg,var(--brand-600)_50%,#d4a017_50%)]",
  },
};


function TierTable({ tiers, caption, data }: { tiers: DApiTier[]; caption: string; data: SiteDataSet }) {
  return (
    <div className="overflow-hidden rounded-[12px] border border-line">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-bg-subtle text-[13px] text-fg-2">
          <tr>
            <th scope="col" className="w-[40%] px-5 py-3">API 수량</th>
            <th scope="col" className="px-5 py-3">보상</th>
          </tr>
        </thead>
        <tbody>
          {tiers.map((t) => {
            const b = boxes[t.box];
            return (
              <tr key={`${t.api}-${t.box}-${t.count}`} className="border-t border-line">
                <th scope="row" className="px-5 py-3.5 text-fg tabular">{t.api.toLocaleString("ko-KR")}개</th>
                <td className="px-5 py-3.5">
                  <a href={`#box-${b.id}`} className="inline-flex items-center gap-2 text-fg hover:text-primary">
                    <span className={cn("size-2 rounded-full", tone[b.tone].dot)} aria-hidden />
                    {boxName(data, b.id)}
                    {t.count !== null && <span className="text-fg-2 tabular">{t.count}개</span>}
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function BoxSection({ id, data }: { id: BoxId; data: SiteDataSet }) {
  const b = boxes[id];
  const contents = data.boxContents[id] ?? [];
  const wikiKeys = new Set(data.items.map((w) => w.key));
  const t = tone[b.tone];
  return (
    <section id={`box-${b.id}`} aria-labelledby={`box-${b.id}-title`} className="scroll-mt-28 pt-10">
      <div className={cn("flex items-center gap-4 rounded-[14px] border p-4 sm:gap-5 sm:p-5", t.panel)}>
        <div className="w-[72px] shrink-0 sm:w-[88px]">
          <AssetImage id={`box.${b.id}`} sizes="176px" rounded="rounded-[12px]" compact />
        </div>
        <div className="min-w-0">
          <h3 id={`box-${b.id}-title`} className="flex flex-wrap items-center gap-2 text-[20px] text-fg">
            {boxName(data, b.id)}
            <DataEditButton dataset="boxNames" only={[b.id]} label="이름" title={`${boxName(data, b.id)} 이름 수정`} className="h-7 px-2 text-[12px]" />
          </h3>
          <p className="mt-0.5 text-[14px] text-fg-2">
            {contents.length ? `구성품 ${contents.length}종` : "구성품 정보 추가 예정"}
          </p>
        </div>
      </div>

      {contents.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {contents.map((c, i) => {
            const name = itemName(data, c.key);
            const inner = (
              <>
                <ItemImage id={`item.${c.key}`} name={name} size={44} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] leading-5 text-fg">{name}</span>
                  {c.qty !== null && <span className="block text-[13px] leading-5 text-fg-3 tabular">× {c.qty.toLocaleString("ko-KR")}</span>}
                </span>
              </>
            );
            const cls = "flex h-full items-center gap-3 rounded-[10px] border border-line bg-surface p-2.5";
            return (
              <li key={`${c.key}-${i}`} className="relative">
                <DataEditButton
                  dataset={isWikiItem(data, c.key) ? "items" : "catalog"}
                  focusId={c.key}
                  label="이름"
                  title={`${name} 이름 수정`}
                  className="absolute -top-2 -right-1 z-10 h-6 px-1.5 text-[11px] shadow-[var(--shadow-pop)]"
                />
                {wikiKeys.has(c.key) ? (
                  <Link href={`/items/${c.key}`} className={cn(cls, "transition-colors hover:border-[color-mix(in_oklab,var(--primary)_40%,var(--border))] hover:bg-bg-subtle")}>
                    {inner}
                  </Link>
                ) : (
                  <div className={cls}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default async function ApiRewardsPage() {
  const data = await getData();
  return (
    <DocPage href="/rewards/api" title="API 보상" description="API 수량에 따라 지급되는 보상과 상자 구성품입니다." wide hideToc>
      <EditOnly>
        <div className="mb-4 flex flex-wrap justify-end gap-2">
          <DataEditButton dataset="playerApiTiers" label="플레이어 API 편집" />
          <DataEditButton dataset="ownerApiTiers" label="서버장 API 편집" />
          <DataEditButton dataset="boxContents" label="상자 구성품 편집" />
          <DataEditButton dataset="catalog" label="아이템 이름 편집" />
          <DataEditButton dataset="boxNames" label="상자 이름 편집" />
        </div>
      </EditOnly>
      <Callout tone="info" className="mb-8">
        상자 색상은 화면 구분용이며 실제 아이템 희귀도를 의미하지 않습니다. 획득 확률과 보장 보상 정보는 제공되지 않았습니다.
      </Callout>
      <ApiTabs
        player={
          <>
            <h2 id="player" data-toc className="sr-only">플레이어 API 보상</h2>
            <TierTable tiers={data.playerApiTiers} caption="플레이어 API 보상" data={data} />
            {playerBoxes.map((id) => (
              <BoxSection key={id} id={id} data={data} />
            ))}
          </>
        }
        owner={
          <>
            <h2 id="owner" data-toc className="sr-only">서버장 API 보상</h2>
            <TierTable tiers={data.ownerApiTiers} caption="서버장 API 보상" data={data} />
            {ownerBoxes.map((id) => (
              <BoxSection key={id} id={id} data={data} />
            ))}
          </>
        }
        ownerAnchors={ownerBoxes.map((id) => `box-${id}`).concat("owner")}
      />
    </DocPage>
  );
}
