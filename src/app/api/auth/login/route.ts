import { action, credentials, initializeProfile } from "@/lib/auth-routes";

export const POST = action(credentials.strict(), async (client, input) => {
  const { data, error } = await client.auth.signInWithPassword(input);
  if (error || !data.user) {
    if (error?.code === "email_not_confirmed") return { error: "Hãy xác nhận email trước khi đăng nhập.", status: 403 };
    if (error?.status === 429) return { error: "Bạn đã thử quá nhiều lần. Hãy đợi một lát.", status: 429 };
    if (!error?.status || error.status >= 500) return { error: "Không thể kết nối dịch vụ đăng nhập.", status: 503 };
    return { error: "Email hoặc mật khẩu chưa đúng.", status: 401 };
  }
  const user = await initializeProfile(client, data.user);
  if (!user) {
    await client.auth.signOut({ scope: "local" });
    return { error: "Không đọc được hồ sơ tài khoản.", status: 503 };
  }
  return { user };
});
