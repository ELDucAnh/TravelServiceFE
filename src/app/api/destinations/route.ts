import { validPoint } from "@/lib/places";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import { createDestination, DestinationInput, listDestinations } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const district = searchParams.get("district") || undefined;
  const category = searchParams.get("category") || undefined;
  const search = searchParams.get("search") || undefined;
  const includeAll = searchParams.get("all") === "1";

  let includeUnpublished = false;
  if (includeAll) {
    const admin = await getAdminSession();
    includeUnpublished = Boolean(admin);
  }

  const items = await listDestinations({
    includeUnpublished,
    district,
    category,
    search,
  });

  return jsonOk({ items });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const body = await parseJsonBody<Partial<DestinationInput>>(req);
  if (!validPoint(body?.point)) return jsonError("Mốc bản đồ không hợp lệ.");
  if (!body?.name?.trim() || !body?.area?.trim() || !body?.photo700?.trim() || !body?.about?.trim()) {
    return jsonError("Vui lòng điền đầy đủ tên điểm đến, khu vực, ảnh đại diện và mô tả.", 400);
  }

  const created = await createDestination({
    slug: body.slug,
    name: body.name,
    area: body.area,
    districtKey: body.districtKey || "riverside",
    categoryKey: body.categoryKey || "heritage",
    categoryLabel: body.categoryLabel || "Di sản & Văn hóa",
    bestTime: body.bestTime || "Cả ngày",
    durationSuggest: body.durationSuggest || "Nửa ngày",
    point: body.point,
    photo700: body.photo700,
    photo1400: body.photo1400,
    gallery: body.gallery,
    tagline: body.tagline || body.about.slice(0, 110),
    about: body.about,
    highlights: body.highlights || [],
    tips: body.tips || [],
    featured: body.featured ?? true,
    isPublished: body.isPublished ?? true,
  });

  revalidatePublicSite([`/diem-den/${created.slug}`]);
  return jsonOk({ item: created }, 201);
}
