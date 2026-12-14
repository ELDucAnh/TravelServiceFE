import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verifyPassword, hashPassword } from "@/lib/password";
import { AdminSessionUser } from "@/types/krung";

export const SESSION_COOKIE_NAME = "krung_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface SessionPayload extends AdminSessionUser {
  exp: number;
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get("__session_secret") as { value: string } | undefined;
  return row?.value || "krung-travel-fallback-secret";
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(user: AdminSessionUser): string {
  const payload: SessionPayload = {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  const expectedSig = signPayload(payloadB64);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      id: parsed.id,
      username: parsed.username,
      displayName: parsed.displayName,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdmin(): Promise<
  { admin: AdminSessionUser; errorResponse: null } | { admin: null; errorResponse: NextResponse }
> {
  const admin = await getAdminSession();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Phiên đăng nhập quản trị đã hết hạn hoặc chưa đăng nhập." },
        { status: 401 }
      ),
    };
  }
  return { admin, errorResponse: null };
}

export function setSessionCookie(response: NextResponse, user: AdminSessionUser): void {
  const token = createSessionToken(user);
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.COOKIE_SECURE === "true",
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function authenticateAdmin(username: string, password: string): AdminSessionUser | null {
  const db = getDb();
  const row = db
    .prepare("SELECT id, username, display_name, password_hash FROM admins WHERE username = ?")
    .get(username.trim()) as
    | { id: number; username: string; display_name: string; password_hash: string }
    | undefined;

  if (!row) return null;
  if (!verifyPassword(password, row.password_hash)) return null;

  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
  };
}

export function changeAdminPassword(
  adminId: number,
  currentPassword: string,
  newPassword: string
): { ok: boolean; message: string } {
  const db = getDb();
  const row = db
    .prepare("SELECT id, password_hash FROM admins WHERE id = ?")
    .get(adminId) as { id: number; password_hash: string } | undefined;

  if (!row) {
    return { ok: false, message: "Không tìm thấy tài khoản quản trị." };
  }
  if (!verifyPassword(currentPassword, row.password_hash)) {
    return { ok: false, message: "Mật khẩu hiện tại không đúng." };
  }
  if (newPassword.trim().length < 6) {
    return { ok: false, message: "Mật khẩu mới phải có ít nhất 6 ký tự." };
  }

  db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(
    hashPassword(newPassword.trim()),
    adminId
  );
  return { ok: true, message: "Đã cập nhật mật khẩu quản trị thành công." };
}
