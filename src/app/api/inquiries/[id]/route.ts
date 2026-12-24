import { requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import { deleteInquiry, updateInquiryStatus } from "@/lib/queries";
import { InquiryStatus } from "@/types/krung";

const ALLOWED_STATUSES: InquiryStatus[] = ["Mới tiếp nhận", "Đã phản hồi", "Đã lưu trữ"];

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await parseJsonBody<{ status?: InquiryStatus }>(req);
  if (!body?.status || !ALLOWED_STATUSES.includes(body.status)) {
    return jsonError("Trạng thái yêu cầu không hợp lệ.", 400);
  }

  const updated = await updateInquiryStatus(id, body.status);
  if (!updated) {
    return jsonError("Không tìm thấy yêu cầu liên hệ.", 404);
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
  const deleted = await deleteInquiry(id);
  if (!deleted) {
    return jsonError("Không tìm thấy yêu cầu liên hệ.", 404);
  }

  revalidatePublicSite();
  return jsonOk({ ok: true });
}
