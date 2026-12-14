"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Search, ShieldCheck, User as UserIcon, X } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { MockUser, REGISTRATION_STATUS_META } from "@/types/combo";

export default function AdminCustomersPage() {
  const { users, registrations, currentUser, updateUserRole, formatMoney } = useComboCms();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"" | "CUSTOMER" | "ADMIN">("");
  const [selectedUser, setSelectedUser] = useState<MockUser | null>(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (
          !u.name.toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q) &&
          !u.phone.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [users, roleFilter, query]);

  const getUserRegs = (u: MockUser) =>
    registrations.filter((r) => r.userId === u.id || r.email.toLowerCase() === u.email.toLowerCase());

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div>
        <h1 className="section-title" style={{ fontSize: "28px" }}>
          Khách Hàng &amp; Tài Khoản ({users.length})
        </h1>
        <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>
          Quản lý tài khoản khách hàng (Email &amp; Google), lịch sử đăng ký combo và phân quyền quản trị.
        </p>
      </div>

      <div className="admin-card" style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: "1 1 260px" }}>
          <Search
            size={15}
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--light-muted)",
            }}
          />
          <input
            className="form-input"
            style={{ paddingLeft: "36px" }}
            placeholder="Tìm theo tên, email hoặc số điện thoại..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="form-input"
          style={{ width: "210px" }}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as "" | "CUSTOMER" | "ADMIN")}
        >
          <option value="">Tất cả vai trò</option>
          <option value="CUSTOMER">Khách hàng (CUSTOMER)</option>
          <option value="ADMIN">Quản trị (ADMIN)</option>
        </select>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Tài khoản</th>
              <th>Liên hệ</th>
              <th>Phương thức</th>
              <th>Đơn đã gửi</th>
              <th>Vai trò</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const userRegs = getUserRegs(u);
              const isSelf = currentUser?.id === u.id;
              return (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
                      <img
                        src={u.avatar}
                        alt={u.name}
                        style={{ width: "38px", height: "38px", borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
                      />
                      <div>
                        <div style={{ fontWeight: 700 }}>
                          {u.name} {isSelf ? <span style={{ fontSize: "11px", color: "var(--orange)" }}>(Bạn)</span> : null}
                        </div>
                        <div style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>
                          Tham gia {u.createdAt}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: "13px", fontWeight: 600 }}>{u.email}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>{u.phone || "Chưa cập nhật SĐT"}</div>
                  </td>
                  <td>
                    <span
                      style={{
                        fontSize: "11.5px",
                        fontWeight: 700,
                        padding: "3px 10px",
                        borderRadius: "999px",
                        background: u.provider === "google" ? "rgba(59,130,246,0.12)" : "rgba(29,26,28,0.08)",
                        color: u.provider === "google" ? "#1d4ed8" : "var(--ink)",
                      }}
                    >
                      {u.provider === "google" ? "Google OAuth" : "Email / Mật khẩu"}
                    </span>
                  </td>
                  <td>
                    <strong>{userRegs.length}</strong> đơn
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={isSelf}
                      className="filter-pill"
                      title={isSelf ? "Không thể tự đổi vai trò đang đăng nhập" : "Chuyển đổi vai trò CUSTOMER / ADMIN"}
                      style={{
                        opacity: isSelf ? 0.65 : 1,
                        background: u.role === "ADMIN" ? "rgba(243,148,25,0.15)" : "rgba(29,26,28,0.06)",
                        color: u.role === "ADMIN" ? "#b56506" : "var(--ink)",
                        borderColor: "transparent",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                      onClick={() => updateUserRole(u.id, u.role === "ADMIN" ? "CUSTOMER" : "ADMIN")}
                    >
                      {u.role === "ADMIN" ? <ShieldCheck size={13} /> : <UserIcon size={13} />}
                      {u.role}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="see-all-btn"
                      style={{ padding: "6px 12px", fontSize: "12.5px", display: "inline-flex", alignItems: "center", gap: "5px" }}
                      onClick={() => setSelectedUser(u)}
                    >
                      <Eye size={13} /> Xem hồ sơ &amp; đơn
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Centered Customer Detail Popup Modal */}
      {selectedUser && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelectedUser(null)}>
          <div
            className="modal-card"
            style={{ maxWidth: "620px", maxHeight: "86vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={() => setSelectedUser(null)}>
              <X size={17} />
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "18px" }}>
              <img
                src={selectedUser.avatar}
                alt={selectedUser.name}
                style={{ width: "54px", height: "54px", borderRadius: "50%", objectFit: "cover" }}
              />
              <div>
                <h2 className="section-title" style={{ fontSize: "24px" }}>{selectedUser.name}</h2>
                <div style={{ fontSize: "13.5px", color: "var(--muted)" }}>
                  {selectedUser.email} · {selectedUser.phone || "Chưa có SĐT"}
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: "14px", fontWeight: 700, marginBottom: "10px" }}>
              Đơn đăng ký combo của khách ({getUserRegs(selectedUser).length})
            </h3>

            {getUserRegs(selectedUser).length === 0 ? (
              <div style={{ padding: "18px", borderRadius: "12px", background: "var(--peach-mid)", fontSize: "13.5px", color: "var(--muted)" }}>
                Khách hàng này chưa gửi đơn đăng ký combo nào.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {getUserRegs(selectedUser).map((reg) => {
                  const st = REGISTRATION_STATUS_META[reg.status];
                  return (
                    <div
                      key={reg.id}
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: "1px solid rgba(29,26,28,0.1)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "12px",
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "14px" }}>
                          #{reg.code} — {reg.comboTitle}
                        </div>
                        <div style={{ fontSize: "12.5px", color: "var(--muted)", marginTop: "2px" }}>
                          Khởi hành {reg.departureDate} · {reg.adults} NL
                          {reg.children > 0 ? ` + ${reg.children} TE` : ""} · {formatMoney(reg.estimatedTotal)}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            padding: "3px 9px",
                            borderRadius: "999px",
                            background: st.bg,
                            color: st.color,
                          }}
                        >
                          {st.label}
                        </span>
                        <Link
                          href={`/admin/dang-ky/${reg.code}`}
                          style={{ fontSize: "12.5px", fontWeight: 700, color: "var(--orange)" }}
                          onClick={() => setSelectedUser(null)}
                        >
                          Mở đơn →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
