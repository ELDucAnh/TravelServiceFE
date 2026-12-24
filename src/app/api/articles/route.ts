import { getAdminSession, requireAdmin } from "@/lib/auth";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import { ArticleInput, createArticle, listArticles } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") || undefined;
  const includeAll = searchParams.get("all") === "1";

  let includeUnpublished = false;
  if (includeAll) {
    const admin = await getAdminSession();
    includeUnpublished = Boolean(admin);
  }

  const items = await listArticles({ includeUnpublished, category });
  return jsonOk({ items });
}

export async function POST(req: Request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const body = await parseJsonBody<Partial<ArticleInput>>(req);
  if (
    !body?.title?.trim() ||
    !body?.subtitle?.trim() ||
    !body?.content?.trim() ||
    !body?.coverUrl?.trim()
  ) {
    return jsonError("Vui lòng điền tiêu đề, tóm tắt, nội dung và ảnh bìa bài viết.", 400);
  }

  const created = await createArticle({
    slug: body.slug,
    badge: body.badge || "Cẩm Nang Bangkok",
    readTime: body.readTime || "5 phút đọc",
    category: body.category || "Cẩm nang",
    title: body.title,
    subtitle: body.subtitle,
    content: body.content,
    coverUrl: body.coverUrl,
    author: body.author || "Biên Tập Viên Krung",
    authorAvatar: body.authorAvatar,
    seasonTag: body.seasonTag || "Quanh năm",
    relatedDestinationId: body.relatedDestinationId ?? null,
    highlights: body.highlights || [],
    itinerary: body.itinerary || [],
    isPublished: body.isPublished ?? true,
  });

  revalidatePublicSite([`/bai-viet/${created.slug}`]);
  return jsonOk({ item: created }, 201);
}
