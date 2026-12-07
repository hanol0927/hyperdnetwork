import { adminConfigured, checkPassword, setSessionCookies } from "@/lib/admin-auth";

export async function POST(req: Request) {
  if (!adminConfigured())
    return Response.json({ error: "관리자 비밀번호(ADMIN_PASSWORD)가 설정되지 않았습니다." }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (!checkPassword(password)) {
    // 무차별 대입을 늦추기 위한 지연
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: "비밀번호가 올바르지 않습니다." }, { status: 401 });
  }
  await setSessionCookies();
  return Response.json({ ok: true });
}
