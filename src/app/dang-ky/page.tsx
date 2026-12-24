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

function RegisterContent() {
  const searchParams = useSearchParams();

  const [name, setName] = useState(searchParams.get("name") || "");
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    const result = await accountAction("register", { name, phone, email, password });
    if (result.user) {
      sessionChanged("/tai-khoan");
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
            Tài khoản cá nhân
          </span>
          <h2 style={{ fontFamily: "var(--font-serif), serif", fontSize: "34px", fontWeight: 600, marginTop: "4px" }}>
            Lưu Không Giới Hạn Combo Châu Á
          </h2>
        </div>
      </div>

      <div className="admin-card" style={{ padding: "34px" }}>
        <h1 className="section-title" style={{ fontSize: "32px" }}>Đăng Ký Tài Khoản</h1>
        <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "6px", marginBottom: "18px" }}>
          Dùng email của bạn để tạo tài khoản và theo dõi đơn đăng ký.
        </p>

        <GoogleLogin />
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">Họ và tên *</label>
            <input id="reg-name" required className="form-input clickable" placeholder="Nguyễn Minh Anh" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email *</label>
              <input id="reg-email" type="email" required className="form-input clickable" placeholder="email@domain.vn" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-phone">Số điện thoại *</label>
              <input id="reg-phone" type="tel" required className="form-input clickable" placeholder="0908 886 246" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-pw">Mật khẩu *</label>
            <input id="reg-pw" type="password" autoComplete="new-password" minLength={8} required className="form-input clickable" placeholder="Tối thiểu 8 ký tự" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {message && <p role="status" style={{ marginBottom: 12 }}>{message}</p>}
          {error && <p role="alert" style={{ color: "#c93b47", fontSize: "13px", marginBottom: "12px" }}>{error}</p>}

          <button type="submit" disabled={busy} className="btn-primary clickable">
            {busy ? "Đang xử lý…" : "Tạo Tài Khoản"}
          </button>
        </form>

        <p style={{ marginTop: "16px", fontSize: "13.5px", color: "var(--muted)", textAlign: "center" }}>
          Đã có tài khoản?{" "}
          <Link href="/dang-nhap" className="clickable" style={{ color: "var(--orange)", fontWeight: 700 }}>
            Đăng nhập
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <Suspense fallback={<div className="page-peach-header">Đang tải...</div>}>
        <RegisterContent />
      </Suspense>
      <SiteFooter />
      <BookingDialogs />
    </>
  );
}
