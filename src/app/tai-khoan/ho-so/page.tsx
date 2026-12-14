"use client";

import React, { useEffect, useState } from "react";
import { useComboCms } from "@/context/ComboCmsContext";

export default function ProfilePage() {
  const { currentUser, updateProfile } = useComboCms();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setPhone(currentUser.phone);
    }
  }, [currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, phone, newPassword });
    setNewPassword("");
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
          <input id="p-pw" type="password" className="form-input clickable" placeholder="••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>
        <button type="submit" className="btn-primary clickable">Lưu Thay Đổi</button>
      </form>
    </div>
  );
}
