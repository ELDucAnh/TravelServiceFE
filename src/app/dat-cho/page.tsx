"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  LogOut,
  Plus,
  Trash2,
  User,
  Users,
} from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import PropertyDetailModal from "@/components/PropertyDetailModal";
import AuthAndPlannerModals from "@/components/AuthAndPlannerModals";
import { StayCard } from "@/components/StaysSection";
import { STAYS } from "@/data/krungData";
import { useKrung } from "@/context/KrungContext";

const TYPE_LABELS: Record<"stay" | "post" | "experience" | "consult", string> = {
  stay: "Khách sạn",
  post: "Combo Bay + Phòng",
  experience: "Vé & Combo",
  consult: "Tư vấn đặt chỗ",
};

const TYPE_FILTERS: { key: "all" | "stay" | "post" | "experience" | "consult"; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "stay", label: "Khách sạn" },
  { key: "post", label: "Combo Bay + Phòng" },
  { key: "experience", label: "Vé máy bay & Combo" },
  { key: "consult", label: "Tư vấn" },
];

export default function MyBookingsPage() {
  const router = useRouter();
  const {
    user,
    logout,
    openAuthModal,
    openConsultModal,
    bookings,
    removeBooking,
    likedIds,
  } = useKrung();

  const [activeTab, setActiveTab] = useState<"bookings" | "saved">("bookings");
  const [typeFilter, setTypeFilter] = useState<"all" | "stay" | "post" | "experience" | "consult">("all");

  const filteredBookings = useMemo(() => {
    if (typeFilter === "all") return bookings;
    return bookings.filter((b) => b.type === typeFilter);
  }, [bookings, typeFilter]);

  const savedStays = useMemo(
    () => STAYS.filter((s) => likedIds.includes(s.id)),
    [likedIds]
  );

  return (
    <>
      <CustomCursor />
      <Navbar />

      <main className="dat-cho-main">
        {/* Top Breadcrumb */}
        <div className="detail-breadcrumb" style={{ marginBottom: "18px" }}>
          <button
            type="button"
            className="crumb-link clickable"
            onClick={() => router.push("/")}
          >
            Trang chủ
          </button>
          <span className="crumb-sep" aria-hidden="true">›</span>
          <span className="crumb-current">Đặt Chỗ &amp; Vé Của Tôi</span>

          <button
            type="button"
            className="crumb-link clickable"
            onClick={() => router.push("/")}
            style={{
              marginLeft: "auto",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 16px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.85)",
              border: "1px solid rgba(29,26,28,0.1)",
            }}
          >
            <ArrowLeft size={14} />
            <span>Quay lại trang chủ</span>
          </button>
        </div>

        {/* Header + User Account Summary */}
        <div className="dat-cho-hero-card">
          <div>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--orange)",
              }}
            >
              Quản lý đặt chỗ Krung Travel
            </span>
            <h1 className="section-title" style={{ marginTop: "6px" }}>
              Đặt Chỗ &amp; Vé Của Tôi
            </h1>
            <p className="section-sub">
              Theo dõi toàn bộ vé máy bay đi Bangkok, đặt phòng khách sạn và gói Combo Tiết Kiệm đã đăng ký trong một trang riêng biệt.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "18px" }}>
              <button
                type="button"
                className="btn-primary clickable"
                style={{ width: "auto", padding: "0 22px", display: "inline-flex", alignItems: "center", gap: "8px" }}
                onClick={() => openConsultModal("Tư vấn Vé máy bay & Combo Khách sạn Bangkok")}
              >
                <Plus size={16} />
                <span>Đặt Thêm Vé / Combo</span>
              </button>
              <button
                type="button"
                className="see-all-btn clickable"
                onClick={() => router.push("/#stays")}
              >
                Khám Phá Khách Sạn
              </button>
            </div>
          </div>

          {/* Account Box */}
          <div className="dat-cho-account-box">
            {user ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      background: "var(--ink)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "18px",
                      fontWeight: 700,
                      flexShrink: 0,
                    }}
                  >
                    {user.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: "16px", fontWeight: 700, color: "var(--ink)" }}>
                      {user.name}
                    </div>
                    <div style={{ fontSize: "13px", color: "var(--muted)" }}>
                      {user.email} · {user.phone}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="clickable"
                    onClick={logout}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "7px 12px",
                      borderRadius: "999px",
                      background: "#f6eee8",
                      fontSize: "12.5px",
                      fontWeight: 600,
                    }}
                  >
                    <LogOut size={13} />
                    <span>Đăng xuất</span>
                  </button>
                </div>

                <div className="dat-cho-mini-stats">
                  <div>
                    <div style={{ fontSize: "20px", fontWeight: 700 }}>{bookings.length}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>Vé &amp; Đặt chỗ</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "20px", fontWeight: 700 }}>{likedIds.length}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>Khách sạn đã lưu</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "20px", fontWeight: 700, color: "#239b66" }}>24/7</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)" }}>Hỗ trợ tiếng Việt</div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "50%",
                      background: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--orange)",
                      boxShadow: "0 4px 12px rgba(80,45,35,0.08)",
                    }}
                  >
                    <User size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: "15.5px", fontWeight: 700 }}>
                      Khách vãng lai (Chưa đăng nhập)
                    </div>
                    <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>
                      Đăng nhập để đồng bộ mã vé, voucher phòng &amp; nhận ưu đãi thành viên.
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                  <button
                    type="button"
                    className="btn-dark clickable"
                    onClick={() => openAuthModal("login")}
                  >
                    Đăng Nhập
                  </button>
                  <button
                    type="button"
                    className="see-all-btn clickable"
                    style={{ flex: 1, textAlign: "center" }}
                    onClick={() => openAuthModal("register")}
                  >
                    Đăng Ký
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Page Tabs */}
        <div className="filter-strip" style={{ marginTop: "32px" }}>
          <div className="filter-pills">
            <button
              type="button"
              className={`filter-pill clickable ${activeTab === "bookings" ? "is-active" : ""}`}
              onClick={() => setActiveTab("bookings")}
            >
              Vé &amp; Đặt chỗ ({bookings.length})
            </button>
            <button
              type="button"
              className={`filter-pill clickable ${activeTab === "saved" ? "is-active" : ""}`}
              onClick={() => setActiveTab("saved")}
            >
              Khách sạn đã lưu ({likedIds.length})
            </button>
          </div>

          {activeTab === "bookings" && (
            <div className="filter-pills">
              {TYPE_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className={`filter-pill clickable ${typeFilter === f.key ? "is-active" : ""}`}
                  onClick={() => setTypeFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tab 1: Bookings */}
        {activeTab === "bookings" && (
          <>
            {filteredBookings.length === 0 ? (
              <div className="dat-cho-empty">
                <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
                  Chưa có vé máy bay hay đặt phòng nào trong mục này.
                </p>
                <button
                  type="button"
                  className="btn-primary clickable"
                  style={{ width: "auto", padding: "0 24px" }}
                  onClick={() => router.push("/#stays")}
                >
                  Tìm Khách Sạn &amp; Combo Ngay
                </button>
              </div>
            ) : (
              <div className="dat-cho-grid">
                {filteredBookings.map((item) => {
                  const isConfirmed = item.status === "Đã xác nhận";
                  return (
                    <article key={item.id} className="dat-cho-card">
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          marginBottom: "10px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "11.5px",
                            fontWeight: 600,
                            padding: "4px 10px",
                            borderRadius: "999px",
                            background: "#f5eee9",
                            color: "var(--muted)",
                          }}
                        >
                          {TYPE_LABELS[item.type]}
                        </span>

                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                            fontSize: "12px",
                            fontWeight: 600,
                            padding: "4px 11px",
                            borderRadius: "999px",
                            background: isConfirmed
                              ? "rgba(35, 155, 102, 0.12)"
                              : "rgba(243, 148, 25, 0.14)",
                            color: isConfirmed ? "#1e8557" : "#c7740a",
                          }}
                        >
                          {isConfirmed ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                          <span>{item.status}</span>
                        </span>
                      </div>

                      <h3 style={{ fontSize: "18px", fontWeight: 700, color: "var(--ink)", lineHeight: 1.3 }}>
                        {item.title}
                      </h3>
                      <div style={{ fontSize: "13px", color: "var(--muted)", marginTop: "4px" }}>
                        {item.subtitle}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "16px",
                          marginTop: "14px",
                          fontSize: "13px",
                          color: "var(--ink)",
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <Calendar size={14} style={{ color: "var(--orange)" }} />
                          {item.checkIn} – {item.checkOut}
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <Users size={14} style={{ color: "var(--orange)" }} />
                          {item.guests} khách
                        </span>
                      </div>

                      {item.note && (
                        <p
                          style={{
                            marginTop: "12px",
                            fontSize: "13px",
                            lineHeight: 1.55,
                            color: "var(--muted)",
                            background: "#fdfaf8",
                            padding: "10px 12px",
                            borderRadius: "12px",
                          }}
                        >
                          {item.note}
                        </p>
                      )}

                      <div
                        style={{
                          marginTop: "16px",
                          paddingTop: "12px",
                          borderTop: "1px solid rgba(29,26,28,0.07)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          fontSize: "12px",
                          color: "var(--light-muted)",
                        }}
                      >
                        <span>
                          {item.customerName} · {item.customerPhone} · {item.createdAt}
                        </span>
                        <button
                          type="button"
                          className="clickable"
                          onClick={() => removeBooking(item.id)}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            color: "#c93b47",
                            fontWeight: 600,
                            fontSize: "12.5px",
                          }}
                        >
                          <Trash2 size={14} />
                          <span>Hủy yêu cầu</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Tab 2: Saved Hotels */}
        {activeTab === "saved" && (
          <>
            {savedStays.length === 0 ? (
              <div className="dat-cho-empty">
                <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
                  Bạn chưa lưu khách sạn nào. Nhấn biểu tượng trái tim trên thẻ khách sạn để lưu lại so sánh.
                </p>
                <button
                  type="button"
                  className="btn-primary clickable"
                  style={{ width: "auto", padding: "0 24px" }}
                  onClick={() => router.push("/#stays")}
                >
                  Xem Danh Sách Khách Sạn
                </button>
              </div>
            ) : (
              <div className="stays-grid">
                {savedStays.map((stay) => (
                  <StayCard key={stay.id} stay={stay} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <SiteFooter />
      <PropertyDetailModal />
      <AuthAndPlannerModals />
    </>
  );
}
