import type { Metadata } from "next";
import { DocPage } from "@/components/layout/doc-page";
import { ScreenshotGallery } from "@/components/media";
import { Callout, Section } from "@/components/ui/primitives";
import { gymScreenshots } from "@/data/rules";
import { getData } from "@/lib/store/server";
import { DataEditButton } from "@/components/admin/data-editor";
import { BannedFinder } from "./banned-finder";

export const metadata: Metadata = {
  title: "체육관 규칙",
  description: "체육관 도전 전 반드시 확인해야 할 공통 규칙, 기본 규칙, 금지 기술·특성·아이템입니다.",
};

function NumberedList({ items }: { items: string[] }) {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {items.map((t, i) => (
        <li key={`${i}-${t}`} className="flex gap-4 py-4">
          <span className="w-6 shrink-0 text-fg-3 tabular">{i + 1}.</span>
          <span className="text-fg">{t}</span>
        </li>
      ))}
    </ol>
  );
}

export default async function GymRulesPage() {
  const { gymNotice, gymCommonRules, gymBasicRules, gymLevelExample } = await getData();
  return (
    <DocPage href="/gym-rules" title="체육관 규칙" description="체육관에 도전하기 전에 반드시 확인해야 하는 규칙입니다." wide>
      <section id="notice-wrap" aria-label="필독 안내">
        <Callout
          tone="warning"
          title={
            <span className="flex items-center justify-between gap-3">
              <span id="notice">필독 안내</span>
              <DataEditButton dataset="gymNotice" />
            </span>
          }
        >
          <ul className="mt-1 flex flex-col gap-1.5">
            {gymNotice.map((t, i) => (
              <li key={`${i}-${t}`} className="flex gap-2">
                <span aria-hidden className="mt-[11px] size-1 shrink-0 rounded-full bg-current" />
                {t}
              </li>
            ))}
          </ul>
        </Callout>
      </section>

      <Section id="common" title="공통 규칙" actions={<DataEditButton dataset="gymCommonRules" />}>
        <NumberedList items={gymCommonRules} />
      </Section>

      <Section id="basic" title="체육관 기본 규칙" actions={<DataEditButton dataset="gymBasicRules" />}>
        <NumberedList items={gymBasicRules} />
        <div className="mt-5 rounded-[12px] border border-line bg-bg-subtle px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] text-fg-2">레벨 제한 예시</p>
            <DataEditButton dataset="gymLevelExample" />
          </div>
          <p className="mt-1 text-fg">{gymLevelExample}</p>
        </div>
      </Section>

      <BannedFinder />

      <ScreenshotGallery ids={gymScreenshots} className="pt-12" title="체육관 참고 이미지" columns={2} />
    </DocPage>
  );
}
