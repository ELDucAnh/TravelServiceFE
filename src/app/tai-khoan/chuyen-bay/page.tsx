"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Heart, Plane } from "lucide-react";
import FlightCard from "@/components/FlightCard";
import { useComboCms } from "@/context/ComboCmsContext";
import {
  CABIN_CLASS_META,
  FLIGHT_BOOKING_STATUS_META,
  TRIP_TYPE_META,
} from "@/types/flight";

export default function MyFlightsPage() {
  const {
    currentUser,
    flights,
    savedFlightIds,
    myFlightBookings,
    formatMoney,
  } = useComboCms();

  const [activeTab, setActiveTab] = useState<"bookings" | "saved">(
    currentUser ? "bookings" : "saved"
  );
  const [expandedId, setExpandedId] = useState<string | null>(
    myFlightBookings[0]?.id || null
  );

  const savedFlights = useMemo(
    () => flights.filter((f) => savedFlightIds.includes(f.id)),
    [flights, savedFlightIds]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div className="admin-card">
        <h1 className="section-title" style={{ fontSize: "30px" }}>
          Chuyến Bay Của Tôi
        </h1>
        <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "6px" }}>
          Theo dõi mã giữ chỗ PNR, phản hồi xuất vé từ chuyên viên Krung Travel và xem lại các chuyến bay bạn đã lưu.
        </p>

        <div style={{ display: "flex", gap: "10px", marginTop: "16px", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`filter-pill clickable${activeTab === "bookings" ? " is-active" : ""}`}
            onClick={() => setActiveTab("bookings")}
          >
            <Plane size={14} style={{ marginRight: "6px", display: "inline" }} />
            Đơn giữ chỗ PNR ({myFlightBookings.length})
          </button>
          <button
            type="button"
            className={`filter-pill clickable${activeTab === "saved" ? " is-active" : ""}`}
            onClick={() => setActiveTab("saved")}
          >
            <Heart size={14} style={{ marginRight: "6px", display: "inline" }} />
            Chuyến bay đã lưu ({savedFlights.length})
          </button>
        </div>
      </div>

      {activeTab === "bookings" ? (
        !currentUser ? (
          <div className="admin-card" style={{ textAlign: "center", padding: "36px 20px" }}>
            <p style={{ fontSize: "14.5px", color: "var(--muted)", marginBottom: "16px" }}>
              Vui lòng đăng nhập để xem lịch sử mã giữ chỗ chuyến bay (PNR) đã liên kết với email của bạn.
            </p>
            <Link
              href="/dang-nhap?next=%2Ftai-khoan%2Fchuyen-bay"
              className="btn-primary clickable"
              style={{ display: "inline-flex", alignItems: "center", width: "auto", padding: "0 24px" }}
            >
              Đăng nhập ngay
            </Link>
          </div>
        ) : myFlightBookings.length === 0 ? (
          <div className="dat-cho-empty">
            <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
              Bạn chưa gửi yêu cầu giữ chỗ chuyến bay nào.
            </p>
            <Link
              href="/chuyen-bay"
              className="btn-primary clickable"
              style={{ display: "inline-flex", alignItems: "center", width: "auto", padding: "0 24px" }}
            >
              Tra cứu Chuyến bay Châu Á
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {myFlightBookings.map((fb) => {
              const st = FLIGHT_BOOKING_STATUS_META[fb.status];
              const isOpen = expandedId === fb.id;
              return (
                <div key={fb.id} className="admin-card" style={{ padding: "20px 22px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "14px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <strong style={{ fontSize: "15px", color: "var(--orange)" }}>{fb.pnr}</strong>
                        <span style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                          · {fb.airline} ({fb.flightCode}) · {TRIP_TYPE_META[fb.tripType].shortLabel}
                        </span>
                      </div>
                      <div style={{ fontSize: "17px", fontWeight: 700, marginTop: "4px" }}>
                        {fb.routeLabel}
                      </div>
                      <div style={{ fontSize: "13px", color: "var(--muted)", marginTop: "3px" }}>
                        Ngày đi: <strong>{fb.departDate}</strong>
                        {fb.returnDate ? (
                          <>
                            {" "}· Ngày về: <strong>{fb.returnDate}</strong>
                          </>
                        ) : null}{" "}
                        · {CABIN_CLASS_META[fb.cabinClass].shortLabel} · {fb.adults} NL
                        {fb.children > 0 ? `, ${fb.children} TE` : ""}
                        {fb.infants > 0 ? `, ${fb.infants} EB` : ""}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "18px" }}>{formatMoney(fb.estimatedTotal)}</strong>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 700,
                          padding: "5px 11px",
                          borderRadius: "999px",
                          background: st.bg,
                          color: st.color,
                        }}
                      >
                        {st.label}
                      </span>
                      <button
                        type="button"
                        className="clickable"
                        onClick={() => setExpandedId(isOpen ? null : fb.id)}
                        style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "13px", fontWeight: 600, color: "var(--muted)" }}
                      >
                        <span>{isOpen ? "Ẩn chi tiết" : "Xem chi tiết"}</span>
                        <ChevronDown
                          size={15}
                          style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .2s ease" }}
                        />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div
                      style={{
                        marginTop: "16px",
                        paddingTop: "16px",
                        borderTop: "1px solid rgba(29,26,28,0.07)",
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "12px",
                        fontSize: "13.5px",
                        color: "var(--muted)",
                      }}
                    >
                      <div>
                        <strong style={{ color: "var(--ink)" }}>Hành khách đại diện:</strong>
                        <div>{fb.fullName}</div>
                        <div>{fb.phone} · {fb.email}</div>
                        {fb.passportNumber && <div>Hộ chiếu: {fb.passportNumber}</div>}
                      </div>
                      <div>
                        <strong style={{ color: "var(--ink)" }}>Dịch vụ bổ sung:</strong>
                        <div>Hành lý: {fb.extraBaggage}</div>
                        <div>Chỗ ngồi: {fb.seatPreference}</div>
                        <div>Suất ăn: {fb.mealPreference}</div>
                      </div>
                      {fb.note && (
                        <div style={{ gridColumn: "1 / -1" }}>
                          <strong style={{ color: "var(--ink)" }}>Ghi chú của bạn:</strong> {fb.note}
                        </div>
                      )}
                      {fb.adminNote && (
                        <div
                          style={{
                            gridColumn: "1 / -1",
                            padding: "12px 14px",
                            borderRadius: "12px",
                            background: "#f4fbf7",
                            border: "1px solid rgba(35,155,102,0.25)",
                            color: "#197a4f",
                          }}
                        >
                          <strong>Phản hồi từ chuyên viên Krung Travel:</strong> {fb.adminNote}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : savedFlights.length === 0 ? (
        <div className="dat-cho-empty">
          <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
            Bạn chưa lưu chuyến bay nào. Nhấn biểu tượng trái tim trên bất kỳ thẻ chuyến bay nào để lưu lại!
          </p>
          <Link
            href="/chuyen-bay"
            className="btn-primary clickable"
            style={{ display: "inline-flex", alignItems: "center", width: "auto", padding: "0 24px" }}
          >
            Khám phá Chuyến bay Châu Á
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {savedFlights.map((fl) => (
            <FlightCard key={fl.id} flight={fl} />
          ))}
        </div>
      )}
    </div>
  );
}
