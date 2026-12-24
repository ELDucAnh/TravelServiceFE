import { jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import { travel, receipt, type Inquiry } from "@/lib/travel";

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
  const { receipts } = await travel<{ receipts: Inquiry[] }>("personal");
  const ids = new Set(body.ids);
  return jsonOk({ items: receipts.filter((r) => ids.has(r.id)).map((r) => ({ id: r.id, status: receipt(r).status })) });
}
