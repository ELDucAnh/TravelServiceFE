import { getSupabaseConfig } from "./config";

// Server-only session. The browser never needs a Supabase access or refresh token.
export const sessionName = "krung-auth";

export function sessionConfig() {
  const url = process.env.SUPABASE_SERVER_URL;
  const key = process.env.SUPABASE_SERVER_PUBLISHABLE_KEY;
  return {
    ...(url && key ? { url, key } : getSupabaseConfig()),
    cookieOptions: {
      name: sessionName,
      path: "/",
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.APP_URL?.startsWith("https://") ?? process.env.NODE_ENV === "production",
    },
  };
}

export function hasSession(cookies: { name: string }[]) {
  return cookies.some(({ name }) => name === sessionName || name.startsWith(sessionName + "."));
}
