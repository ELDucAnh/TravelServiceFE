import { z } from "zod";
import { jsonError, jsonOk, parseJsonBody } from "@/lib/api-helpers";
import { email } from "@/lib/cms/requests";
import { createClient } from "@/lib/supabase/server";

const signup = z.strictObject({ email: z.string().trim().pipe(email) });

export async function POST(req: Request) {
  const result = signup.safeParse(await parseJsonBody(req));
  if (!result.success) return jsonError("Email không hợp lệ.");
  const client = await createClient();
  const { error } = await client.rpc("subscribe", { address: result.data.email });
  if (error) return jsonError("Chưa lưu được đăng ký. Vui lòng thử lại.", 503);
  return jsonOk({ ok: true });
}
