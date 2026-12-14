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

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { registerAccount, loginWithGoogle } = useComboCms();

  const [name, setName] = useState(searchParams.get("name") || "");
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Mật khẩu tối thiểu 6 ký tự.");
      return;
    }
    const res = registerAccount({ name, email, phone, password });
    if (!res.ok) {
      setError(res.error || "Không thể tạo tài khoản.");
      return;
    }
    router.push("/tai-khoan");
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
          Đồng bộ toàn bộ combo đã lưu và lịch sử form đăng ký đã gửi.
        </p>

        <button
          type="button"
          className="see-all-btn clickable"
          onClick={() => {
            loginWithGoogle("CUSTOMER");
            router.push("/tai-khoan");
          }}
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
          <span style={{ fontWeight: 600 }}>Đăng ký nhanh với Google</span>
        </button>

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
            <input id="reg-pw" type="password" required className="form-input clickable" placeholder="Tối thiểu 6 ký tự" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {error && <p style={{ color: "#c93b47", fontSize: "13px", marginBottom: "12px" }}>{error}</p>}

          <button type="submit" className="btn-primary clickable">Tạo Tài Khoản</button>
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
      <RegistrationModal />
    </>
  );
}
