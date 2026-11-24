"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, m } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { IconButton } from "@/components/ui/button";

export const THEME_KEY = "hyperd-theme";

/** <head>에서 먼저 실행되어 첫 페인트 전에 테마를 적용합니다 (깜빡임 방지). 최초 방문 = light */
export const themeScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');document.documentElement.dataset.theme=(t==='dark'?'dark':'light');}catch(e){document.documentElement.dataset.theme='light';}})();`;

type Theme = "light" | "dark";
const listeners = new Set<() => void>();

function read(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function setTheme(t: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.dataset.theme = t;
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {}
  // 두 프레임 뒤 트랜지션 복구 → 색 전환 시 깜빡임·잔상 방지
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  listeners.forEach((l) => l());
}

export function useTheme() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "light" as Theme,
  );
}

export function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <IconButton label={next === "dark" ? "다크 모드로 전환" : "라이트 모드로 전환"} onClick={() => setTheme(next)}>
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={theme}
          initial={{ opacity: 0, rotate: -40, scale: 0.8 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 40, scale: 0.8 }}
          transition={{ duration: 0.16 }}
          className="inline-flex"
        >
          {theme === "dark" ? <Moon className="size-[18px]" aria-hidden /> : <Sun className="size-[18px]" aria-hidden />}
        </m.span>
      </AnimatePresence>
    </IconButton>
  );
}
