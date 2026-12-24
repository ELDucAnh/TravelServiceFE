import { directory } from "@/lib/cms/directory";
import { refreshCatalog } from "@/lib/supabase/catalog";
import { imageUrl } from "@/lib/media";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { articleFields, brandFields, faqList } from "@/lib/cms/content";

const line = z.string().trim().min(1).max(300);
const slug = z.string().max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const photo = z.string().trim().refine(imageUrl);
const flags = { published: z.boolean(), featured: z.boolean() };
const destination = z.strictObject({
  name: line, slug, country: line, tagline: z.string().trim().max(500),
  description: z.string().trim().max(12000), heroImage: photo, bestSeason: z.string().max(300), ...flags,
}).transform(({ heroImage, bestSeason, ...rest }) => ({ ...rest, hero_image: heroImage, best_season: bestSeason }));
const article = z.strictObject({
  title: line, slug, excerpt: z.string().trim().min(1).max(2000), category: articleFields,
  author: line, content: z.array(z.string().trim().min(1).max(15000)).min(1).max(200),
  tags: z.array(line).max(40), coverImage: photo, readMinutes: z.int().min(1).max(600), ...flags,
}).transform(({ coverImage, readMinutes, ...rest }) => ({ ...rest, cover_image: coverImage, read_minutes: readMinutes }));
const banner = z.strictObject({
  titleLines: z.array(line).min(1).max(4), titleVariant: z.enum(["1", "2", "3"]),
  sortOrder: z.int().min(0).max(9999), photoUrl: photo,
  photoPosition: z.string().regex(/^center (100|\d{1,2})%$/),
  captionTitle: line, captionDesc: z.string().trim().max(600),
  thumbLabel: z.string().trim().max(150), thumbUrl: z.union([photo, z.literal("")]),
  published: z.boolean(),
}).transform((v) => ({
  section: "home", title_lines: v.titleLines, title_variant: v.titleVariant, sort_order: v.sortOrder,
  photo_url: v.photoUrl, photo_position: v.photoPosition, caption_title: v.captionTitle,
  caption_desc: v.captionDesc, thumb_label: v.thumbLabel, thumb_url: v.thumbUrl, published: v.published,
}));

const version = z.iso.datetime({ offset: true });
const identity = { id: line, version };
const collection = z.enum(["articles", "destinations", "banners"]);
const edit = { id: line.optional(), version: version.optional() };
const input = z.union([
  z.strictObject({ kind: z.literal("baggage"), version, value: directory.baggage }),
  z.strictObject({ kind: z.literal("visa"), version, value: directory.visa }),
  z.strictObject({ kind: z.literal("policies"), version, value: directory.policies }),
  z.strictObject({ kind: z.literal("testimonials"), version, value: directory.testimonials }),
  z.strictObject({ kind: z.literal("airports"), version, value: directory.airports }),
  z.strictObject({ kind: collection, ...identity, remove: z.literal(true) }),
  z.strictObject({ kind: collection, ...identity, published: z.boolean() }),
  z.strictObject({ kind: z.literal("articles"), ...edit, value: article }),
  z.strictObject({ kind: z.literal("destinations"), ...edit, value: destination }),
  z.strictObject({ kind: z.literal("banners"), ...edit, value: banner }),
  z.strictObject({ kind: z.literal("brand"), version, value: brandFields.strict() }),
  z.strictObject({ kind: z.literal("faqs"), version, value: faqList }),
]);

function fail(error: string, status = 400) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail("Cần dữ liệu JSON.", 415);
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("Kiểm tra nội dung, đường dẫn, URL ảnh HTTPS và các trường bắt buộc.");
  const op = parsed.data;
  if (!collection.safeParse(op.kind).success && admin.role !== "ADMIN") {
    return fail("Chỉ quản trị viên được sửa cấu hình.", 403);
  }
  const client = await createClient();

  // Compare updated_at in the same statement to avoid overwriting another editor's work.
  async function write() {
    if (op.kind !== "articles" && op.kind !== "destinations" && op.kind !== "banners") {
      if (!("value" in op)) return null;
      let value = op.value;
      if (op.kind === "brand") {
        const { data } = await client.from("site_settings").select("value").eq("key", op.kind).single();
        if (!data?.value || typeof data.value !== "object" || Array.isArray(data.value)) return null;
        value = { ...data.value, ...op.value };
      }
      return client.from("site_settings").update({ value }).eq("key", op.kind)
        .eq("updated_at", op.version).select("key,updated_at").maybeSingle();
    }
    if (!op.id && "value" in op) {
      if (op.kind === "articles") return client.from("articles").insert(op.value).select("id,updated_at").single();
      if (op.kind === "destinations") return client.from("destinations").insert(op.value).select("id,updated_at").single();
      return client.from("banners").insert(op.value).select("id,updated_at").single();
    }
    if (!op.id || !op.version) return null;
    const table = client.from(op.kind);
    const mutation = "remove" in op ? table.delete()
      : table.update("published" in op ? { published: op.published } : op.value);
    const query = mutation.eq("id", op.id).eq("updated_at", op.version);
    if (op.kind === "banners") query.filter("section", "eq", "home");
    return query.select("id,updated_at").maybeSingle();
  }

  if ("id" in op && !!op.id !== !!op.version) return fail("Thiếu phiên bản nội dung.");
  if (!("id" in op) && collection.safeParse(op.kind).success && op.version) return fail("Thiếu mã nội dung.");
  const result = await write();
  if (!result || result.error?.code === "42501") return fail("Bạn không có quyền thay đổi mục này.", 403);
  if (result.error?.code === "23505") return fail("Đường dẫn đã tồn tại. Vui lòng chọn đường dẫn khác.", 409);
  if (result.error?.code === "23503") return fail("Điểm đến đang được sử dụng. Hãy ẩn thay vì xóa.", 409);
  if (result.error) return fail("Chưa thể lưu nội dung. Vui lòng thử lại.", 503);
  if (!result.data) return fail("Nội dung đã thay đổi hoặc bị xóa. Tải lại trang trước khi sửa tiếp.", 409);
  refreshCatalog();
  const item = result.data;
  return Response.json({ ok: true, id: "id" in item ? item.id : item.key, version: item.updated_at });
}
