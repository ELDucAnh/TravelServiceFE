import { getAdminSession, requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import {
  ArticleInput,
  deleteArticle,
  getArticleByIdOrSlug,
  updateArticle,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const admin = await getAdminSession();
  const item = await getArticleByIdOrSlug(id, Boolean(admin));
  if (!item) {
    return jsonError("Không tìm thấy bài viết.", 404);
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
    return jsonError("ID bài viết không hợp lệ.", 400);
  }

  const body = await parseJsonBody<Partial<ArticleInput>>(req);
  if (!body) {
    return jsonError("Dữ liệu cập nhật không hợp lệ.", 400);
  }

  const updated = await updateArticle(numId, body);
  if (!updated) {
    return jsonError("Không tìm thấy bài viết.", 404);
  }

  revalidatePublicSite([`/bai-viet/${updated.slug}`]);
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
    return jsonError("ID bài viết không hợp lệ.", 400);
  }

  const existing = await getArticleByIdOrSlug(numId, true);
  if (!existing) {
    return jsonError("Không tìm thấy bài viết.", 404);
  }

  await deleteArticle(numId);
  revalidatePublicSite([`/bai-viet/${existing.slug}`]);
  return jsonOk({ ok: true });
}
