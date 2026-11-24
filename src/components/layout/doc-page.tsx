import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { findNav, groupOf, prevNext } from "@/data/navigation";
import { MobileToc, Toc } from "./toc";
import { cn } from "@/lib/cn";

type Crumb = { label: string; href?: string };

export function DocPage({
  href,
  title,
  description,
  children,
  extraCrumbs = [],
  wide = false,
  hideToc = false,
  headerAside,
}: {
  /** 이 문서가 속한 내비게이션 경로 (이전/다음·브레드크럼 기준) */
  href: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  extraCrumbs?: Crumb[];
  /** 표·그리드가 많은 페이지는 본문 폭을 넓힙니다 */
  wide?: boolean;
  hideToc?: boolean;
  headerAside?: React.ReactNode;
}) {
  const nav = findNav(href);
  const group = nav ? groupOf(nav.href) : undefined;
  const { prev, next } = prevNext(nav?.href ?? href);
  const crumbs: Crumb[] = [
    { label: "홈", href: "/" },
    ...(group ? [{ label: group.title }] : []),
    ...(nav && nav.href !== "/" ? [{ label: nav.title, href: extraCrumbs.length ? nav.href : undefined }] : []),
    ...extraCrumbs,
  ];

  return (
    <div className="flex gap-10 px-5 pt-8 pb-20 sm:px-8 lg:px-12 lg:pt-10">
      <main id="main" className={cn("min-w-0 flex-1", wide ? "max-w-[1040px]" : "max-w-[800px]")}>
        <nav aria-label="현재 위치" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1 text-[13px] text-fg-3">
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
                {c.href && i < crumbs.length - 1 ? (
                  <Link href={c.href} className="rounded-[4px] transition-colors hover:text-fg">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current={i === crumbs.length - 1 ? "page" : undefined} className={cn(i === crumbs.length - 1 && "text-fg-2")}>
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <header className="mb-10 flex flex-wrap items-start justify-between gap-x-8 gap-y-4 border-b border-line pb-8">
          <div className="min-w-0 max-w-[640px]">
            <h1 className="text-[30px] leading-[1.25] tracking-[-0.02em] text-balance text-fg md:text-[36px]">{title}</h1>
            {description && <p className="mt-3 text-[16px] leading-relaxed text-fg-2">{description}</p>}
          </div>
          {headerAside}
        </header>

        {!hideToc && <MobileToc />}

        <div>{children}</div>

        {(prev || next) && (
          <nav aria-label="이전 및 다음 문서" className="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
            {prev ? (
              <Link
                href={prev.href}
                className="group flex flex-col rounded-[12px] border border-line px-5 py-4 transition-colors duration-200 hover:border-[color-mix(in_oklab,var(--primary)_40%,var(--border))] hover:bg-bg-subtle"
              >
                <span className="flex items-center gap-1.5 text-[13px] text-fg-2">
                  <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden />
                  이전 문서
                </span>
                <span className="mt-1 text-fg">{prev.title}</span>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next && (
              <Link
                href={next.href}
                className="group flex flex-col items-end rounded-[12px] border border-line px-5 py-4 text-right transition-colors duration-200 hover:border-[color-mix(in_oklab,var(--primary)_40%,var(--border))] hover:bg-bg-subtle"
              >
                <span className="flex items-center gap-1.5 text-[13px] text-fg-2">
                  다음 문서
                  <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
                </span>
                <span className="mt-1 text-fg">{next.title}</span>
              </Link>
            )}
          </nav>
        )}
      </main>

      {!hideToc && (
        <aside aria-label="페이지 목차" className="hidden w-[var(--toc-w)] shrink-0 xl:block">
          <div className="sticky top-[calc(var(--header-h)+40px)] max-h-[calc(100dvh-var(--header-h)-80px)] overflow-y-auto">
            <Toc />
          </div>
        </aside>
      )}
    </div>
  );
}
