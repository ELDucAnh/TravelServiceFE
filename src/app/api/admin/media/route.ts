import sharp from "sharp";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { imageUrl, maxImageBytes, type MediaItem } from "@/lib/media";
import { jsonError } from "@/lib/api-helpers";

type Client = Awaited<ReturnType<typeof createClient>>;
const bucketName = "krung-media";
const snapshot = z.object({
  files: z.array(
    z.object({
      path: z.string(),
      createdAt: z.string(),
      name: z.string().nullish(),
      bytes: z.number().nullish(),
      width: z.number().nullish(),
      height: z.number().nullish(),
    }),
  ),
  references: z.array(
    z.object({ url: z.string(), sources: z.array(z.string()) }),
  ),
});

async function library(client: Client) {
  const { data, error } = await client.rpc("media_library");
  const result = snapshot.safeParse(data);
  if (error || !result.success) return null;
  const bucket = client.storage.from(bucketName);
  const items = new Map<string, MediaItem>();
  for (const file of result.data.files) {
    const url = bucket.getPublicUrl(file.path).data.publicUrl;
    items.set(url, {
      ...file,
      url,
      name: file.name || file.path.split("/").pop() || "Ảnh",
      bytes: file.bytes ?? null,
      width: file.width ?? null,
      height: file.height ?? null,
      sources: [],
    });
  }
  for (const { url, sources } of result.data.references) {
    const file = items.get(url.split(/[?#]/)[0]);
    if (file) file.sources = [...new Set([...file.sources, ...sources])];
    else if (imageUrl(url))
      items.set(url, {
        url,
        sources,
        name: sources[0] || "Ảnh liên kết",
        path: null,
        bytes: null,
        width: null,
        height: null,
        createdAt: null,
      });
  }
  return [...items.values()];
}

export async function GET() {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  const items = await library(await createClient());
  if (!items)
    return jsonError("Không đọc được thư viện ảnh. Hãy thử lại.", 503);
  return Response.json(
    { items, canDelete: admin.role === "ADMIN" },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  const invalid = () =>
    jsonError(
      "Chọn ảnh JPEG, PNG, WebP hoặc AVIF hợp lệ, tối đa 5 MB và 40 megapixel.",
    );
  if (Number(request.headers.get("content-length")) > maxImageBytes + 16384)
    return invalid();
  const file = (await request.formData().catch(() => null))?.get("image");
  if (!(file instanceof File) || !file.size || file.size > maxImageBytes)
    return invalid();
  let output;
  try {
    const photo = sharp(await file.arrayBuffer(), {
      limitInputPixels: 40000000,
    });
    const { format, compression } = await photo.metadata();
    if (
      !(format === "heif" && compression === "av1") &&
      !["jpeg", "png", "webp"].includes(format ?? "")
    )
      return invalid();
    output = await photo
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    if (output.data.length > maxImageBytes) return invalid();
  } catch {
    return invalid();
  }
  const bucket = (await createClient()).storage.from(bucketName);
  const path = admin.id + "/" + crypto.randomUUID() + ".webp";
  const filename =
    file.name.split(/[\\/]/).pop()?.trim().slice(0, 150) || "Ảnh";
  const { width, height } = output.info;
  const { error } = await bucket.upload(path, output.data, {
    contentType: "image/webp",
    upsert: false,
    cacheControl: "31536000",
    metadata: { filename, width, height },
  });
  if (error) return jsonError("Không thể tải ảnh lên Storage.", 503);
  return Response.json(
    { url: bucket.getPublicUrl(path).data.publicUrl },
    { status: 201 },
  );
}

export async function DELETE(request: Request) {
  const { errorResponse } = await requireAdmin(true);
  if (errorResponse) return errorResponse;
  const input = z
    .strictObject({
      path: z.string().regex(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/),
    })
    .safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonError("Đường dẫn tệp không hợp lệ.");
  const client = await createClient();
  const items = await library(client);
  if (!items) return jsonError("Không thể kiểm tra nơi sử dụng ảnh.", 503);
  const item = items.find((f) => f.path === input.data.path);
  if (!item) return jsonError("Không tìm thấy ảnh.", 404);
  if (item.sources.length)
    return jsonError("Ảnh đang được dùng tại " + item.sources.join(", "), 409);
  // Storage checks the references again via the DELETE policy.
  const { data, error } = await client.storage
    .from(bucketName)
    .remove([input.data.path]);
  if (error) return jsonError("Không thể xóa ảnh khỏi Storage.", 503);
  if (!data.some((o) => o.name === input.data.path))
    return jsonError(
      "Ảnh đang được sử dụng hoặc đã thay đổi. Hãy làm mới thư viện.",
      409,
    );
  return Response.json({ ok: true });
}
