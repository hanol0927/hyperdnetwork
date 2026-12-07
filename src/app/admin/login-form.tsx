"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LockKeyhole } from "lucide-react";
import { notifyAdminCookieChanged } from "@/components/admin/admin-context";

export function LoginForm() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "로그인하지 못했습니다.");
      return;
    }
    setPw("");
    notifyAdminCookieChanged();
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="max-w-[380px]">
      <label htmlFor="admin-pw" className="mb-2 block text-[14px] text-fg-2">
        관리자 비밀번호
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-3" aria-hidden />
          <input
            id="admin-pw"
            type="password"
            autoComplete="current-password"
            required
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            className="h-11 w-full rounded-[10px] border border-line bg-surface pr-3 pl-9 text-fg outline-none focus:border-primary"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "admin-pw-error" : undefined}
          />
        </div>
        <button type="submit" disabled={busy} className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-4 text-[14px] text-on-primary disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
          로그인
        </button>
      </div>
      {error && (
        <p id="admin-pw-error" role="alert" className="mt-2 text-[14px] text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
