import { requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import { deleteExperience, updateExperience } from "@/lib/queries";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return jsonError("ID trải nghiệm không hợp lệ.", 400);
  }

  const body = await parseJsonBody<Record<string, unknown>>(req);
  if (!body) {
    return jsonError("Dữ liệu cập nhật không hợp lệ.", 400);
  }

  const updated = await updateExperience(numId, body);
  if (!updated) {
    return jsonError("Không tìm thấy trải nghiệm.", 404);
  }

  revalidatePublicSite();
  return jsonOk({ item: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return jsonError("ID trải nghiệm không hợp lệ.", 400);
  }

  const deleted = await deleteExperience(numId);
  if (!deleted) {
    return jsonError("Không tìm thấy trải nghiệm.", 404);
  }

  revalidatePublicSite();
  return jsonOk({ ok: true });
}
