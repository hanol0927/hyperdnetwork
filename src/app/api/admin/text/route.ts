import { requireAdmin } from "@/lib/admin-auth";
import { contents } from "@/data/contents";
import { wikiItems } from "@/data/items";
import { StorageUnavailableError, updateStore } from "@/lib/store/server";
import { LIMITS } from "@/lib/store/types";

const FIELDS = {
  content: ["description", "howto"],
  item: ["description", "usage", "acquisition"],
} as const;

/**
 * 텍스트 수정: { kind: "content" | "item", id, field, value }
 * value 가 빈 문자열이면 덮어쓰기를 지우고 원본 값으로 돌아갑니다.
 */
export async function PATCH(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const b = (await req.json().catch(() => null)) as { kind?: string; id?: string; field?: string; value?: unknown } | null;
  const kind = b?.kind === "content" || b?.kind === "item" ? b.kind : null;
  if (!kind) return Response.json({ error: "잘못된 요청입니다." }, { status: 400 });
  const id = String(b?.id ?? "");
  const field = String(b?.field ?? "");
  const exists = kind === "content" ? contents.some((c) => c.id === id) : wikiItems.some((w) => w.key === id);
  if (!exists || !(FIELDS[kind] as readonly string[]).includes(field))
    return Response.json({ error: "수정할 수 없는 항목입니다." }, { status: 400 });
  if (typeof b?.value !== "string") return Response.json({ error: "내용이 없습니다." }, { status: 400 });
  const value = b.value.replace(/\r\n/g, "\n").trim();
  if (value.length > LIMITS.text) return Response.json({ error: `${LIMITS.text}자 이하로 입력해 주세요.` }, { status: 413 });

  try {
    await updateStore((s) => {
      const bucket = kind === "content" ? s.contents : s.items;
      const entry = { ...(bucket[id] ?? {}) } as Record<string, string>;
      if (value) entry[field] = value;
      else delete entry[field];
      if (Object.keys(entry).length) bucket[id] = entry;
      else delete bucket[id];
    });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "저장하지 못했습니다." },
      { status: e instanceof StorageUnavailableError ? 503 : 500 },
    );
  }
}
