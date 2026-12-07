import { clearSessionCookies } from "@/lib/admin-auth";

export async function POST() {
  await clearSessionCookies();
  return Response.json({ ok: true });
}
