"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useComboCms } from "@/context/ComboCmsContext";
import { REGISTRATION_STATUS_META } from "@/types/combo";
import { FLIGHT_BOOKING_STATUS_META } from "@/types/flight";

export default function AccountOverviewPage() {
  const denied = useSearchParams().get("access") === "denied";
  const {
    currentUser,
    savedComboIds,
    savedFlightIds,
    myRegistrations,
    myFlightBookings,
    unreadCount,
    formatMoney,
  } = useComboCms();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {denied && <p role="alert" className="admin-card">Tài khoản này không có quyền truy cập trang quản trị.</p>}
      <div className="admin-card" style={{ background: "linear-gradient(135deg, #fff 0%, #fdf2ea 100%)" }}>
        <span style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)" }}>
          Trang thành viên Krung Travel
        </span>
        <h1 className="section-title" style={{ marginTop: "4px" }}>
          Xin chào, {currentUser?.name}
        </h1>
        <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "6px" }}>
          Bạn có thể xem lại các combo đã lưu để so sánh, theo dõi đơn đăng ký đã gửi và kiểm tra phản hồi từ tư vấn viên.
        </p>
      </div>

      <div className="about-stats-grid">
        <Link href="/tai-khoan/da-luu" className="admin-card clickable">
          <div className="trust-num">{savedComboIds.length}</div>
          <div className="trust-label">Combo đã lưu</div>
        </Link>
        <Link href="/tai-khoan/dang-ky" className="admin-card clickable">
          <div className="trust-num">{myRegistrations.length}</div>
          <div className="trust-label">Đơn đăng ký Combo</div>
        </Link>
        <Link href="/tai-khoan/chuyen-bay" className="admin-card clickable">
          <div className="trust-num">{myFlightBookings.length}</div>
          <div className="trust-label">Đơn chuyến bay ({savedFlightIds.length} đã lưu)</div>
        </Link>
        <Link href="/tai-khoan/thong-bao" className="admin-card clickable">
          <div className="trust-num" style={{ color: "var(--orange)" }}>{unreadCount}</div>
          <div className="trust-label">Thông báo chưa đọc</div>
        </Link>
      </div>

      <div className="admin-card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 700 }}>Đơn Đăng Ký Gần Nhất</h2>
          <Link href="/tai-khoan/dang-ky" className="clickable" style={{ fontSize: "13px", fontWeight: 600, color: "var(--orange)" }}>
            Xem tất cả →
          </Link>
        </div>

        {myRegistrations.length === 0 ? (
          <p style={{ fontSize: "14px", color: "var(--muted)" }}>
            Bạn chưa gửi form đăng ký combo nào.{" "}
            <Link href="/combo" style={{ color: "var(--orange)", fontWeight: 600 }}>
              Khám phá combo ngay
            </Link>
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {myRegistrations.slice(0, 3).map((reg) => {
              const st = REGISTRATION_STATUS_META[reg.status];
              return (
                <Link
                  key={reg.id}
                  href={`/tai-khoan/dang-ky/${reg.code}`}
                  className="clickable"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    padding: "14px",
                    borderRadius: "14px",
                    background: "#fdfaf8",
                    border: "1px solid rgba(29,26,28,0.06)",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>
                      {reg.code} · Khởi hành {reg.departureDate}
                    </div>
                    <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                      {reg.comboTitle}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <strong>{formatMoney(reg.estimatedTotal)}</strong>
                    <span style={{ fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: st.bg, color: st.color }}>
                      {st.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
      <div className="admin-card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 700 }}>Chuyến Bay Giữ Chỗ Gần Nhất</h2>
          <Link href="/tai-khoan/chuyen-bay" className="clickable" style={{ fontSize: "13px", fontWeight: 600, color: "var(--orange)" }}>
            Quản lý chuyến bay →
          </Link>
        </div>

        {myFlightBookings.length === 0 ? (
          <p style={{ fontSize: "14px", color: "var(--muted)" }}>
            Bạn chưa đặt giữ chỗ chuyến bay nào.{" "}
            <Link href="/chuyen-bay" style={{ color: "var(--orange)", fontWeight: 600 }}>
              Tra cứu chuyến bay Châu Á
            </Link>
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {myFlightBookings.slice(0, 3).map((fb) => {
              const st = FLIGHT_BOOKING_STATUS_META[fb.status];
              return (
                <Link
                  key={fb.id}
                  href="/tai-khoan/chuyen-bay"
                  className="clickable"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    padding: "14px",
                    borderRadius: "14px",
                    background: "#fdfaf8",
                    border: "1px solid rgba(29,26,28,0.06)",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>
                      {fb.code} · {fb.airline} · Bay {fb.departDate}
                    </div>
                    <div style={{ fontSize: "15px", fontWeight: 700, marginTop: "2px" }}>
                      {fb.routeLabel}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <strong>{formatMoney(fb.estimatedTotal)}</strong>
                    <span style={{ fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: st.bg, color: st.color }}>
                      {st.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
