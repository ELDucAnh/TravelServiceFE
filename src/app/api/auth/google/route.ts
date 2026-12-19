import { z } from "zod";
import { action, appOrigin } from "@/lib/auth-routes";

export const POST = action(z.object({}), async (client, _input, request) => {
  if (process.env.NEXT_PUBLIC_GOOGLE_AUTH !== "true") return { error: "Google chưa được bật.", status: 404 };
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google", options: { redirectTo: appOrigin(request) + "/api/auth/callback", skipBrowserRedirect: true },
  });
  return error ? { error: "Không thể kết nối Google." } : { redirect: data.url };
});
