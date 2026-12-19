import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { jsonError } from "@/lib/api-helpers";

export async function GET() {
  const { admin, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;
  const client = await createClient();
  const { data, error } = await client.from("profiles")
    .select("id,role,name,phone,avatar_url,created_at").order("created_at", { ascending: false });
  if (error) return jsonError("Không đọc được danh sách hồ sơ.", 503);
  // Other accounts' email and provider belong to Auth, outside public.profiles.
  const users = data.map((row) => row.id === admin.id ? admin : ({
    id: row.id, name: row.name || "Thành viên", role: row.role, phone: row.phone,
    avatar: row.avatar_url, createdAt: row.created_at, email: "", provider: null,
  }));
  return Response.json({ users }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PATCH(request: Request) {
  const { admin, errorResponse } = await requireAdmin(true);
  if (errorResponse) return errorResponse;
  const input = z.object({ id: z.uuid(), role: z.enum(["CUSTOMER", "STAFF", "ADMIN"]) })
    .strict().safeParse(await request.json().catch(() => null));
  if (!input.success) return jsonError("Hồ sơ hoặc vai trò không hợp lệ.");
  if (admin.id === input.data.id) return jsonError("Không thể tự đổi quyền.", 403);
  const client = await createClient();
  const { error } = await client.rpc("set_profile_role", { target: input.data.id, requested: input.data.role });
  if (error) return jsonError("Không thể cập nhật vai trò. Kiểm tra quyền và migration phân quyền.", error.code === "42501" ? 403 : 503);
  return Response.json({ ok: true });
}
