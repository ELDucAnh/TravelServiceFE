import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { jsonError, jsonOk, parseJsonBody, revalidatePublicSite } from "@/lib/api-helpers";
import { engageDestination } from "@/lib/queries";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return jsonError("ID điểm đến không hợp lệ.", 400);
  }

  const body = await parseJsonBody<{ action?: string; score?: number }>(req);
  if (body?.action !== "like" && body?.action !== "unlike" && body?.action !== "rate") {
    return jsonError("Hành động không hợp lệ.", 400);
  }

  const score = body.score;
  if (body.action === "rate" && (typeof score !== "number" || !Number.isInteger(score) || score < 1 || score > 5)) {
    return jsonError("Hãy chọn từ 1 đến 5 sao.");
  }
  const jar = await cookies();
  let visitor = jar.get("krung-visitor")?.value;
  if (!visitor || !/^[a-f0-9-]{36}$/.test(visitor)) {
    visitor = randomUUID();
    jar.set("krung-visitor", visitor, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 31536000, secure: new URL(req.url).protocol === "https:" });
  }
  const updated = engageDestination(numId, visitor, body.action, score);
  if (!updated) {
    return jsonError("Không tìm thấy điểm đến.", 404);
  }

  revalidatePublicSite([`/diem-den/${updated.slug}`]);
  return jsonOk({ item: updated });
}
