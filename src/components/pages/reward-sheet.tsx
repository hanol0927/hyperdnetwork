import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { DocPage } from "@/components/layout/doc-page";
import { ButtonLink } from "@/components/ui/button";
import { Callout, Skeleton } from "@/components/ui/primitives";
import { getRewardSheet, sheetUrl, type RewardSheetKey } from "@/lib/sheets";
import { RewardTable } from "./reward-table";

const meta: Record<RewardSheetKey, { href: string; title: string; description: string }> = {
  pokedex: { href: "/rewards/pokedex", title: "도감 보상", description: "포켓몬 도감 달성률에 따라 지급되는 보상입니다." },
};

async function SheetData({ sheet }: { sheet: RewardSheetKey }) {
  const data = await getRewardSheet(sheet);
  return (
    <>
      {data.source === "snapshot" && (
        <Callout tone="warning" title="실시간 데이터를 불러오지 못했습니다" className="mb-6">
          <p>
            Google Sheets 연동에 실패해 {data.fetchedAt} 기준으로 저장된 데이터를 표시합니다. 최신 보상은 원본 스프레드시트에서 확인해 주세요.
          </p>
          <a href={sheetUrl(sheet)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline">
            원본 스프레드시트 열기 <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </Callout>
      )}
      {data.notes.length > 0 && (
        <Callout tone="info" title="보상 구간 안내" className="mb-8">
          {data.notes.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </Callout>
      )}
      <RewardTable sheet={sheet} tiers={data.tiers} source={data.source} />
    </>
  );
}

function SheetSkeleton() {
  return (
    <div aria-busy="true" aria-label="보상 데이터를 불러오는 중" className="flex flex-col gap-3">
      <Skeleton className="h-11 w-full" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}

export function RewardSheetPage({ sheet }: { sheet: RewardSheetKey }) {
  const m = meta[sheet];
  return (
    <DocPage
      href={m.href}
      title={m.title}
      description={m.description}
      wide
      hideToc
      headerAside={
        <ButtonLink href={sheetUrl(sheet)} external size="sm">
          원본 스프레드시트
          <ExternalLink className="size-3.5" aria-hidden />
        </ButtonLink>
      }
    >
      <Suspense fallback={<SheetSkeleton />}>
        <SheetData sheet={sheet} />
      </Suspense>
    </DocPage>
  );
}
