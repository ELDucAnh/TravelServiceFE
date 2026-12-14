import { changeAdminPassword, requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";

export async function POST(req: Request) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const body = await parseJsonBody<{ currentPassword?: string; newPassword?: string }>(req);
  if (!body?.currentPassword || !body?.newPassword) {
    return jsonError("Vui lòng nhập mật khẩu hiện tại và mật khẩu mới.", 400);
  }

  const result = changeAdminPassword(admin.id, body.currentPassword, body.newPassword);
  if (!result.ok) {
    return jsonError(result.message, 400);
  }

  return jsonOk({ ok: true, message: result.message });
}
