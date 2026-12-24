"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { accountAction } from "@/lib/account";
import { useComboCms } from "@/context/ComboCmsContext";

export default function ProfilePage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const { currentUser } = useComboCms();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setPhone(currentUser.phone);
    }
  }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const result = await accountAction("profile", { name, phone });
    let feedback = result.error || "Đã lưu hồ sơ.";
    if (!result.error && newPassword) {
      const change = await accountAction("password", { currentPassword, newPassword });
      feedback += " " + (change.error || change.message);
      setNewPassword("");
      setCurrentPassword("");
    }
    if (!result.error) router.refresh();
    setBusy(false);
    setMessage(feedback);
  };

  return (
    <div className="admin-card" style={{ maxWidth: "600px" }}>
      <h1 className="section-title" style={{ fontSize: "30px" }}>Hồ Sơ Cá Nhân</h1>
      <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "6px", marginBottom: "20px" }}>
        Thông tin này được dùng để tự động điền sẵn khi bạn đăng ký combo.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="p-email">Email</label>
          <input id="p-email" disabled className="form-input" value={currentUser?.email || ""} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="p-name">Họ và tên</label>
          <input id="p-name" required className="form-input clickable" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="p-phone">Số điện thoại</label>
          <input id="p-phone" required className="form-input clickable" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="p-pw">Đổi mật khẩu mới (để trống nếu giữ nguyên)</label>
          <input id="p-pw" autoComplete="new-password" minLength={8} type="password" className="form-input clickable" placeholder="••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>
        {newPassword && <div className="form-group">
          <label className="form-label" htmlFor="p-current">Mật khẩu hiện tại</label>
          <input id="p-current" required autoComplete="current-password" type="password" className="form-input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        </div>}
        {message && <p role="status">{message}</p>}
        <button disabled={busy} type="submit" className="btn-primary clickable">Lưu Thay Đổi</button>
      </form>
    </div>
  );
}
