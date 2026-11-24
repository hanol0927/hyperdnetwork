"use client";

import { useSyncExternalStore } from "react";

/**
 * 브라우저 전용 값(OS, 현재 시각 등)을 hydration 오류 없이 읽습니다.
 * 서버와 hydration 중에는 serverValue를, 이후에는 getValue()를 사용합니다.
 * effect 안에서 setState로 동기화하는 패턴을 대체합니다.
 */
const noop = () => () => {};

export function useClientValue<T>(getValue: () => T, serverValue: T): T {
  return useSyncExternalStore(noop, getValue, () => serverValue);
}

/** 1초 단위로 바뀌는 현재 시각(초). 구독자가 없으면 타이머도 멈춥니다. */
const secondListeners = new Set<() => void>();
let secondTimer: ReturnType<typeof setInterval> | undefined;

function subscribeSeconds(cb: () => void) {
  secondListeners.add(cb);
  if (!secondTimer) secondTimer = setInterval(() => secondListeners.forEach((l) => l()), 1000);
  return () => {
    secondListeners.delete(cb);
    if (!secondListeners.size && secondTimer) {
      clearInterval(secondTimer);
      secondTimer = undefined;
    }
  };
}

const nowSeconds = () => Math.floor(Date.now() / 1000);

/** 현재 시각(초). 서버·hydration 중에는 null */
export function useNowSeconds(): number | null {
  return useSyncExternalStore(subscribeSeconds, nowSeconds, () => null);
}

/** location.hash (앞의 # 제외, 디코딩). 서버에서는 "" */
function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
}
const readHash = () => {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return window.location.hash.slice(1);
  }
};

export function useLocationHash(): string {
  return useSyncExternalStore(subscribeHash, readHash, () => "");
}
