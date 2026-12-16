"use client";

import React from "react";
import Link from "next/link";
import { useComboCms } from "@/context/ComboCmsContext";
import { REGISTRATION_STATUS_META } from "@/types/combo";
import { FLIGHT_BOOKING_STATUS_META } from "@/types/flight";

const WEEKLY_BARS = [
  { label: "T2", count: 4 },
  { label: "T3", count: 7 },
  { label: "T4", count: 5 },
  { label: "T5", count: 9 },
  { label: "T6", count: 12 },
  { label: "T7", count: 14 },
  { label: "CN", count: 8 },
];

export default function AdminDashboardPage() {
  const {
    combos,
    publishedCombos,
    destinations,
    registrations,
    flights,
    publishedFlights,
    flightBookings,
    infoArticles,
    contactInquiries,
    users,
    formatMoney,
  } = useComboCms();

  const newCount = registrations.filter((r) => r.status === "MOI").length;
  const newFlightCount = flightBookings.filter((b) => b.status === "MOI").length;
  const newInquiryCount = contactInquiries.filter((c) => c.status === "MOI").length;
  const customerCount = users.filter((u) => u.role === "CUSTOMER").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "30px" }}>Tổng Quan Quản Trị</h1>
          <p style={{ fontSize: "13.5px", color: "var(--muted)" }}>
            Theo dõi nhanh số lượng đơn đăng ký combo, tình trạng tư vấn và danh mục điểm đến Châu Á.
          </p>
        </div>
        <Link href="/admin/combo/moi" className="btn-primary" style={{ width: "auto", padding: "0 22px", display: "inline-flex", alignItems: "center" }}>
          + Tạo Combo Mới
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="admin-kpi-grid">
        <div className="admin-card">
          <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>Đơn mới tiếp nhận</div>
          <div className="trust-num" style={{ color: "var(--orange)", marginTop: "6px" }}>{newCount}</div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "4px" }}>Chờ liên hệ xử lý</div>
        </div>
        <div className="admin-card">
          <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>Đơn giữ chỗ bay mới</div>
          <div className="trust-num" style={{ color: "var(--orange)", marginTop: "6px" }}>{newFlightCount}</div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "4px" }}>
            {flightBookings.length} đơn PNR · {publishedFlights.length}/{flights.length} chuyến bay
          </div>
        </div>
        <div className="admin-card">
          <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>Combo đang mở bán</div>
          <div className="trust-num" style={{ marginTop: "6px" }}>{publishedCombos.length}</div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "4px" }}>
            {combos.length} tổng · {destinations.length} điểm đến
          </div>
        </div>
        <div className="admin-card">
          <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>Liên hệ &amp; Cẩm nang</div>
          <div className="trust-num" style={{ marginTop: "6px" }}>{newInquiryCount}</div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "4px" }}>
            Tin mới · {infoArticles.length} bài cẩm nang · {customerCount} khách
          </div>
        </div>
      </div>

      {/* Pure SVG Bar Chart + Latest Registrations */}
      <div className="admin-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 700 }}>Lượt Gửi Form Đăng Ký Trong Tuần</h2>
          <span style={{ fontSize: "12px", color: "var(--muted)" }}>Đơn vị: lượt đăng ký / ngày</span>
        </div>

        <svg viewBox="0 0 700 180" style={{ width: "100%", height: "180px", display: "block" }}>
          {WEEKLY_BARS.map((bar, idx) => {
            const x = 40 + idx * 92;
            const barH = (bar.count / 15) * 120;
            const y = 140 - barH;
            return (
              <g key={bar.label}>
                <rect x={x} y={y} width={44} height={barH} rx={8} fill={idx === 5 ? "#f39419" : "#1d1a1c"} opacity={idx === 5 ? 1 : 0.85} />
                <text x={x + 22} y={y - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1a1c">
                  {bar.count}
                </text>
                <text x={x + 22} y={162} textAnchor="middle" fontSize="12" fill="#5c5156">
                  {bar.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="admin-table-wrap">
        <div style={{ padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 700 }}>Đơn Đăng Ký Mới Nhất</h2>
          <Link href="/admin/dang-ky" style={{ fontSize: "13px", fontWeight: 700, color: "var(--orange)" }}>
            Quản lý tất cả đơn →
          </Link>
        </div>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Combo</th>
              <th>Khởi hành</th>
              <th>Ước tính</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {registrations.slice(0, 6).map((r) => {
              const st = REGISTRATION_STATUS_META[r.status];
              return (
                <tr key={r.id}>
                  <td style={{ fontWeight: 700 }}>{r.code}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.fullName}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>{r.phone}</div>
                  </td>
                  <td>{r.comboTitle}</td>
                  <td>{r.departureDate}</td>
                  <td style={{ fontWeight: 700 }}>{formatMoney(r.estimatedTotal)}</td>
                  <td>
                    <span style={{ fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: st.bg, color: st.color }}>
                      {st.label}
                    </span>
                  </td>
                  <td>
                    <Link href={`/admin/dang-ky/${r.code}`} style={{ color: "var(--orange)", fontWeight: 700 }}>
                      Xử lý →
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="admin-table-wrap">
        <div style={{ padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 700 }}>Đơn Chuyến Bay (PNR) Mới Nhất</h2>
          <Link href="/admin/don-chuyen-bay" style={{ fontSize: "13px", fontWeight: 700, color: "var(--orange)" }}>
            Quản lý đơn bay →
          </Link>
        </div>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã PNR</th>
              <th>Hành khách</th>
              <th>Chuyến bay</th>
              <th>Ngày bay</th>
              <th>Ước tính</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {flightBookings.slice(0, 5).map((fb) => {
              const st = FLIGHT_BOOKING_STATUS_META[fb.status];
              return (
                <tr key={fb.id}>
                  <td style={{ fontWeight: 700, color: "var(--orange)" }}>{fb.pnr}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{fb.fullName}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>{fb.phone}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{fb.routeLabel}</div>
                    <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>{fb.airline} ({fb.flightCode})</div>
                  </td>
                  <td>{fb.departDate}</td>
                  <td style={{ fontWeight: 700 }}>{formatMoney(fb.estimatedTotal)}</td>
                  <td>
                    <span style={{ fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: st.bg, color: st.color }}>
                      {st.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
