import { jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import { getDb } from "@/lib/db";

// Only new, opaque receipt IDs are accepted. Never return contact details.
export async function POST(req: Request) {
  const body = await parseJsonBody<{ ids: string[] }>(req);
  if (
    !Array.isArray(body?.ids) ||
    body.ids.length > 100 ||
    body.ids.some((id) => typeof id !== "string" || !/^[a-f0-9-]{36}$/.test(id))
  ) {
    return jsonError("Mã yêu cầu không hợp lệ.");
  }
  const query = getDb().prepare("SELECT id, status FROM inquiries WHERE id = ?");
  return jsonOk({ items: body.ids.map((id) => query.get(id)).filter(Boolean) });
}
