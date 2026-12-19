import { action, appOrigin, credentials, initializeProfile, newPassword, profile } from "@/lib/auth-routes";

const registration = credentials.extend({ ...profile.shape, password: newPassword }).strict();

export const POST = action(registration, async (client, { email, password, name, phone }, request) => {
  const { data, error } = await client.auth.signUp({
    email, password,
    options: { data: { name, phone }, emailRedirectTo: appOrigin(request) + "/api/auth/callback" },
  });
  if (error) {
    if (error.status === 429) return { error: "Đã đạt giới hạn gửi email. Vui lòng thử lại sau.", status: 429 };
    return { error: "Chưa thể đăng ký. Kiểm tra email, mật khẩu hoặc thử lại sau." };
  }
  if (!data.session) {
    return { message: "Kiểm tra hộp thư và mở liên kết xác nhận trên trình duyệt này. Nếu đã có tài khoản, hãy đăng nhập." };
  }
  return { user: await initializeProfile(client, data.session.user) };
});
