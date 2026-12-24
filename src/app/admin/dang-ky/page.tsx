"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Eye, Search } from "lucide-react";
import CustomSelect from "@/components/CustomSelect";
import { useComboCms } from "@/context/ComboCmsContext";
import { formatComboTitle } from "@/data/asiaCombos";
import {
  COMBO_TYPE_META,
  REGISTRATION_STATUS_META,
  RegistrationStatus,
} from "@/types/combo";

const STATUS_TABS: { key: "" | "CANCEL_REQUEST" | RegistrationStatus; label: string }[] = [
  { key: "", label: "Tất cả" },
  { key: "MOI", label: "Mới tiếp nhận" },
  { key: "DA_LIEN_HE", label: "Đã liên hệ" },
  { key: "DA_XAC_NHAN", label: "Đã xác nhận" },
  { key: "HOAN_THANH", label: "Hoàn thành" },
  { key: "CANCEL_REQUEST", label: "Chờ duyệt hủy" },
  { key: "HUY", label: "Đã huỷ" },
];

export default function AdminRegistrationsPage() {
  const { registrations, combos, formatMoney } = useComboCms();
  const [statusFilter, setStatusFilter] = useState<"" | "CANCEL_REQUEST" | RegistrationStatus>("");
  const [comboFilter, setComboFilter] = useState("");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return registrations.filter((r) => {
      if (statusFilter==="CANCEL_REQUEST" ? !r.cancelRequestedAt : statusFilter && r.status !== statusFilter) return false;
      if (comboFilter && r.comboId !== comboFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${r.code} ${r.fullName} ${r.phone} ${r.email} ${r.comboTitle} ${r.organizationName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [registrations, statusFilter, comboFilter, query]);

  const countByStatus = useMemo(() => {
    const counts: Record<string, number> = { "": registrations.length };
    for (const r of registrations) {
      counts[r.status] = (counts[r.status] || 0) + 1;
    }
    counts.CANCEL_REQUEST=registrations.filter(r=>r.cancelRequestedAt).length;
    return counts;
  }, [registrations]);

  function handleExportCsv() {
    const headers = [
      "Mã đơn",
      "Trạng thái",
      "Khách hàng",
      "Số điện thoại",
      "Email",
      "Combo",
      "Hình thức",
      "Ngày khởi hành",
      "Điểm đón",
      "Người lớn",
      "Trẻ em",
      "Em bé",
      "Tổng tạm tính (VND)",
      "Ghi chú khách",
      "Ghi chú Admin",
      "Ngày gửi",
    ];
    const escape = (val: string | number) => {
      const s = String(val ?? "").replace(/"/g, '""');
      return `"${s}"`;
    };
    const rows = filtered.map((r) => [
      r.code,
      REGISTRATION_STATUS_META[r.status].label,
      r.fullName,
      r.phone,
      r.email,
      r.comboTitle,
      COMBO_TYPE_META[r.comboType].shortLabel,
      r.departureDate,
      r.pickupCity,
      r.adults,
      r.children,
      r.infants,
      r.estimatedTotal,
      r.note,
      r.adminNote,
      r.createdAt,
    ]);
    const csvContent =
      "\uFEFF" +
      [headers.map(escape).join(","), ...rows.map((row) => row.map(escape).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `krung-travel-dang-ky-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "28px" }}>
            Đơn Đăng Ký Combo ({registrations.length})
          </h1>
          <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>
            Theo dõi form đăng ký từ khách hàng, cập nhật trạng thái tư vấn và gửi thông báo phản hồi.
          </p>
        </div>
        <button
          type="button"
          className="see-all-btn"
          style={{ display: "inline-flex", alignItems: "center", gap: "7px", padding: "10px 18px" }}
          onClick={handleExportCsv}
        >
          <Download size={15} /> Xuất CSV ({filtered.length})
        </button>
      </div>

      {/* Status tabs */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key || "all"}
              type="button"
              className={`filter-pill ${active ? "is-active" : ""}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label} ({countByStatus[tab.key] || 0})
            </button>
          );
        })}
      </div>

      {/* Search + Combo filter */}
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
            placeholder="Tìm theo mã đơn (KT-...), tên khách, SĐT, email hoặc tên đoàn..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div style={{ width: "280px" }}>
          <CustomSelect
            variant="form"
            ariaLabel="Lọc theo gói combo"
            value={comboFilter}
            onChange={(val) => setComboFilter(val)}
            options={[
              { value: "", label: "Tất cả gói combo" },
              ...combos.map((c) => ({
                value: c.id,
                label: formatComboTitle(c.title),
              })),
            ]}
          />
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Combo &amp; Khởi hành</th>
              <th>Số khách</th>
              <th>Tổng tạm tính</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "32px", color: "var(--muted)" }}>
                  Không có đơn đăng ký nào khớp bộ lọc.
                </td>
              </tr>
            ) : (
              filtered.map((reg) => {
                const st = REGISTRATION_STATUS_META[reg.status];
                const typeMeta = COMBO_TYPE_META[reg.comboType];
                return (
                  <tr key={reg.id}>
                    <td>
                      <div style={{ fontWeight: 700, fontFamily: "monospace", fontSize: "13px" }}>{reg.code}</div>
                      <div style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>
                        {new Date(reg.createdAt).toLocaleDateString("vi-VN")}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{reg.fullName}</div>
                      <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                        {reg.phone} · {reg.email}
                      </div>
                      {reg.organizationName && (
                        <div style={{ fontSize: "11.5px", color: "#197a4f", fontWeight: 600 }}>
                          Đoàn: {reg.organizationName}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{formatComboTitle(reg.comboTitle)}</div>
                      <div style={{ display: "flex", gap: "6px", alignItems: "center", marginTop: "3px", flexWrap: "wrap" }}>
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: "999px",
                            background: typeMeta.badgeBg,
                            color: typeMeta.badgeColor,
                          }}
                        >
                          {typeMeta.shortLabel}
                        </span>
                        <span style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                          {reg.departureDate} · {reg.pickupCity}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div>
                        {reg.adults} NL{reg.children > 0 ? ` · ${reg.children} TE` : ""}
                        {reg.infants > 0 ? ` · ${reg.infants} EB` : ""}
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatMoney(reg.estimatedTotal)}</td>
                    <td>
                      <span
                        style={{
                          display: "inline-block",
                          fontSize: "11.5px",
                          fontWeight: 700,
                          padding: "4px 10px",
                          borderRadius: "999px",
                          background: st.bg,
                          color: st.color,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {reg.cancelRequestedAt?"Chờ duyệt hủy":st.label}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/admin/dang-ky/${reg.code}`}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          fontWeight: 700,
                          color: "var(--ink)",
                          padding: "6px 12px",
                          borderRadius: "8px",
                          background: "rgba(29,26,28,0.06)",
                        }}
                      >
                        <Eye size={14} /> Chi tiết &amp; Xử lý
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
