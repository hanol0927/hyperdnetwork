import { randomBytes } from "node:crypto";
import { requireAdmin } from "@/lib/admin-auth";
import { notifyPatchNote } from "@/lib/discord";
import { StorageUnavailableError, updateStore } from "@/lib/store/server";
import { LIMITS, type PatchNote } from "@/lib/store/types";

type Body = { id?: unknown; title?: unknown; body?: unknown; notify?: unknown };

function validate(b: Body | null) {
  const title = typeof b?.title === "string" ? b.title.trim() : "";
  const body = typeof b?.body === "string" ? b.body.replace(/\r\n/g, "\n").trim() : "";
  if (!title) return { error: "제목을 입력해 주세요." };
  if (!body) return { error: "내용을 입력해 주세요." };
  if (title.length > LIMITS.title) return { error: `제목은 ${LIMITS.title}자 이하로 입력해 주세요.` };
  if (body.length > LIMITS.body) return { error: `내용은 ${LIMITS.body}자 이하로 입력해 주세요.` };
  return { title, body };
}

function siteOrigin(req: Request) {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  return host ? `${proto}://${host}` : new URL(req.url).origin;
}

function fail(e: unknown) {
  return Response.json(
    { error: e instanceof Error ? e.message : "저장하지 못했습니다." },
    { status: e instanceof StorageUnavailableError ? 503 : 500 },
  );
}

/** 새 패치노트 작성 (+ 디스코드 알림) */
export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const b = (await req.json().catch(() => null)) as Body | null;
  const v = validate(b);
  if ("error" in v) return Response.json({ error: v.error }, { status: 400 });

  const now = new Date().toISOString();
  const note: PatchNote = {
    id: `pn-${Date.now().toString(36)}${randomBytes(2).toString("hex")}`,
    title: v.title,
    body: v.body,
    createdAt: now,
    updatedAt: now,
  };
  try {
    await updateStore((s) => {
      s.patchNotes.unshift(note);
    });
  } catch (e) {
    return fail(e);
  }

  let notified: PatchNote["notified"];
  if (b?.notify !== false) {
    const r = await notifyPatchNote(`${siteOrigin(req)}/patch-notes#${note.id}`);
    notified = { at: new Date().toISOString(), ...r };
    await updateStore((s) => {
      const n = s.patchNotes.find((x) => x.id === note.id);
      if (n) n.notified = notified;
    }).catch(() => {});
  }
  return Response.json({ ok: true, id: note.id, notified });
}

/** 패치노트 수정 (알림은 다시 보내지 않음) */
export async function PATCH(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const b = (await req.json().catch(() => null)) as Body | null;
  const id = typeof b?.id === "string" ? b.id : "";
  const v = validate(b);
  if ("error" in v) return Response.json({ error: v.error }, { status: 400 });
  try {
    const found = await updateStore((s) => {
      const n = s.patchNotes.find((x) => x.id === id);
      if (!n) return false;
      n.title = v.title;
      n.body = v.body;
      n.updatedAt = new Date().toISOString();
      return true;
    });
    if (!found) return Response.json({ error: "패치노트를 찾을 수 없습니다." }, { status: 404 });
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(req.url).searchParams.get("id") ?? "";
  try {
    const found = await updateStore((s) => {
      const before = s.patchNotes.length;
      s.patchNotes = s.patchNotes.filter((x) => x.id !== id);
      return s.patchNotes.length !== before;
    });
    if (!found) return Response.json({ error: "패치노트를 찾을 수 없습니다." }, { status: 404 });
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
