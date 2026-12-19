import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { hasSession, sessionConfig } from "@/lib/supabase/session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/api/") && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const origin = request.headers.get("origin");
    if (request.headers.get("sec-fetch-site") === "cross-site" ||
        (origin && origin !== new URL(process.env.APP_URL || request.nextUrl.origin).origin)) {
      return NextResponse.json({ error: "Nguồn yêu cầu không hợp lệ." }, { status: 403 });
    }
  }

  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  const account = (pathname === "/tai-khoan" || pathname.startsWith("/tai-khoan/")) &&
    !/^\/tai-khoan\/dang-ky(?:\/[^/]+)?$/.test(pathname) &&
    !["/tai-khoan/da-luu", "/tai-khoan/chuyen-bay"].includes(pathname);
  const login = new URL("/dang-nhap", request.url);
  login.searchParams.set("next", pathname);
  if (!hasSession(request.cookies.getAll())) {
    if (admin || account) return NextResponse.redirect(login);
    const response = NextResponse.next();
    if (!pathname.startsWith("/api/") && !request.cookies.has("krung-visitor")) {
      response.cookies.set("krung-visitor",crypto.randomUUID(),{
        path:"/", httpOnly:true, sameSite:"lax", secure:request.nextUrl.protocol==="https:", maxAge:31536000,
      });
      response.headers.set("Cache-Control", "private, no-store");
    }
    return response;
  }
  // Auth endpoints persist refreshed cookies in their own response.
  if (pathname.startsWith("/api/auth/") && pathname !== "/api/auth/me") return NextResponse.next();

  let response = NextResponse.next({ request });
  const { url, key, cookieOptions } = sessionConfig();
  const client = createServerClient<Database>(url, key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(changes, headers) {
        for (const { name, value } of changes) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of changes) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  const { data: { user } } = await client.auth.getUser();
  let redirect: URL | undefined;
  if (!user && (admin || account)) redirect = login;
  if (user && admin) {
    const { data } = await client.from("profiles").select("role").eq("id", user.id).single();
    if (data?.role !== "ADMIN" && data?.role !== "STAFF") {
      redirect = new URL("/tai-khoan?access=denied", request.url);
    }
  }
  if (redirect) {
    const result = NextResponse.redirect(redirect);
    for (const cookie of response.cookies.getAll()) result.cookies.set(cookie);
    response = result;
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!_next/static|_next/image|favicon.ico|avatar.svg|api/health).*)"],
};
