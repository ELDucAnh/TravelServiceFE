"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { accountAction, sessionChanged } from "@/lib/account";

export default function ResetPassword() {
  const code = useSearchParams().get("code");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return <main className="page-peach-header">
    <div className="admin-card" style={{ maxWidth: 480, margin: "40px auto", padding: 28 }}>
      <h1 className="section-title">Đặt lại mật khẩu</h1>
      {code ? <form onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        const newPassword = new FormData(event.currentTarget).get("password");
        const result = await accountAction("password", { code, newPassword });
        if (!result.error) return sessionChanged("/tai-khoan/ho-so");
        setError(result.error);
        setBusy(false);
      }}>
        <label className="form-label" htmlFor="password">Mật khẩu mới (ít nhất 8 ký tự)</label>
        <input className="form-input" id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        {error && <p role="alert">{error}</p>}
        <button className="btn-primary" disabled={busy}>Lưu mật khẩu</button>
      </form> : <p>Liên kết không hợp lệ hoặc đã hết hạn.</p>}
      <Link href="/dang-nhap">Quay lại đăng nhập</Link>
    </div>
  </main>;
}
