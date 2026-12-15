import { getRepo } from "@/lib/db";
import { isPublic } from "@/lib/db/query";

/** Public listing lookup by ids (used by the device-local "Saved" page). */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 60);
  const repo = await getRepo();
  const rows = await Promise.all(ids.map((id) => repo.getListing(id)));
  const items = rows.filter((l) => l && isPublic(l) && !l.seller?.suspended);
  return Response.json({ items });
}
