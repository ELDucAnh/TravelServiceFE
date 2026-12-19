import { refreshCatalog } from "@/lib/supabase/catalog";
import sharp from "sharp";
import { travel } from "@/lib/travel";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { getDestinationByIdOrSlug } from "@/lib/queries";

type Context = { params: Promise<{ id: string }> };
const headers = { "Cache-Control": "private, no-store" };
export async function GET(req: Request, { params }: Context) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || !(await getDestinationByIdOrSlug(id, false)))
    return jsonError("Không tìm thấy điểm đến.", 404);
  const photo = new URL(req.url).searchParams.get("photo");
  if (photo) {
    if (!/^[a-f0-9-]{36}$/.test(photo)) return jsonError("Không có ảnh.",404);
    const data = await travel<string | null>("photo",{place:id,id:photo});
    if (!data) return jsonError("Không có ảnh.",404);
    return new Response(new Uint8Array(Buffer.from(data,"base64")), {
      headers: { ...headers, "Content-Type":"image/webp", "X-Content-Type-Options":"nosniff" },
    });
  }
  return Response.json(await travel("reviews",{place:id}),{headers});
}

export async function POST(req: Request, { params }: Context) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || !(await getDestinationByIdOrSlug(id, false))) return jsonError("Không tìm thấy điểm đến.",404);
  const { score } = await travel<{ score: number | null }>("reviews",{place:id});
  if (!score) return jsonError("Hãy chấm sao trước khi viết đánh giá.", 403);
  const size = Number(req.headers.get("content-length"));
  if (!size || size > 5 * 1024 * 1024 + 8192) return jsonError("Dung lượng tối đa 5 MB.", 413);
  const form = await req.formData().catch(() => null);
  const comment = form?.get("comment");
  if (typeof comment !== "string" || !comment.trim() || comment.length > 1000)
    return jsonError("Nhập từ 1 đến 1.000 ký tự.");
  const file = form?.get("photo");
  let photo: Buffer | null = null;
  if (file instanceof File && file.size) {
    if (file.size > 5 * 1024 * 1024) return jsonError("Ảnh vượt quá 5 MB.", 413);
    try {
      const image = sharp(Buffer.from(await file.arrayBuffer()), {
        limitInputPixels: 32000000,
        failOn: "error",
      });
      if (!["jpeg", "png", "webp"].includes((await image.metadata()).format)) throw Error();
      photo = await image
        .rotate()
        .resize(1440, 1440, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
    } catch {
      return jsonError("Hãy chọn ảnh JPG, PNG hoặc WebP hợp lệ, tối đa 32 megapixel.");
    }
  }
  if (photo && photo.length > 4500000) return jsonError("Ảnh quá lớn.",413);
  await travel("review",{place:id,comment:comment.trim(),photo:photo?.toString("base64"),remove:form?.has("remove")},true);
  refreshCatalog();
  return jsonOk({ ok: true });
}
