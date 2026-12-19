import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { readProfile } from "@/lib/auth";

export const credentials = z.object({
  email: z.email().max(254).toLowerCase(),
  password: z.string().min(1).max(128),
});
export const profile = z.object({
  name: z.string().trim().min(1).max(120),
  phone: z.string().trim().regex(/^\+?[0-9 .()-]{8,25}$/).refine((s) => s.replace(/\D/g, "").length >= 8),
});
export const newPassword = z.string().min(8).max(128);
export type Client = Awaited<ReturnType<typeof createClient>>;

export function appOrigin(request: Request) {
  if (process.env.APP_URL) return new URL(process.env.APP_URL).origin;
  const url = new URL(request.url);
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) throw new Error("Missing APP_URL");
  return url.origin;
}

export function action<T>(
  schema: z.ZodType<T>,
  handler: (client: Client, body: T, request: Request) => Promise<{
    error?: string; status?: number; user?: Awaited<ReturnType<typeof readProfile>>;
    message?: string; redirect?: string;
  }>,
) {
  return async (request: Request) => {
    const headers = new Headers({ "Cache-Control": "private, no-store" });
    const invalid = (error: string, status: number) => Response.json({ error }, { status, headers });
    if (!request.headers.get("content-type")?.startsWith("application/json")) {
      return invalid("Dữ liệu phải ở dạng JSON.", 415);
    }
    const input = schema.safeParse(await request.json().catch(() => null));
    if (!input.success) return invalid("Vui lòng kiểm tra lại các trường đã nhập.", 400);
    try {
      const result = await handler(await createClient(headers), input.data, request);
      const { status, ...body } = result;
      return Response.json({ ...body, ok: !body.error }, { headers, status: status ?? (body.error ? 400 : 200) });
    } catch {
      return invalid("Chưa thể kết nối dịch vụ tài khoản. Vui lòng thử lại.", 503);
    }
  };
}

// Only initialize empty display fields. Never copy a role or user ID from metadata.
export async function initializeProfile(client: Client, user: import("@supabase/supabase-js").User) {
  const initial = profile.safeParse(user.user_metadata);
  if (initial.success) {
    await client.from("profiles").update(initial.data).eq("id", user.id).eq("name", "").eq("phone", "");
  }
  return readProfile(client, user);
}
