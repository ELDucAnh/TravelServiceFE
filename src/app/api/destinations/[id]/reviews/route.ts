import sharp from "sharp";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { getDestinationByIdOrSlug } from "@/lib/queries";

type Context = { params: Promise<{ id: string }> };
const headers = { "Cache-Control": "private, no-store" };
export async function GET(req: Request, { params }: Context) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || !getDestinationByIdOrSlug(id, false))
    return jsonError("Không tìm thấy điểm đến.", 404);
  const db = getDb();
  const photo = new URL(req.url).searchParams.get("photo");
  if (photo) {
    const row = db
      .prepare("SELECT photo FROM visitor_reviews WHERE id=? AND destination_id=?")
      .get(photo, id);
    if (!(row?.photo instanceof Uint8Array)) return jsonError("Không có ảnh.", 404);
    return new Response(new Uint8Array(row.photo), {
      headers: { ...headers, "Content-Type": "image/webp", "X-Content-Type-Options": "nosniff" },
    });
  }
  const visitor = (await cookies()).get("krung-visitor")?.value ?? "";
  const items = db
    .prepare(
      `SELECT r.id,comment,updated,score,photo IS NOT NULL AS hasPhoto,r.visitor=? AS mine
 FROM visitor_reviews r JOIN visitor_actions a USING(destination_id,visitor)
 WHERE r.destination_id=? ORDER BY mine DESC, updated DESC LIMIT 30`,
    )
    .all(visitor, id);
  const vote = db.prepare("SELECT score FROM visitor_actions WHERE destination_id=? AND visitor=?").get(id,visitor);
  return Response.json({ items, score: vote?.score ?? null }, { headers });
}

export async function POST(req: Request, { params }: Context) {
  const id = Number((await params).id);
  const visitor = (await cookies()).get("krung-visitor")?.value;
  if (!Number.isSafeInteger(id) || !getDestinationByIdOrSlug(id, false))
    return jsonError("Không tìm thấy điểm đến.", 404);
  const db = getDb();
  if (
    !visitor ||
    !db
      .prepare(
        "SELECT 1 FROM visitor_actions WHERE destination_id=? AND visitor=? AND score IS NOT NULL",
      )
      .get(id, visitor)
  )
    return jsonError("Hãy chấm sao trước khi viết đánh giá.", 403);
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
  db.prepare(
    `INSERT INTO visitor_reviews(destination_id,visitor,comment,photo,updated) VALUES(?,?,?,?,?)
 ON CONFLICT(destination_id,visitor) DO UPDATE SET comment=excluded.comment,
 photo=CASE WHEN ? THEN NULL ELSE coalesce(excluded.photo,visitor_reviews.photo) END,updated=excluded.updated`,
  ).run(
    id,
    visitor,
    comment.trim(),
    photo,
    new Date().toISOString(),
    !photo && form?.has("remove") ? 1 : 0,
  );
  return jsonOk({ ok: true });
}
