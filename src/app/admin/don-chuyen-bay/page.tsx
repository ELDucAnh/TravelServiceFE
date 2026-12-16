"use client";

import React, { useMemo, useState } from "react";
import { Download, Edit, Search, X } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import {
  CABIN_CLASS_META,
  FLIGHT_BOOKING_STATUS_META,
  FlightBooking,
  FlightBookingStatus,
  TRIP_TYPE_META,
} from "@/types/flight";

const STATUS_TABS: { key: "" | FlightBookingStatus; label: string }[] = [
  { key: "", label: "Tất cả" },
  { key: "MOI", label: "Chờ giữ chỗ" },
  { key: "DA_LIEN_HE", label: "Đã liên hệ" },
  { key: "DA_XUAT_VE", label: "Đã xuất vé (PNR)" },
  { key: "HUY", label: "Đã huỷ" },
];

export default function AdminFlightBookingsPage() {
  const { flightBookings, formatMoney, updateFlightBookingStatus } = useComboCms();
  const [statusFilter, setStatusFilter] = useState<"" | FlightBookingStatus>("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<FlightBooking | null>(null);
  const [nextStatus, setNextStatus] = useState<FlightBookingStatus>("MOI");
  const [adminNote, setAdminNote] = useState("");

  const filtered = useMemo(() => {
    return flightBookings.filter((b) => {
      if (statusFilter && b.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${b.pnr} ${b.fullName} ${b.phone} ${b.email} ${b.airline} ${b.routeLabel} ${b.flightCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [flightBookings, statusFilter, query]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { "": flightBookings.length };
    for (const b of flightBookings) map[b.status] = (map[b.status] || 0) + 1;
    return map;
  }, [flightBookings]);

  const openManage = (b: FlightBooking) => {
    setSelected(b);
    setNextStatus(b.status);
    setAdminNote(b.adminNote || "");
  };

  const handleSaveStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    updateFlightBookingStatus(selected.id, nextStatus, adminNote.trim());
    setSelected(null);
  };

  const handleExportCsv = () => {
    const headers = [
      "Mã PNR",
      "Trạng thái",
      "Hành khách",
      "SĐT",
      "Email",
      "Hãng bay",
      "Chặng bay",
      "Hạng vé",
      "Ngày đi",
      "Ngày về",
      "Số khách",
      "Ước tính (VND)",
      "Ghi chú Admin",
    ];
    const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filtered.map((b) => [
      b.pnr,
      FLIGHT_BOOKING_STATUS_META[b.status].label,
      b.fullName,
      b.phone,
      b.email,
      b.airline,
      b.routeLabel,
      CABIN_CLASS_META[b.cabinClass].shortLabel,
      b.departDate,
      b.returnDate || "",
      `${b.adults} NL, ${b.children} TE, ${b.infants} EB`,
      b.estimatedTotal,
      b.adminNote,
    ]);
    const csv =
      "\uFEFF" +
      [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `krung-travel-chuyen-bay-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "28px" }}>
            Đơn Giữ Chỗ Chuyến Bay ({flightBookings.length})
          </h1>
          <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>
            Quản lý mã giữ chỗ PNR, cập nhật trạng thái xuất vé và gửi thông báo phản hồi tự động tới khách hàng.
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

      {/* Status Filter Tabs */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key || "all"}
            type="button"
            className={`filter-pill${statusFilter === tab.key ? " is-active" : ""}`}
            onClick={() => setStatusFilter(tab.key)}
          >
            {tab.label} ({counts[tab.key] || 0})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="admin-card">
        <div style={{ position: "relative" }}>
          <Search
            size={15}
            style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--light-muted)" }}
          />
          <input
            className="form-input"
            style={{ paddingLeft: "36px" }}
            placeholder="Tìm theo mã PNR (KTFL-...), tên khách, SĐT, email hoặc chặng bay..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã PNR</th>
              <th>Hành khách</th>
              <th>Chặng bay &amp; Hãng</th>
              <th>Ngày bay / Hạng</th>
              <th>Tổng tạm tính</th>
              <th>Trạng thái</th>
              <th>Xử lý</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => {
              const st = FLIGHT_BOOKING_STATUS_META[b.status];
              return (
                <tr key={b.id}>
                  <td style={{ fontWeight: 700, color: "var(--orange)" }}>{b.pnr}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{b.fullName}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>{b.phone} · {b.email}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{b.routeLabel}</div>
                    <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                      {b.airline} ({b.flightCode}) · {TRIP_TYPE_META[b.tripType].shortLabel}
                    </div>
                  </td>
                  <td>
                    <div>{b.departDate}{b.returnDate ? ` → ${b.returnDate}` : ""}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                      {CABIN_CLASS_META[b.cabinClass].shortLabel} · {b.adults} NL{b.children > 0 ? `, ${b.children} TE` : ""}
                    </div>
                  </td>
                  <td style={{ fontWeight: 700 }}>{formatMoney(b.estimatedTotal)}</td>
                  <td>
                    <span style={{ fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: st.bg, color: st.color, whiteSpace: "nowrap" }}>
                      {st.label}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => openManage(b)}
                      style={{ color: "var(--orange)", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "4px" }}
                    >
                      <Edit size={14} /> Cập nhật
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Status & PNR Update Modal */}
      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <div className="modal-card" style={{ width: "min(560px, 100%)", padding: "26px" }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setSelected(null)}>
              <X size={17} />
            </button>
            <span style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--orange)", textTransform: "uppercase" }}>
              Xử lý đơn chuyến bay
            </span>
            <h2 className="section-title" style={{ fontSize: "24px", marginTop: "4px", marginBottom: "14px" }}>
              Mã giữ chỗ {selected.pnr}
            </h2>

            <div style={{ padding: "14px", borderRadius: "14px", background: "#fdf6f0", fontSize: "13px", lineHeight: 1.65, marginBottom: "16px" }}>
              <div><strong>Khách hàng:</strong> {selected.fullName} · {selected.phone} · {selected.email}</div>
              {selected.passportNumber && <div><strong>Hộ chiếu:</strong> {selected.passportNumber}</div>}
              <div><strong>Chặng bay:</strong> {selected.routeLabel} ({selected.airline} - {selected.flightCode})</div>
              <div><strong>Hành lý / Chỗ / Ăn:</strong> {selected.extraBaggage} · {selected.seatPreference} · {selected.mealPreference}</div>
              {selected.note && <div><strong>Ghi chú khách:</strong> {selected.note}</div>}
            </div>

            <form onSubmit={handleSaveStatus}>
              <div className="form-group">
                <label className="form-label">Trạng thái xử lý PNR</label>
                <select
                  className="form-input"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as FlightBookingStatus)}
                >
                  <option value="MOI">Chờ giữ chỗ</option>
                  <option value="DA_LIEN_HE">Đã liên hệ xác nhận</option>
                  <option value="DA_XUAT_VE">Đã xuất vé (PNR)</option>
                  <option value="HUY">Đã huỷ</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Ghi chú xuất vé / Mã PNR hãng gửi khách</label>
                <textarea
                  rows={3}
                  className="form-input"
                  placeholder="Ví dụ: Đã xuất vé điện tử mã hãng VN: 7XK9LM, đã gửi file PDF qua email..."
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                Lưu Trạng Thái &amp; Gửi Thông Báo Khách
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
