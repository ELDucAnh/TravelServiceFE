import { getAdminSession, requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import { createExperience, listExperiences } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeAll = searchParams.get("all") === "1";
  let onlyPublished = true;
  if (includeAll) {
    const admin = await getAdminSession();
    onlyPublished = !admin;
  }
  return jsonOk({ items: await listExperiences(onlyPublished) });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const body = await parseJsonBody<{
    slug?: string;
    title?: string;
    timing?: string;
    tagLabel?: string;
    area?: string;
    imageUrl?: string;
    description?: string;
    isPublished?: boolean;
    sortOrder?: number;
  }>(req);

  if (!body?.title?.trim() || !body?.area?.trim() || !body?.imageUrl?.trim() || !body?.description?.trim()) {
    return jsonError("Vui lòng nhập tiêu đề, khu vực, ảnh và mô tả trải nghiệm.", 400);
  }

  const item = await createExperience({
    slug: body.slug,
    title: body.title,
    timing: body.timing || "Linh hoạt trong ngày",
    tagLabel: body.tagLabel || "Trải nghiệm nổi bật",
    area: body.area,
    imageUrl: body.imageUrl,
    description: body.description,
    isPublished: body.isPublished ?? true,
    sortOrder: body.sortOrder ?? 0,
  });

  revalidatePublicSite();
  return jsonOk({ item }, 201);
}
