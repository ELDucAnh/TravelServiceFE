import { z } from "zod";
import { action } from "@/lib/auth-routes";

export const POST = action(z.object({}), async (client) => {
  const { error } = await client.auth.signOut({ scope: "local" });
  return error ? { error: "Không thể đăng xuất. Vui lòng thử lại.", status: 503 } : {};
});
