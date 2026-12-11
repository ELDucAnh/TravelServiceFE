"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { useKrung } from "@/context/KrungContext";

function formatViDate(date: Date | null, fallback: string): string {
  if (!date) return fallback;
  return `${date.getDate()} Th${date.getMonth() + 1}, ${date.getFullYear()}`;
}

export default function AuthAndPlannerModals() {
  const {
    user,
    login,
    register,
    authModalOpen,
    authMode,
    closeAuthModal,
    consultModalOpen,
    consultSubject,
    closeConsultModal,
    submitBooking,
    checkInDate,
    checkOutDate,
    adultsCount,
    childrenCount,
    toastMessage,
  } = useKrung();

  // Auth modal state
  const [activeAuthTab, setActiveAuthTab] = useState<"login" | "register">(authMode);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (authModalOpen) {
      setActiveAuthTab(authMode);
      setAuthError(null);
    }
  }, [authModalOpen, authMode]);

  // Consult modal state
  const defaultGuests = adultsCount + childrenCount > 0 ? adultsCount + childrenCount : 2;
  const [consultName, setConsultName] = useState("");
  const [consultPhone, setConsultPhone] = useState("");
  const [consultEmail, setConsultEmail] = useState("");
  const [consultGuests, setConsultGuests] = useState(defaultGuests);
  const [consultNote, setConsultNote] = useState("");
  const [consultError, setConsultError] = useState<string | null>(null);

  useEffect(() => {
    if (consultModalOpen) {
      setConsultName(user?.name || "");
      setConsultPhone(user?.phone || "");
      setConsultEmail(user?.email || "");
      setConsultGuests(adultsCount + childrenCount > 0 ? adultsCount + childrenCount : 2);
      setConsultNote("");
      setConsultError(null);
    }
  }, [consultModalOpen, user, adultsCount, childrenCount]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailTrim = authEmail.trim();
    const nameTrim = authName.trim();
    const phoneTrim = authPhone.trim();

    if (!emailTrim || !emailTrim.includes("@")) {
      setAuthError("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }

    if (activeAuthTab === "register") {
      if (!nameTrim) {
        setAuthError("Vui lòng nhập họ tên để tạo tài khoản.");
        return;
      }
      if (!phoneTrim) {
        setAuthError("Vui lòng nhập số điện thoại liên hệ.");
        return;
      }
      register({ name: nameTrim, email: emailTrim, phone: phoneTrim });
    } else {
      login(emailTrim, nameTrim || undefined, phoneTrim || undefined);
    }
  };

  const handleQuickVipLogin = () => {
    login("vip@krungtravel.vn", "Nguyễn Hoàng Minh", "0908 886 246");
  };

  const handleConsultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultName.trim() || !consultPhone.trim()) {
      setConsultError("Vui lòng nhập họ tên và số điện thoại để đội ngũ liên hệ lại.");
      return;
    }

    submitBooking({
      type: "consult",
      title: consultSubject,
      subtitle: "Tư vấn vé máy bay & đặt phòng khách sạn Bangkok",
      customerName: consultName.trim(),
      customerPhone: consultPhone.trim(),
      customerEmail: consultEmail.trim() || "guest@krungtravel.vn",
      checkIn: formatViDate(checkInDate, "22 Th12, 2026"),
      checkOut: formatViDate(checkOutDate, "27 Th12, 2026"),
      guests: consultGuests,
      note:
        consultNote.trim() ||
        `Yêu cầu tư vấn "${consultSubject}" cho nhóm ${consultGuests} khách.`,
    });

    closeConsultModal();
  };

  return (
    <>
      {/* 1. Customer Login / Register Popup Modal */}
      {authModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          onClick={closeAuthModal}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close clickable"
              aria-label="Đóng cửa sổ tài khoản"
              onClick={closeAuthModal}
            >
              <X size={17} />
            </button>

            <div style={{ marginBottom: "18px" }}>
              <span
                style={{
                  fontSize: "11.5px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--orange)",
                }}
              >
                Thành viên Krung Travel
              </span>
              <h2
                id="auth-modal-title"
                className="section-title"
                style={{ fontSize: "30px", marginTop: "4px" }}
              >
                {activeAuthTab === "login" ? "Chào Mừng Trở Lại" : "Đăng Ký Thành Viên"}
              </h2>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "6px",
                background: "#f6eee8",
                padding: "4px",
                borderRadius: "999px",
                marginBottom: "18px",
              }}
            >
              <button
                type="button"
                className="clickable"
                onClick={() => {
                  setActiveAuthTab("login");
                  setAuthError(null);
                }}
                style={{
                  padding: "9px 14px",
                  borderRadius: "999px",
                  fontSize: "13.5px",
                  fontWeight: 600,
                  background: activeAuthTab === "login" ? "#fff" : "transparent",
                  color: activeAuthTab === "login" ? "var(--ink)" : "var(--muted)",
                  boxShadow:
                    activeAuthTab === "login" ? "0 4px 12px rgba(40,20,15,0.08)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                Đăng Nhập
              </button>
              <button
                type="button"
                className="clickable"
                onClick={() => {
                  setActiveAuthTab("register");
                  setAuthError(null);
                }}
                style={{
                  padding: "9px 14px",
                  borderRadius: "999px",
                  fontSize: "13.5px",
                  fontWeight: 600,
                  background: activeAuthTab === "register" ? "#fff" : "transparent",
                  color: activeAuthTab === "register" ? "var(--ink)" : "var(--muted)",
                  boxShadow:
                    activeAuthTab === "register" ? "0 4px 12px rgba(40,20,15,0.08)" : "none",
                  transition: "all 0.2s ease",
                }}
              >
                Đăng Ký
              </button>
            </div>

            <form onSubmit={handleAuthSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="krung-auth-name">
                  Họ và tên {activeAuthTab === "login" ? "(tuỳ chọn)" : "*"}
                </label>
                <input
                  id="krung-auth-name"
                  type="text"
                  className="form-input clickable"
                  placeholder="Ví dụ: Nguyễn Minh Anh"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="krung-auth-email">
                  Email *
                </label>
                <input
                  id="krung-auth-email"
                  type="email"
                  className="form-input clickable"
                  placeholder="minhanh@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="krung-auth-phone">
                  Số điện thoại {activeAuthTab === "login" ? "(tuỳ chọn)" : "*"}
                </label>
                <input
                  id="krung-auth-phone"
                  type="tel"
                  className="form-input clickable"
                  placeholder="0909 123 456"
                  value={authPhone}
                  onChange={(e) => setAuthPhone(e.target.value)}
                />
              </div>

              {authError && (
                <p
                  style={{
                    color: "#c93b47",
                    fontSize: "12.5px",
                    marginBottom: "12px",
                    fontWeight: 500,
                  }}
                >
                  {authError}
                </p>
              )}

              <button type="submit" className="btn-primary clickable">
                {activeAuthTab === "login" ? "Đăng Nhập" : "Đăng Ký Thành Viên"}
              </button>
            </form>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                margin: "16px 0",
                color: "var(--light-muted)",
                fontSize: "12px",
              }}
            >
              <span style={{ flex: 1, height: "1px", background: "rgba(29,26,28,0.1)" }} />
              <span>hoặc trải nghiệm nhanh</span>
              <span style={{ flex: 1, height: "1px", background: "rgba(29,26,28,0.1)" }} />
            </div>

            <button
              type="button"
              className="btn-dark clickable"
              onClick={handleQuickVipLogin}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              <Sparkles size={15} />
              <span>Đăng nhập nhanh (Khách VIP)</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. Quick Consultation Popup Modal */}
      {consultModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consult-modal-title"
          onClick={closeConsultModal}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close clickable"
              aria-label="Đóng cửa sổ tư vấn"
              onClick={closeConsultModal}
            >
              <X size={17} />
            </button>

            <div style={{ marginBottom: "18px", paddingRight: "28px" }}>
              <span
                style={{
                  fontSize: "11.5px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--orange)",
                }}
              >
                Hỗ Trợ Vé &amp; Phòng 24/7
              </span>
              <h2
                id="consult-modal-title"
                className="section-title"
                style={{ fontSize: "28px", marginTop: "4px" }}
              >
                {consultSubject}
              </h2>
              <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "6px" }}>
                Chuyên viên Krung Travel sẽ báo giá vé máy bay khứ hồi và phòng khách sạn phù hợp nhất trong 15 phút.
              </p>
            </div>

            <form onSubmit={handleConsultSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="consult-name">
                  Họ và tên *
                </label>
                <input
                  id="consult-name"
                  type="text"
                  className="form-input clickable"
                  placeholder="Nguyễn Minh Anh"
                  value={consultName}
                  onChange={(e) => setConsultName(e.target.value)}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <div className="form-group">
                  <label className="form-label" htmlFor="consult-phone">
                    Số điện thoại *
                  </label>
                  <input
                    id="consult-phone"
                    type="tel"
                    className="form-input clickable"
                    placeholder="0909 123 456"
                    value={consultPhone}
                    onChange={(e) => setConsultPhone(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="consult-email">
                    Email
                  </label>
                  <input
                    id="consult-email"
                    type="email"
                    className="form-input clickable"
                    placeholder="minhanh@example.com"
                    value={consultEmail}
                    onChange={(e) => setConsultEmail(e.target.value)}
                  />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 14px",
                  background: "#fdfaf8",
                  borderRadius: "12px",
                  border: "1.3px solid rgba(29,26,28,0.12)",
                  marginBottom: "14px",
                }}
              >
                <div>
                  <div style={{ fontSize: "13.5px", fontWeight: 600 }}>Số lượng khách</div>
                  <div style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>
                    Dự kiến {formatViDate(checkInDate, "22 Th12, 2026")} –{" "}
                    {formatViDate(checkOutDate, "27 Th12, 2026")}
                  </div>
                </div>
                <div className="stepper">
                  <button
                    type="button"
                    className="stepper-btn clickable"
                    aria-label="Giảm số khách"
                    disabled={consultGuests <= 1}
                    onClick={() => setConsultGuests((g) => Math.max(1, g - 1))}
                  >
                    −
                  </button>
                  <span className="stepper-val">{consultGuests}</span>
                  <button
                    type="button"
                    className="stepper-btn clickable"
                    aria-label="Tăng số khách"
                    disabled={consultGuests >= 20}
                    onClick={() => setConsultGuests((g) => Math.min(20, g + 1))}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="consult-note">
                  Ghi chú &amp; mong muốn riêng
                </label>
                <textarea
                  id="consult-note"
                  rows={3}
                  className="form-input clickable"
                  placeholder="Ví dụ: Cần báo giá vé khứ hồi SGN - BKK kèm 2 đêm khách sạn khu Sathorn gần BTS..."
                  value={consultNote}
                  onChange={(e) => setConsultNote(e.target.value)}
                  style={{ resize: "vertical" }}
                />
              </div>

              {consultError && (
                <p
                  style={{
                    color: "#c93b47",
                    fontSize: "12.5px",
                    marginBottom: "12px",
                    fontWeight: 500,
                  }}
                >
                  {consultError}
                </p>
              )}

              <button type="submit" className="btn-primary clickable">
                Gửi Yêu Cầu Tư Vấn
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Toast Notification */}
      {toastMessage && (
        <div className="toast-pill" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </>
  );
}
