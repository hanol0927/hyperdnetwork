"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { m } from "motion/react";
import { animate, createDrawable, stagger } from "animejs";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { useAsset, useData } from "@/components/site-data";
import { site } from "@/data/site";
import { HeroImage } from "@/components/media";

const ease = [0.16, 1, 0.3, 1] as const;

/** Anime.js: 로고를 감싸는 브랜드 궤도 라인을 한 번 그립니다 (SVG 라인 애니메이션). */
function OrbitLines() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = createDrawable(svg.querySelectorAll("[data-draw]"));
    const anim = animate(paths, {
      draw: ["0 0", "0 1"],
      ease: "inOutQuad",
      duration: 1400,
      delay: stagger(160, { start: 200 }),
    });
    const dots = animate(svg.querySelectorAll("[data-dot]"), {
      opacity: [0, 1],
      scale: [0.4, 1],
      ease: "outBack",
      duration: 500,
      delay: stagger(120, { start: 1100 }),
    });
    return () => {
      anim.revert();
      dots.revert();
    };
  }, []);

  return (
    <svg ref={ref} viewBox="0 0 400 400" fill="none" aria-hidden className="absolute inset-0 h-full w-full overflow-visible">
      <defs>
        <linearGradient id="hero-orbit" x1="0" y1="0" x2="400" y2="400" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#B7E5E4" />
          <stop offset="0.33" stopColor="#83B9EA" />
          <stop offset="0.66" stopColor="#4D53EE" />
          <stop offset="1" stopColor="#7B15F3" />
        </linearGradient>
      </defs>
      <circle data-draw cx="200" cy="200" r="192" stroke="url(#hero-orbit)" strokeWidth="1.5" />
      <ellipse data-draw cx="200" cy="200" rx="196" ry="132" transform="rotate(-24 200 200)" stroke="url(#hero-orbit)" strokeOpacity="0.55" strokeWidth="1" />
      <ellipse data-draw cx="200" cy="200" rx="196" ry="150" transform="rotate(32 200 200)" stroke="url(#hero-orbit)" strokeOpacity="0.35" strokeWidth="1" />
      <circle data-dot cx="392" cy="200" r="4" fill="#4D53EE" style={{ transformOrigin: "392px 200px" }} />
      <circle data-dot cx="40" cy="110" r="3" fill="#83B9EA" style={{ transformOrigin: "40px 110px" }} />
      <circle data-dot cx="300" cy="372" r="3.5" fill="#7B15F3" style={{ transformOrigin: "300px 372px" }} />
    </svg>
  );
}

export function Hero() {
  const heroImage = useAsset("home.hero");
  const { site: siteData } = useData();
  const heroLines = [siteData.heroLine1, siteData.heroLine2].filter(Boolean);
  const hasImage = Boolean(heroImage?.exists);

  return (
    <section aria-labelledby="hero-title" className={hasImage ? "relative isolate overflow-hidden" : "hero-mesh relative isolate overflow-hidden"}>
      {hasImage && (
        <>
          <div className="absolute inset-0 -z-10">
            <HeroImage id="home.hero" />
          </div>
          {/* 이미지가 있어도 제목 가독성을 유지하는 오버레이 */}
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,var(--bg)_0%,color-mix(in_oklab,var(--bg)_82%,transparent)_45%,color-mix(in_oklab,var(--bg)_20%,transparent)_100%)]" />
        </>
      )}

      <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 pt-14 pb-16 sm:px-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:px-12 lg:pt-20 lg:pb-24">
        <div>
          <m.h1
            id="hero-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.06 }}
            className="text-[44px] leading-[1.05] tracking-[-0.035em] text-fg sm:text-[56px] lg:text-[64px]"
          >
            HYPERD
            <br />
            NETWORK
          </m.h1>
          <m.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.1 }}
            className="mt-4 text-[20px] text-primary sm:text-[22px]"
          >
            {site.title}
          </m.p>
          <m.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.14 }}
            className="mt-5 max-w-[460px] text-[17px] leading-[1.75] text-fg-2"
          >
            {heroLines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </m.div>
          <m.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.22 }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <ButtonLink href="/rules" variant="primary">
              서버 규칙 읽기
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/contents">콘텐츠 둘러보기</ButtonLink>
          </m.div>
        </div>

        <m.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease, delay: 0.1 }}
          className="relative mx-auto aspect-square w-full max-w-[300px] sm:max-w-[360px] md:max-w-[400px]"
        >
          <OrbitLines />
          <div className="absolute inset-[7%]">
            <Image
              src="/images/brand/logo.png"
              alt="하이퍼드 네트워크 로고"
              width={372}
              height={372}
              priority
              sizes="(max-width: 768px) 280px, 372px"
              className="size-full object-contain"
            />
          </div>
        </m.div>
      </div>
    </section>
  );
}
