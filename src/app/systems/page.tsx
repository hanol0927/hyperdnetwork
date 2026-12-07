import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/layout/doc-page";
import { ScreenshotGallery } from "@/components/media";
import { Kbd, Section } from "@/components/ui/primitives";
import { systemGroups, systemIcon, systemImages } from "@/data/systems";
import { getData } from "@/lib/store/server";
import { DataEditButton } from "@/components/admin/data-editor";

export const metadata: Metadata = {
  title: "시스템",
  description: "보상·업적, 마을 관리, 편의 기능, 포켓몬 관리 시스템을 확인하세요.",
};

export default async function SystemsPage() {
  const { systems, commands } = await getData();
  const groups = systemGroups.map((g) => ({ ...g, systems: systems.filter((s) => s.group === g.id) })).filter((g) => g.systems.length);
  return (
    <DocPage
      href="/systems"
      title="시스템"
      description="하이퍼드 네트워크의 시스템을 기능별로 정리했습니다."
      wide
      headerAside={<DataEditButton dataset="systems" label="시스템 추가·편집" />}
    >
      {groups.map((g) => (
        <Section key={g.id} id={g.id} title={g.title}>
          <ul className="grid gap-px overflow-hidden rounded-[14px] border border-line bg-[var(--border)] md:grid-cols-2">
            {g.systems.map((s, i) => {
              const Icon = systemIcon(s.icon);
              const cmd = s.command ? commands.find((c) => c.id === s.command) : undefined;
              const odd = g.systems.length % 2 === 1 && i === g.systems.length - 1;
              return (
                <li key={s.id} id={`system-${s.id}`} className={`scroll-mt-28 bg-surface p-5 target:bg-primary-tint sm:p-6 ${odd ? "md:col-span-2" : ""}`}>
                  <div className="flex items-start gap-4">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-primary-tint text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="flex flex-wrap items-center gap-2 text-[17px] text-fg">
                        {s.name}
                        {s.id === "help" && <Kbd>F7</Kbd>}
                        {cmd && (
                          <Link href={`/commands#cmd-${cmd.id}`} className="rounded-[6px] bg-bg-subtle px-1.5 py-0.5 font-mono text-[12px] text-primary hover:underline">
                            {cmd.syntax}
                          </Link>
                        )}
                      </h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-fg-2">{s.description}</p>
                    </div>
                  </div>
                  <ScreenshotGallery name={s.name} ids={systemImages[s.id] ?? [`systems.${s.id}`]} columns={1} className="mt-4" />
                </li>
              );
            })}
          </ul>
        </Section>
      ))}
    </DocPage>
  );
}
