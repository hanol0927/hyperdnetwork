import Link from "next/link";
import { ArrowUpRight, CalendarClock, CircleHelp, MoonStar, ShieldCheck, Terminal, Users } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { Countdown } from "@/components/home/countdown";
import { ContentThumbnail } from "@/components/media";
import { Badge, Kbd } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { getData } from "@/lib/store/server";
import { DataEditButton } from "@/components/admin/data-editor";
import type { DContent } from "@/lib/data/types";

const guides = [
  { href: "/rules", icon: ShieldCheck, title: "규칙", text: "서버에서 지켜야 할 기본적인 규칙을 확인합니다." },
  { href: "/commands", icon: Terminal, title: "명령어", text: "편리한 서버 이용을 위한 다양한 명령어를 확인합니다." },
  {
    href: "/systems#system-help",
    icon: CircleHelp,
    title: "도움말",
    text: "인게임에서 F7을 누르면 서버 이용에 필요한 정보를 확인할 수 있습니다.",
    key: "F7",
  },
];

export default async function HomePage() {
  const { contents, site } = await getData();
  const featured = site.featured.map((id) => contents.find((x) => x.id === id)).filter((c): c is DContent => Boolean(c));
  const [lead, ...rest] = featured;

  return (
    <main id="main" className="pb-24">
      <Hero />

      {/* 서버 일정 */}
      <section aria-labelledby="schedule-title" className="mx-auto max-w-[1280px] px-5 pt-16 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between gap-3">
          <h2 id="schedule-title" className="text-[24px] tracking-[-0.01em] text-fg md:text-[28px]">
            서버 일정
          </h2>
          <DataEditButton dataset="site" only={["heroLine1", "heroLine2", "openAt", "openLabel", "shutdownFrom", "shutdownTo"]} title="홈 문구 · 서버 일정 편집" label="홈 · 일정 편집" />
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          {/* 브랜드 그라데이션 테두리 — 오픈 카운트다운 강조 영역 */}
          <div className="rounded-[18px] bg-brand-gradient p-px">
            <div className="flex h-full flex-col gap-6 rounded-[17px] bg-surface p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
              <div>
                <p className="flex items-center gap-2 text-[14px] text-fg-2">
                  <CalendarClock className="size-4 text-primary" aria-hidden />
                  서버 오픈
                </p>
                <p className="mt-2 text-[22px] text-fg tabular">
                  <time dateTime={site.openAt}>{site.openLabel}</time>
                </p>
                <p className="mt-1 text-[13px] text-fg-3">한국 표준시(KST) 기준</p>
              </div>
              <Countdown openAt={site.openAt} />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-[18px] border border-line bg-bg-subtle p-6 sm:p-8">
            <div>
              <p className="flex items-center gap-2 text-[14px] text-fg-2">
                <MoonStar className="size-4 text-primary" aria-hidden />
                셧다운 시간
              </p>
              <p className="mt-2 text-[22px] text-fg tabular">
                {site.shutdownFrom} ~ {site.shutdownTo}
              </p>
              <p className="mt-1 text-[13px] text-fg-2">한국 표준시(KST) 기준</p>
            </div>
          </div>
        </div>
      </section>

      {/* 위키 이용 안내 */}
      <section aria-labelledby="guide-title" className="mx-auto max-w-[1280px] px-5 pt-16 sm:px-8 lg:px-12">
        <h2 id="guide-title" className="text-[24px] tracking-[-0.01em] text-fg md:text-[28px]">
          위키 이용 안내
        </h2>
        <ul className="mt-6 grid divide-y divide-line overflow-hidden rounded-[14px] border border-line md:grid-cols-3 md:divide-x md:divide-y-0">
          {guides.map((g) => (
            <li key={g.href}>
              <Link href={g.href} className="group flex h-full items-start gap-4 p-6 transition-colors duration-200 hover:bg-bg-subtle">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-primary-tint text-primary">
                  <g.icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[17px] text-fg">
                    {g.title}
                    {g.key && <Kbd>{g.key}</Kbd>}
                  </span>
                  <span className="mt-1 block text-[14px] leading-relaxed text-fg-2">{g.text}</span>
                </span>
                <ArrowUpRight
                  className="mt-1 size-4 shrink-0 text-fg-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 주요 콘텐츠 — 편집형 레이아웃 */}
      <section aria-labelledby="featured-title" className="mx-auto max-w-[1280px] px-5 pt-16 sm:px-8 lg:px-12">
        <div className="flex items-end justify-between gap-4">
          <h2 id="featured-title" className="text-[24px] tracking-[-0.01em] text-fg md:text-[28px]">
            주요 콘텐츠
          </h2>
          <span className="flex items-center gap-3">
          <DataEditButton dataset="site" only={["featured"]} title="홈 주요 콘텐츠 편집" label="주요 콘텐츠 편집" />
          <Link href="/contents" className="text-[14px] text-primary underline-offset-4 hover:underline">
            {`전체 콘텐츠 ${contents.length}종 보기`}
          </Link>
          </span>
        </div>

        <div className="mt-6 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {lead && <FeatureLink c={lead} className="md:col-span-2 lg:row-span-2" large />}
          {rest.map((c) => (
            <FeatureLink key={c.id} c={c} />
          ))}
        </div>
      </section>
    </main>
  );
}

function FeatureLink({ c, className, large }: { c: DContent; className?: string; large?: boolean }) {
  return (
    <Link href={`/contents/${c.id}`} className={cn("group flex flex-col", className)}>
      <div className="overflow-hidden rounded-[14px]">
        <div className="transition-transform duration-300 ease-out group-hover:scale-[1.02]">
          <ContentThumbnail id={`content.${c.id}`} name={c.name} rounded="rounded-[14px]" sizes={large ? "(max-width: 1024px) 100vw, 840px" : "(max-width: 768px) 100vw, 400px"} />
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className={cn("text-fg transition-colors duration-200 group-hover:text-primary", large ? "text-[22px]" : "text-[17px]")}>{c.name}</h3>
          <p className={cn("mt-1 text-fg-2", large ? "text-[16px]" : "text-[14px]")}>{c.description}</p>
        </div>
        {c.players.trim() && (
          <Badge tone="mint" className="mt-1 shrink-0">
            <Users className="size-3" aria-hidden />
            {c.players}
          </Badge>
        )}
      </div>
    </Link>
  );
}
