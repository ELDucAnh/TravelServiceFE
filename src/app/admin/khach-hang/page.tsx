"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Search, X } from "lucide-react";
import CustomSelect from "@/components/CustomSelect";
import { useComboCms } from "@/context/ComboCmsContext";
import { formatComboTitle } from "@/data/asiaCombos";
import { CmsUser, REGISTRATION_STATUS_META } from "@/types/combo";

export default function AdminCustomersPage() {
  const { users, registrations, currentUser, notifyToast, formatMoney } = useComboCms();
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"" | CmsUser["role"]>("");
  const [selectedUser, setSelectedUser] = useState<CmsUser | null>(null);

  const [busy, setBusy] = useState(false);
  async function updateRole(user: CmsUser, role: string) {
    if (!window.confirm(`Đổi vai trò của ${user.name} thành ${role}?`)) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, role }),
      });
      if (!response.ok) return notifyToast((await response.json()).error);
      window.location.reload();
    } catch {
      notifyToast("Chưa thể cập nhật vai trò.");
    } finally {
      setBusy(false);
    }
  }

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

  const getUserRegs = (u: CmsUser) =>
    registrations.filter((r) => r.userId === u.id);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div>
        <h1 className="section-title" style={{ fontSize: "28px" }}>
          Khách Hàng &amp; Tài Khoản ({users.length})
        </h1>
        <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>
          Xem hồ sơ và lịch sử đăng ký. Chỉ quản trị viên có thể đổi vai trò của tài khoản khác.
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
        <div style={{ width: "225px" }}>
          <CustomSelect
            variant="form"
            ariaLabel="Lọc theo vai trò"
            value={roleFilter}
            onChange={(val) => setRoleFilter(val as "" | CmsUser["role"])}
            options={[
              { value: "", label: "Tất cả vai trò" },
              { value: "CUSTOMER", label: "Khách hàng (CUSTOMER)" },
              { value: "STAFF", label: "Nhân viên (STAFF)" },
              { value: "ADMIN", label: "Quản trị (ADMIN)" },
            ]}
          />
        </div>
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
                    <div style={{ fontSize: "13px", fontWeight: 600 }}>{u.email || u.id.slice(0, 8)}</div>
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
                      {u.provider === "google" ? "Google OAuth" : u.provider ? "Email / Mật khẩu" : "—"}
                    </span>
                  </td>
                  <td>
                    <strong>{userRegs.length}</strong> đơn
                  </td>
                  <td>
                    {currentUser?.role === "ADMIN" && !isSelf ? (
                      <div style={{ minWidth: "160px" }}>
                        <CustomSelect
                          variant="form"
                          ariaLabel={"Vai trò của " + u.name}
                          disabled={busy}
                          value={u.role}
                          onChange={(val) => updateRole(u, val)}
                          options={[
                            { value: "CUSTOMER", label: "Khách hàng" },
                            { value: "STAFF", label: "Nhân viên" },
                            { value: "ADMIN", label: "Quản trị viên" },
                          ]}
                        />
                      </div>
                    ) : u.role}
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
                  {selectedUser.email || selectedUser.id.slice(0, 8)} · {selectedUser.phone || "Chưa có SĐT"}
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
                          #{reg.code} — {formatComboTitle(reg.comboTitle)}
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
