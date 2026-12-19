import { action, appOrigin, credentials } from "@/lib/auth-routes";

export const POST = action(credentials.pick({ email: true }), async (client, { email }, req) => {
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: appOrigin(req) + "/dat-lai-mat-khau",
  });
  if (error && (!error.status || error.status >= 500 || error.status === 429)) {
    return { error: "Chưa thể gửi email. Vui lòng thử lại sau.", status: error.status === 429 ? 429 : 503 };
  }
  return { message: "Nếu email đã đăng ký, hãy mở liên kết đặt lại mật khẩu trên trình duyệt này." };
});
