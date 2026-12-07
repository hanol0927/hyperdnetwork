"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

export type AdminSession = {
  admin: boolean;
  storage?: "blob" | "local" | "none";
  discord?: { webhook: boolean; role: boolean };
};

type AdminCtx = {
  /** 서버에서 확인된 관리자 여부 */
  isAdmin: boolean;
  session: AdminSession | null;
  /** 편집 모드 — 켜져 있을 때만 이미지 드롭존·편집 버튼이 보입니다 */
  editing: boolean;
  setEditing: (v: boolean) => void;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  /** 저장 후 현재 페이지를 서버에서 다시 받아옴 */
  reload: () => void;
};

const Ctx = createContext<AdminCtx>({
  isAdmin: false,
  session: null,
  editing: false,
  setEditing: () => {},
  refreshSession: async () => {},
  logout: async () => {},
  reload: () => {},
});

export const useAdmin = () => useContext(Ctx);

/* 표시용 쿠키(hyperd_admin_ui)가 있을 때만 세션을 확인 → 일반 방문자는 추가 요청 없음 */
const cookieListeners = new Set<() => void>();
const readFlag = () => document.cookie.split("; ").some((c) => c === "hyperd_admin_ui=1");
function subscribeCookie(cb: () => void) {
  cookieListeners.add(cb);
  return () => cookieListeners.delete(cb);
}
export function notifyAdminCookieChanged() {
  cookieListeners.forEach((l) => l());
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const flag = useSyncExternalStore(subscribeCookie, readFlag, () => false);
  const [session, setSession] = useState<AdminSession | null>(null);
  const [editing, setEditing] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      setSession((await res.json()) as AdminSession);
    } catch {
      setSession({ admin: false });
    }
  }, []);

  useEffect(() => {
    if (!flag) return;
    let alive = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((r) => r.json() as Promise<AdminSession>)
      .then((s) => alive && setSession(s))
      .catch(() => alive && setSession({ admin: false }));
    return () => {
      alive = false;
    };
  }, [flag]);

  const logout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setSession({ admin: false });
    notifyAdminCookieChanged();
    router.refresh();
  }, [router]);

  const reload = useCallback(() => router.refresh(), [router]);

  const isAdmin = flag && Boolean(session?.admin);
  const value = useMemo(
    () => ({ isAdmin, session, editing: isAdmin && editing, setEditing, refreshSession, logout, reload }),
    [isAdmin, session, editing, refreshSession, logout, reload],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** 편집 모드일 때만 children을 보여줍니다 (빈 여백이 방문자 화면에 남지 않도록). */
export function EditOnly({ children }: { children: React.ReactNode }) {
  const { editing } = useAdmin();
  return editing ? <>{children}</> : null;
}
