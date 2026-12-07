"use client";

import { useEffect, useRef } from "react";
import { animate } from "animejs";
import { useNowSeconds } from "@/lib/use-client-value";

type Left = { d: number; h: number; m: number; s: number } | null;

function compute(now: number, target: number): Left {
  const t = target - now;
  if (t <= 0) return null;
  return { d: Math.floor(t / 86400), h: Math.floor((t % 86400) / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
}

/** Anime.js: 값이 바뀔 때 새 숫자만 아래에서 올라오며 나타납니다. */
function Digit({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = animate(el, { translateY: ["55%", "0%"], opacity: [0, 1], duration: 360, ease: "outExpo" });
    return () => {
      a.revert();
    };
  }, [value]);
  return (
    <span className="inline-block overflow-hidden align-bottom">
      <span ref={ref} className="inline-block">
        {value}
      </span>
    </span>
  );
}

function Unit({ value, label, pad = 2 }: { value: number | null; label: string; pad?: number }) {
  const str = value === null ? "--" : String(value).padStart(pad, "0");
  return (
    <div className="flex min-w-0 flex-col">
      <span className="tabular text-[34px] leading-none tracking-[-0.02em] text-fg sm:text-[44px]">
        {str.split("").map((c, i) => (
          <Digit key={`${i}-${str.length}`} value={c} />
        ))}
      </span>
      <span className="mt-2 text-[13px] text-fg-3">{label}</span>
    </div>
  );
}

export function Countdown({ openAt }: { openAt: string }) {
  const target = Math.floor(new Date(openAt).getTime() / 1000);
  // 서버·hydration 중에는 null → 자리만 표시하고, 이후 1초 단위 공용 타이머를 구독합니다.
  // 구독이 끝나면(언마운트) 타이머도 자동 해제됩니다.
  const now = useNowSeconds();
  const left: Left | undefined = now === null || !Number.isFinite(target) ? undefined : compute(now, target);

  if (left === null)
    return (
      <p className="text-[22px] text-fg" role="status">
        하이퍼드 네트워크가 오픈되었습니다.
      </p>
    );

  return (
    <div role="timer" aria-live="off" aria-label="서버 오픈까지 남은 시간">
      <div className="grid grid-cols-[repeat(4,auto)] justify-start gap-x-6 sm:gap-x-10">
        <Unit value={left ? left.d : null} label="일" pad={left && left.d >= 100 ? 3 : 2} />
        <Unit value={left ? left.h : null} label="시간" />
        <Unit value={left ? left.m : null} label="분" />
        <Unit value={left ? left.s : null} label="초" />
      </div>
      {left === undefined && <span className="sr-only">남은 시간을 계산하는 중입니다</span>}
    </div>
  );
}
