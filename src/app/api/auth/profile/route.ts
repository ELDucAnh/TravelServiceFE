import { action, profile } from "@/lib/auth-routes";
import { readProfile } from "@/lib/auth";

export const POST = action(profile.strict(), async (client, input) => {
  const { data: { user } } = await client.auth.getUser();
  if (!user) return { error: "Phiên đăng nhập đã hết hạn.", status: 401 };
  const { error } = await client.from("profiles").update(input).eq("id", user.id).select("id").single();
  if (error) return { error: "Không thể cập nhật hồ sơ." };
  return { user: await readProfile(client, user), message: "Đã lưu hồ sơ." };
});
