import { cache } from "react";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import type { CmsUser } from "@/types/combo";
import { createClient } from "@/lib/supabase/server";
import { hasSession } from "@/lib/supabase/session";

type Client = Awaited<ReturnType<typeof createClient>>;

export async function readProfile(client: Client, user: User): Promise<CmsUser | null> {
  const { data } = await client.from("profiles")
    .select("id,role,name,phone,avatar_url,created_at").eq("id", user.id).single();
  if (!data || data.id !== user.id) return null;
  return {
    id: data.id, role: data.role, name: data.name || user.email?.split("@")[0] || "Thành viên",
    email: user.email ?? "", phone: data.phone, avatar: data.avatar_url || "/avatar.svg",
    provider: user.app_metadata?.provider === "google" ? "google" : "credentials",
    createdAt: data.created_at,
  };
}

// Server Components share the result only within a single render.
// getUser validates the token with Auth. Authorization always reads the current database role.
export const getCurrentUser = cache(async (): Promise<CmsUser | null> => {
  if (!hasSession((await cookies()).getAll())) return null;
  const client = await createClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  return readProfile(client, data.user);
});

export async function getAdminSession() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" || user?.role === "STAFF" ? user : null;
}

export async function requireAdmin(adminOnly = false) {
  const user = await getCurrentUser();
  if (!user) {
    return { admin: null, errorResponse: NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 }) };
  }
  if (user.role !== "ADMIN" && (adminOnly || user.role !== "STAFF")) {
    return { admin: null, errorResponse: NextResponse.json({ error: "Bạn không có quyền thực hiện thao tác này." }, { status: 403 }) };
  }
  return { admin: user, errorResponse: null };
}
