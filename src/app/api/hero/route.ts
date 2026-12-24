import { getAdminSession, requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import { createHeroSlide, listHeroSlides } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeAll = searchParams.get("all") === "1";
  let onlyActive = true;
  if (includeAll) {
    const admin = await getAdminSession();
    onlyActive = !admin;
  }
  return jsonOk({ items: await listHeroSlides(onlyActive) });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const body = await parseJsonBody<{
    slideOrder?: number;
    titleLines?: string[];
    titleVariant?: "1" | "2" | "3";
    photoUrl?: string;
    photoPosition?: string;
    captionTitle?: string;
    captionDesc?: string;
    thumbUrl?: string;
    thumbLabel?: string;
    isActive?: boolean;
  }>(req);

  if (!body?.photoUrl?.trim() || !body?.captionTitle?.trim() || !body?.titleLines?.length) {
    return jsonError("Vui lòng điền tiêu đề, ảnh nền và nội dung slide.", 400);
  }

  const item = await createHeroSlide({
    slideOrder: body.slideOrder ?? 0,
    titleLines: body.titleLines,
    titleVariant: body.titleVariant || "1",
    photoUrl: body.photoUrl.trim(),
    photoPosition: body.photoPosition || "center 55%",
    captionTitle: body.captionTitle.trim(),
    captionDesc: body.captionDesc?.trim() || "",
    thumbUrl: body.thumbUrl?.trim(),
    thumbLabel: body.thumbLabel?.trim(),
    isActive: body.isActive ?? true,
  });

  revalidatePublicSite();
  return jsonOk({ item }, 201);
}
