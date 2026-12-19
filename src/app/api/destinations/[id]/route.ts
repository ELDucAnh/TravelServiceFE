import { validPoint } from "@/lib/places";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import {
  deleteDestination,
  DestinationInput,
  getDestinationByIdOrSlug,
  updateDestination,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const admin = await getAdminSession();
  const item = await getDestinationByIdOrSlug(id, Boolean(admin));
  if (!item) {
    return jsonError("Không tìm thấy điểm đến.", 404);
  }
  return jsonOk({ item });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return jsonError("ID điểm đến không hợp lệ.", 400);
  }

  const body = await parseJsonBody<Partial<DestinationInput>>(req);
  if (!validPoint(body?.point)) return jsonError("Mốc bản đồ không hợp lệ.");
  if (!body) {
    return jsonError("Dữ liệu cập nhật không hợp lệ.", 400);
  }

  const updated = await updateDestination(numId, body);
  if (!updated) {
    return jsonError("Không tìm thấy điểm đến.", 404);
  }

  revalidatePublicSite([`/diem-den/${updated.slug}`]);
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
    return jsonError("ID điểm đến không hợp lệ.", 400);
  }

  const existing = await getDestinationByIdOrSlug(numId, true);
  if (!existing) {
    return jsonError("Không tìm thấy điểm đến.", 404);
  }

  await deleteDestination(numId);
  revalidatePublicSite([`/diem-den/${existing.slug}`]);
  return jsonOk({ ok: true });
}
