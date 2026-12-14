"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import RegistrationModal from "@/components/RegistrationModal";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/tai-khoan";

  const { loginWithCredentials, loginWithGoogle } = useComboCms();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithCredentials(email, password);
    if (!res.ok) {
      setError(res.error || "Đăng nhập không thành công.");
      return;
    }
    router.push(res.user?.role === "ADMIN" && nextUrl === "/tai-khoan" ? "/admin" : nextUrl);
  };

  const handleGoogle = () => {
    loginWithGoogle("CUSTOMER");
    router.push(nextUrl);
  };

  return (
    <main className="auth-split">
      <div style={{ borderRadius: "26px", overflow: "hidden", aspectRatio: "4/3", position: "relative", boxShadow: "0 24px 60px rgba(80,45,35,0.18)" }}>
        <img src={HERO_FALLBACK_PHOTO} alt="Krung Travel" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, transparent 30%, rgba(20,14,16,0.82) 100%)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "28px",
            color: "#fff",
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--peach)" }}>
            Thành viên Krung Travel
          </span>
          <h2 style={{ fontFamily: "var(--font-serif), serif", fontSize: "34px", fontWeight: 600, marginTop: "4px" }}>
            Lưu Combo Yêu Thích &amp; Theo Dõi Đơn Dễ Dàng
          </h2>
        </div>
      </div>

      <div className="admin-card" style={{ padding: "34px" }}>
        <h1 className="section-title" style={{ fontSize: "32px" }}>Đăng Nhập</h1>
        <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "6px", marginBottom: "20px" }}>
          Đăng nhập bằng tài khoản Krung Travel hoặc tiếp tục nhanh với Google.
        </p>

        <button
          type="button"
          className="see-all-btn clickable"
          onClick={handleGoogle}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            padding: "11px 18px",
            background: "#fff",
            marginBottom: "18px",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
          </svg>
          <span style={{ fontWeight: 600 }}>Đăng nhập với Google</span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "18px", color: "var(--light-muted)", fontSize: "12px" }}>
          <span style={{ flex: 1, height: "1px", background: "rgba(29,26,28,0.1)" }} />
          <span>hoặc dùng Email</span>
          <span style={{ flex: 1, height: "1px", background: "rgba(29,26,28,0.1)" }} />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              required
              className="form-input clickable"
              placeholder="khach@krungtravel.vn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="login-pw">Mật khẩu</label>
            <input
              id="login-pw"
              type="password"
              required
              className="form-input clickable"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p style={{ color: "#c93b47", fontSize: "13px", marginBottom: "12px" }}>{error}</p>}

          <button type="submit" className="btn-primary clickable">Đăng Nhập</button>
        </form>

        <div style={{ marginTop: "16px", padding: "12px 14px", borderRadius: "12px", background: "#fdf6f0", fontSize: "12.5px", color: "var(--muted)" }}>
          <strong>Tài khoản demo:</strong><br />
          Khách hàng: <code>khach@krungtravel.vn</code> / <code>123456</code><br />
          Admin CMS: <code>admin@krungtravel.vn</code> / <code>admin123</code>
        </div>

        <p style={{ marginTop: "16px", fontSize: "13.5px", color: "var(--muted)", textAlign: "center" }}>
          Chưa có tài khoản?{" "}
          <Link href="/dang-ky" className="clickable" style={{ color: "var(--orange)", fontWeight: 700 }}>
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <Suspense fallback={<div className="page-peach-header">Đang tải...</div>}>
        <LoginContent />
      </Suspense>
      <SiteFooter />
      <RegistrationModal />
    </>
  );
}
