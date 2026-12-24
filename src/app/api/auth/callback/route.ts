import { NextResponse } from "next/server";
import { appOrigin, initializeProfile } from "@/lib/auth-routes";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  const origin = appOrigin(request);
  const headers = new Headers({ "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" });
  if (code) {
    const client = await createClient(headers);
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      await initializeProfile(client, data.user);
      return NextResponse.redirect(origin + "/tai-khoan", { headers });
    }
  }
  return NextResponse.redirect(origin + "/dang-nhap?confirmation=failed", { headers });
}
