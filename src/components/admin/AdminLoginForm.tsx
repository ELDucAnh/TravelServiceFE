"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock } from "lucide-react";

export default function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error || "Đăng nhập thất bại.");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
      setLoading(false);
    }
  };

  return (
    <div className="admin-shell" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div className="admin-card" style={{ width: "min(440px, 100%)", padding: "32px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px" }}>
          <span className="admin-badge admin-badge--orange">Quản Trị Nội Dung</span>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "var(--muted)", fontWeight: 500 }}>
            <ArrowLeft size={14} />
            <span>Trang chủ</span>
          </Link>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "var(--peach)", color: "var(--orange)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Lock size={18} />
          </div>
          <div>
            <h1 style={{ fontFamily: "var(--font-serif), Georgia, serif", fontSize: "28px", fontWeight: 600, lineHeight: 1.15 }}>
              Đăng Nhập Quản Trị
            </h1>
            <p style={{ fontSize: "13px", color: "var(--muted)" }}>
              Quản lý điểm đến, cẩm nang, banner &amp; nội dung quảng bá
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-username">
              Tên đăng nhập
            </label>
            <input
              id="admin-username"
              type="text"
              className="form-input"
              placeholder="Nhập tên đăng nhập"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="admin-password">
              Mật khẩu
            </label>
            <input
              id="admin-password"
              type="password"
              className="form-input"
              placeholder="Nhập mật khẩu quản trị"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p style={{ color: "#c93b47", fontSize: "13px", fontWeight: 500, marginBottom: "12px" }}>
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Đang xác thực..." : "Vào Trang Quản Trị"}
          </button>
        </form>
      </div>
    </div>
  );
}
