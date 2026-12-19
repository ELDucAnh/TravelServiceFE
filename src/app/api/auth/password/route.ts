import { z } from "zod";
import { action, newPassword } from "@/lib/auth-routes";

const input = z.union([
  z.object({ code: z.string().min(1).max(1024), newPassword }).strict(),
  z.object({ currentPassword: z.string().min(1).max(128), newPassword }).strict(),
]);

export const POST = action(input, async (client, body) => {
  if ("code" in body) {
    const { error } = await client.auth.exchangeCodeForSession(body.code);
    if (error) return { error: "Liên kết không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu liên kết mới." };
  } else {
    const { data: { user } } = await client.auth.getUser();
    if (!user?.email) return { error: "Vui lòng đăng nhập lại.", status: 401 };
    const { error } = await client.auth.signInWithPassword({ email: user.email, password: body.currentPassword });
    if (error) return { error: "Không xác nhận được mật khẩu hiện tại.", status: 403 };
  }
  const { error } = await client.auth.updateUser({
    password: body.newPassword,
    ...("currentPassword" in body && { current_password: body.currentPassword }),
  });
  if (error) return { error: "Không thể đổi mật khẩu. Hãy chọn mật khẩu mới khác mật khẩu cũ." };
  return { message: "Đã cập nhật mật khẩu." };
});
