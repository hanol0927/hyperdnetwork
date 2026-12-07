import type { Metadata } from "next";
import { AlertTriangle, CircleCheck, Layers } from "lucide-react";
import { DocPage } from "@/components/layout/doc-page";
import { ScreenshotGallery } from "@/components/media";
import { Section } from "@/components/ui/primitives";
import { getData } from "@/lib/store/server";
import { DataEditButton } from "@/components/admin/data-editor";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "서버 규칙",
  description: "하이퍼드 네트워크에서 지켜야 할 기본 서버 규칙입니다.",
};

const kindMeta = {
  required: { icon: CircleCheck, label: "필수", cls: "text-primary bg-primary-tint" },
  prohibited: { icon: AlertTriangle, label: "금지", cls: "text-danger bg-[color-mix(in_oklab,var(--danger)_9%,transparent)]" },
  limit: { icon: Layers, label: "제한", cls: "text-warning bg-[color-mix(in_oklab,var(--warning)_6%,transparent)]" },
} as const;

export default async function RulesPage() {
  const { serverRules } = await getData();
  return (
    <DocPage href="/rules" title="서버 규칙" description="하이퍼드 네트워크에서 모든 플레이어가 지켜야 할 기본 규칙입니다.">
      <Section id="rules" title="기본 규칙" description={`총 ${serverRules.length}개 항목`} actions={<DataEditButton dataset="serverRules" />}>
        <ol className="divide-y divide-line border-y border-line">
          {serverRules.map((r, i) => {
            const meta = kindMeta[r.kind];
            const Icon = meta.icon;
            return (
              <li key={r.id} id={`rule-${i + 1}`} className="scroll-mt-24 py-5">
                <div className="flex items-start gap-4 sm:gap-5">
                  <span className="w-7 shrink-0 pt-[2px] text-[20px] leading-7 text-fg-3 tabular">{String(i + 1).padStart(2, "0")}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[17px] leading-7 text-fg">{r.text}</p>
                  </div>
                  <span className={cn("inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[6px] px-2 text-[12px]", meta.cls)}>
                    <Icon className="size-3.5" aria-hidden />
                    {meta.label}
                  </span>
                </div>
                {r.images && <ScreenshotGallery ids={r.images} className="mt-4 pl-11 sm:pl-12" />}
              </li>
            );
          })}
        </ol>
      </Section>
    </DocPage>
  );
}
