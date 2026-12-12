import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink, RefreshCw } from "lucide-react";
import { DocPage } from "@/components/layout/doc-page";
import { AssetImage, ItemImage } from "@/components/media";
import { Callout, Skeleton } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { getData } from "@/lib/store/server";
import { API_SHEET, getApiSheet, type ApiBox, type ApiEntry, type ApiExchange } from "@/lib/api-sheet";
import type { SiteDataSet } from "@/lib/data/types";
import { ApiTabs } from "./api-tabs";
import { cn } from "@/lib/cn";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "API 보상",
  description: "플레이어·서버장 API 수량별 보상, 보상 상자 구성품과 확률, 퍼드코인 교환처입니다.",
};

/* UI 구분용 색상 — 실제 희귀도와 무관 */
const tone: Record<ApiBox["tone"], { panel: string; dot: string }> = {
  blue: {
    panel: "border-[color-mix(in_oklab,var(--brand-300)_55%,var(--border))] bg-[color-mix(in_oklab,var(--brand-200)_14%,var(--surface))]",
    dot: "bg-[var(--brand-300)]",
  },
  purple: {
    panel: "border-[color-mix(in_oklab,var(--brand-600)_35%,var(--border))] bg-[color-mix(in_oklab,var(--brand-600)_7%,var(--surface))]",
    dot: "bg-[var(--brand-600)]",
  },
  gold: {
    panel: "border-[color-mix(in_oklab,#d4a017_45%,var(--border))] bg-[color-mix(in_oklab,#e8b730_10%,var(--surface))]",
    dot: "bg-[#d4a017]",
  },
  "purple-gold": {
    panel:
      "border-[color-mix(in_oklab,var(--brand-600)_35%,var(--border))] bg-[linear-gradient(110deg,color-mix(in_oklab,var(--brand-600)_8%,var(--surface))_0%,color-mix(in_oklab,#e8b730_11%,var(--surface))_100%)]",
    dot: "bg-[linear-gradient(135deg,var(--brand-600)_50%,#d4a017_50%)]",
  },
};

const pct = (n: number | null, raw: string) =>
  n === null ? raw : `${n.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}%`;

