import { NextResponse } from "next/server";
import { authenticateAdmin, setSessionCookie } from "@/lib/auth";
import { jsonError, parseJsonBody } from "@/lib/api-helpers";

export async function POST(req: Request) {
  const body = await parseJsonBody<{ username?: string; password?: string }>(req);
  if (!body?.username || !body?.password) {
    return jsonError("Vui lòng nhập tên đăng nhập và mật khẩu.", 400);
  }

  const admin = authenticateAdmin(body.username, body.password);
  if (!admin) {
    return jsonError("Tên đăng nhập hoặc mật khẩu không chính xác.", 401);
  }

  const response = NextResponse.json({ user: admin });
  setSessionCookie(response, admin);
  return response;
}
