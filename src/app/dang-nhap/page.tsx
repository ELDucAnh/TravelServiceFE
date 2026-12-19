"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import BookingDialogs from "@/components/BookingDialogs";
import { accountAction, sessionChanged } from "@/lib/account";
import GoogleLogin from "@/components/GoogleLogin";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";

function LoginContent() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const nextUrl = next && /^\/(admin|tai-khoan)(\/|$)/.test(next) ? next : "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(searchParams.has("confirmation") ? "Liên kết đã hết hạn hoặc được mở trên trình duyệt khác. Hãy đăng nhập lại." : "");
  const [message, setMessage] = useState("");
  const [forgot, setForgot] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    const result = forgot
      ? await accountAction("forgot", { email })
      : await accountAction("login", { email, password });
    if (result.user) {
      const canManage = result.user.role === "ADMIN" || result.user.role === "STAFF";
      sessionChanged(nextUrl || (canManage ? "/admin" : "/tai-khoan"));
      return;
    }
    setPassword("");
    setError(result.error || "");
    setMessage(result.message || "");
    setBusy(false);
  };

  return (
    <main className="auth-split">
      <div style={{ borderRadius: "26px", overflow: "hidden", aspectRatio: "4/3", position: "relative", boxShadow: "0 24px 60px rgba(80,45,35,0.18)" }}>
        <TravelPhoto sizes="50vw" src={HERO_FALLBACK_PHOTO} alt="Krung Travel" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
        <h1 className="section-title" style={{ fontSize: "32px" }}>{forgot ? "Quên Mật Khẩu" : "Đăng Nhập"}</h1>
        <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "6px", marginBottom: "20px" }}>
          {forgot ? "Nhập email để nhận liên kết đặt lại mật khẩu." : "Đăng nhập bằng email và mật khẩu của bạn."}
        </p>

        {!forgot && <GoogleLogin />}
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
          {!forgot && <div className="form-group">
            <label className="form-label" htmlFor="login-pw">Mật khẩu</label>
            <input
              id="login-pw"
              type="password" autoComplete="current-password"
              required
              className="form-input clickable"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>}
          {message && <p role="status" style={{ marginBottom: 12 }}>{message}</p>}
          {error && <p role="alert" style={{ color: "#c93b47", fontSize: "13px", marginBottom: "12px" }}>{error}</p>}

          <button type="submit" disabled={busy} className="btn-primary clickable">
            {busy ? "Đang xử lý…" : forgot ? "Gửi liên kết" : "Đăng Nhập"}
          </button>
          <button type="button" className="see-all-btn clickable" disabled={busy} style={{ marginTop: 16 }}
            onClick={() => { setForgot(!forgot); setMessage(""); setError(""); setPassword(""); }}>
            {forgot ? "Quay lại đăng nhập" : "Quên mật khẩu?"}
          </button>
        </form>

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
      <BookingDialogs />
    </>
  );
}
