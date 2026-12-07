import { isAdmin } from "@/lib/admin-auth";
import { discordConfigured } from "@/lib/discord";
import { storageMode } from "@/lib/store/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await isAdmin();
  if (!admin) return Response.json({ admin: false });
  return Response.json({ admin: true, storage: storageMode(), discord: discordConfigured() });
}