function TierTable({ boxes, caption }: { boxes: ApiBox[]; caption: string }) {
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
          {boxes.map((b) => (
            <tr key={b.anchor} className="border-t border-line">
              <th scope="row" className="px-5 py-3.5 text-fg tabular">{b.api !== null ? `${b.api.toLocaleString("ko-KR")}개` : "—"}</th>
              <td className="px-5 py-3.5">
                <a href={`#${b.anchor}`} className="inline-flex items-center gap-2 text-fg hover:text-primary">
                  <span className={cn("size-2 rounded-full", tone[b.tone].dot)} aria-hidden />
                  {b.name}
                  {b.count !== null && <span className="text-fg-2 tabular">{b.count}개</span>}
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 아이템 칸 — 아이템 도감에 있는 아이템이면 상세 페이지로 연결 */
function EntryCell({ e, data, right }: { e: ApiEntry; data: SiteDataSet; right: React.ReactNode }) {
  const inner = (
    <>
      <ItemImage id={`item.${e.key}`} name={e.name} size={44} />
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] leading-5 text-fg">{e.name}</span>
        {e.qty !== null && <span className="block text-[13px] leading-5 text-fg-3 tabular">× {e.qty.toLocaleString("ko-KR")}</span>}
      </span>
      {right}
    </>
  );
  const cls = "flex h-full items-center gap-3 rounded-[10px] border border-line bg-surface p-2.5";
  return data.items.some((i) => i.key === e.key) ? (
    <Link href={`/items/${e.key}`} className={cn(cls, "transition-colors hover:border-[color-mix(in_oklab,var(--primary)_40%,var(--border))] hover:bg-bg-subtle")}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

function BoxSection({ box, data }: { box: ApiBox; data: SiteDataSet }) {
  const t = tone[box.tone];
  return (
    <section id={box.anchor} aria-labelledby={`${box.anchor}-title`} className="scroll-mt-28 pt-10">
      <div className={cn("flex items-center gap-4 rounded-[14px] border p-4 sm:gap-5 sm:p-5", t.panel)}>
        <div className="w-[72px] shrink-0 sm:w-[88px]">
          <AssetImage id={box.assetId} name={box.name} sizes="176px" rounded="rounded-[12px]" compact />
        </div>
        <div className="min-w-0">
          <h3 id={`${box.anchor}-title`} className="text-[20px] text-fg">
            {box.name}
          </h3>
          <p className="mt-0.5 text-[14px] text-fg-2">
            {box.api !== null && <>API {box.api.toLocaleString("ko-KR")}개 · </>}
            {box.entries.length ? `구성품 ${box.entries.length}종` : "구성품 정보 추가 예정"}
          </p>
        </div>
      </div>
      {box.entries.length > 0 && (
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {box.entries.map((e, i) => (
            <li key={`${e.raw}-${i}`}>
              <EntryCell
                e={e}
                data={data}
                right={
                  <span className="shrink-0 rounded-[6px] bg-bg-subtle px-2 py-1 text-[13px] text-fg-2 tabular" title="획득 확률">
                    {pct(e.number, e.value)}
                  </span>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ExchangeSection({ ex, data }: { ex: ApiExchange; data: SiteDataSet }) {
  return (
    <section id={ex.anchor} aria-labelledby={`${ex.anchor}-title`} className="scroll-mt-28">
      <h3 id={`${ex.anchor}-title`} className="mb-1 text-[20px] text-fg">
        {ex.title}
      </h3>
      <p className="mb-4 text-[14px] text-fg-2">퍼드코인으로 교환할 수 있는 아이템과 필요한 퍼드코인 개수입니다.</p>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ex.entries.map((e, i) => (
          <li key={`${e.raw}-${i}`}>
            <EntryCell
              e={e}
              data={data}
              right={
                <span className="shrink-0 rounded-[6px] bg-primary-tint px-2 py-1 text-[13px] text-primary tabular" title="필요한 퍼드코인">
                  퍼드코인 {e.number !== null ? `${e.number.toLocaleString("ko-KR")}개` : e.value}
                </span>
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

async function ApiRewards() {
  const data = await getData();
  const sheet = await getApiSheet(data);
  const player = sheet.boxes.filter((b) => b.audience === "player");
  const owner = sheet.boxes.filter((b) => b.audience === "owner");

  const tabs = [
    player.length && {
      id: "player",
      label: "플레이어 API",
      anchors: player.map((b) => b.anchor),
      content: (
        <>
          <TierTable boxes={player} caption="플레이어 API 보상" />
          {player.map((b) => (
            <BoxSection key={b.anchor} box={b} data={data} />
          ))}
        </>
      ),
    },
    owner.length && {
      id: "owner",
      label: "서버장 API",
      anchors: owner.map((b) => b.anchor),
      content: (
        <>
          <TierTable boxes={owner} caption="서버장 API 보상" />
          {owner.map((b) => (
            <BoxSection key={b.anchor} box={b} data={data} />
          ))}
        </>
      ),
    },
    sheet.exchanges.length && {
      id: "exchange",
      label: "퍼드코인 교환처",
      anchors: sheet.exchanges.map((x) => x.anchor),
      content: (
        <div className="flex flex-col gap-10">
          {sheet.exchanges.map((x) => (
            <ExchangeSection key={x.anchor} ex={x} data={data} />
          ))}
        </div>
      ),
    },
  ].filter((t): t is Exclude<typeof t, 0> => Boolean(t));

  return (
    <>
      {sheet.source === "snapshot" && (
        <Callout tone="warning" title="실시간 데이터를 불러오지 못했습니다" className="mb-6">
          <p>Google Sheets 연동에 실패해 {sheet.fetchedAt} 기준으로 저장된 데이터를 표시합니다. 최신 보상은 원본 스프레드시트에서 확인해 주세요.</p>
          <a href={API_SHEET.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline">
            원본 스프레드시트 열기 <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </Callout>
      )}
      <Callout tone="info" className="mb-8">
        상자 구성품 옆 숫자는 획득 확률입니다. 상자 색상은 화면 구분용이며 아이템 희귀도와 관계없습니다.
      </Callout>
      <ApiTabs tabs={tabs} />
      <p className="mt-8 flex items-center gap-1.5 text-[13px] text-fg-3">
        <RefreshCw className="size-3.5" aria-hidden />
        {sheet.source === "live" ? "하이퍼드 시트지와 연동되어 10분마다 갱신됩니다." : "저장된 데이터를 표시하고 있습니다."}
      </p>
    </>
  );
}

function ApiSkeleton() {
  return (
    <div aria-busy="true" aria-label="API 보상을 불러오는 중" className="flex flex-col gap-3">
      <Skeleton className="h-11 w-64" />
      <Skeleton className="h-40 w-full" />
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}

export default function ApiRewardsPage() {
  return (
    <DocPage
      href="/rewards/api"
      title="API 보상"
      description="API 수량에 따라 지급되는 보상과 상자 구성품·확률, 퍼드코인 교환처입니다."
      wide
      hideToc
      headerAside={
        <ButtonLink href={API_SHEET.url} external size="sm">
          원본 스프레드시트
          <ExternalLink className="size-3.5" aria-hidden />
        </ButtonLink>
      }
    >
      <Suspense fallback={<ApiSkeleton />}>
        <ApiRewards />
      </Suspense>
    </DocPage>
  );
}
