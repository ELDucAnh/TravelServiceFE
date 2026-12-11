"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useKrung } from "@/context/KrungContext";
import { STAYS, TRAVEL_POSTS } from "@/data/krungData";
import { BookingRequest } from "@/types/krung";

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatVietnameseDate(isoDate: string): string {
  if (!isoDate) return "Linh hoạt";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return `${parsed.getDate()} Th${parsed.getMonth() + 1}, ${parsed.getFullYear()}`;
}

function addDaysToIso(isoDate: string, days: number): string {
  if (!isoDate) return "Linh hoạt";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Linh hoạt";
  parsed.setDate(parsed.getDate() + days);
  return `${parsed.getDate()} Th${parsed.getMonth() + 1}, ${parsed.getFullYear()}`;
}

export default function TravelJournalSection() {
  const {
    activePost,
    openPostModal,
    closePostModal,
    openConsultModal,
    openDetail,
    submitBooking,
    setPlannerOpen,
    formatPrice,
    user,
    checkInDate,
    checkOutDate,
    adultsCount,
    childrenCount,
  } = useKrung();

  const sectionRef = useRef<HTMLElement | null>(null);
  const linkedStayBtnRef = useRef<HTMLButtonElement | null>(null);
  const [visibleCards, setVisibleCards] = useState<Record<string, boolean>>({});

  // Consultation & booking form state inside activePost modal
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [guests, setGuests] = useState(2);
  const [note, setNote] = useState("");
  const [submittedBooking, setSubmittedBooking] = useState<BookingRequest | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Scroll reveal for journal cards
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal-id]"));
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-reveal-id");
            if (id) {
              setVisibleCards((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Prefill form whenever modal opens or user/search params change
  useEffect(() => {
    if (!activePost) {
      setSubmittedBooking(null);
      setFormError(null);
      return;
    }

    setCustomerName(user?.name ?? "");
    setCustomerPhone(user?.phone ?? "");
    setCustomerEmail(user?.email ?? "");

    if (checkInDate) {
      setDepartureDate(toDateInputValue(checkInDate));
    } else {
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 14);
      setDepartureDate(toDateInputValue(defaultDate));
    }

    const totalGuests = adultsCount + childrenCount;
    setGuests(totalGuests > 0 ? totalGuests : 2);
    setNote("");
    setSubmittedBooking(null);
    setFormError(null);
  }, [activePost, user, checkInDate, adultsCount, childrenCount]);

  const linkedStay = useMemo(() => {
    if (!activePost) return null;
    return STAYS.find((s) => s.id === activePost.relatedStayId) ?? null;
  }, [activePost]);

  const handleJumpToStay = () => {
    if (!linkedStay) return;
    const rectSource = linkedStayBtnRef.current?.getBoundingClientRect();
    const rect = rectSource
      ? {
          left: rectSource.left,
          top: rectSource.top,
          width: rectSource.width,
          height: rectSource.height,
        }
      : { left: window.innerWidth / 2 - 140, top: window.innerHeight / 2 - 100, width: 280, height: 200 };

    closePostModal();
    openDetail(linkedStay, rect);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost) return;

    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
      setFormError("Vui lòng điền đầy đủ họ tên, số điện thoại và email liên hệ.");
      return;
    }

    setFormError(null);
    const nightsMatch = activePost.duration.match(/(\d+)\s*Đêm/i);
    const nights = nightsMatch ? Number(nightsMatch[1]) : 3;

    const formattedCheckIn = formatVietnameseDate(departureDate);
    const formattedCheckOut = checkOutDate
      ? formatVietnameseDate(toDateInputValue(checkOutDate))
      : addDaysToIso(departureDate, nights);

    const created = submitBooking({
      type: "post",
      title: activePost.title,
      subtitle: `Combo ${activePost.duration}${linkedStay ? ` · ${linkedStay.name}` : ""}`,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      checkIn: formattedCheckIn,
      checkOut: formattedCheckOut,
      guests: Math.max(1, Number(guests) || 2),
      note: note.trim() || "Tư vấn giữ vé máy bay khứ hồi và phòng khách sạn theo gói Combo.",
    });

    setSubmittedBooking(created);
  };

  return (
    <section id="journal" ref={sectionRef} className="editorial-section">
      <div className="stays-header">
        <div>
          <h2 className="section-title">Combo Vé Máy Bay &amp; Khách Sạn Bangkok</h2>
          <p className="section-sub">
            Gộp vé máy bay khứ hồi và phòng khách sạn Bangkok trong một giao dịch duy nhất — đồng bộ giờ bay, tiết kiệm đến 15% và linh hoạt tùy chỉnh hãng bay hoặc hạng phòng.
          </p>
        </div>
        <button
          type="button"
          className="see-all-btn clickable"
          onClick={() => openConsultModal("Tư vấn Combo Vé Máy Bay + Khách Sạn Bangkok")}
        >
          Tư Vấn Combo Riêng
        </button>
      </div>

      <div className="journal-grid">
        {TRAVEL_POSTS.map((post, idx) => {
          const isVisible = Boolean(visibleCards[post.id]);
          return (
            <button
              key={post.id}
              type="button"
              data-reveal-id={post.id}
              onClick={() => openPostModal(post)}
              className={`post-card reveal-block clickable${isVisible ? " is-inview" : ""}`}
              style={{ "--rd": `${idx * 100}ms` } as React.CSSProperties}
            >
              <div className="post-cover">
                <img src={post.coverUrl} alt={post.title} loading="lazy" />
                <span className="post-badge">{post.badge}</span>
                <span className="post-duration">{post.duration}</span>
              </div>

              <div className="post-body">
                <h3 className="post-title">{post.title}</h3>
                <p className="post-desc">{post.subtitle}</p>

                <div className="post-footer">
                  <span className="post-price">{post.priceEstimate}</span>
                  <span className="post-cta">
                    Xem chi tiết Combo
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {activePost && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activePost.title}
          onClick={closePostModal}
        >
          <div
            className="modal-card modal-card--wide"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close clickable"
              aria-label="Đóng cửa sổ"
              onClick={closePostModal}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>

            {/* Left Column: Editorial Cover, Highlights & Day-by-day Timeline */}
            <div className="modal-wide-left">
              <div
                style={{
                  position: "relative",
                  borderRadius: "16px",
                  overflow: "hidden",
                  aspectRatio: "16 / 9",
                  marginBottom: "18px",
                }}
              >
                <img
                  src={activePost.coverUrl}
                  alt={activePost.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <span className="post-badge">{activePost.badge}</span>
                <span className="post-duration">{activePost.duration}</span>
              </div>

              <h3
                style={{
                  fontFamily: "var(--font-serif), Georgia, serif",
                  fontSize: "clamp(24px, 2.2vw, 30px)",
                  fontWeight: 600,
                  lineHeight: 1.2,
                  color: "var(--ink)",
                }}
              >
                {activePost.title}
              </h3>

              <p
                style={{
                  fontSize: "14px",
                  lineHeight: 1.6,
                  color: "var(--muted)",
                  marginTop: "8px",
                }}
              >
                {activePost.subtitle}
              </p>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "16px",
                  paddingBottom: "16px",
                  borderBottom: "1px solid rgba(29, 26, 28, .08)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <img
                    src={activePost.authorAvatar}
                    alt={activePost.author}
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--ink)" }}>
                      {activePost.author}
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                      Chi phí dự kiến: {activePost.priceEstimate}
                    </div>
                  </div>
                </div>
              </div>

              {/* Highlights */}
              <div style={{ marginTop: "18px" }}>
                <div
                  style={{
                    fontSize: "12.5px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: ".05em",
                    color: "var(--orange)",
                    marginBottom: "10px",
                  }}
                >
                  Điểm Nhấn Đặc Quyền
                </div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {activePost.highlights.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "8px",
                        fontSize: "13.5px",
                        lineHeight: 1.5,
                        color: "var(--ink)",
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="var(--orange)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ flexShrink: 0, marginTop: "3px" }}
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Day-by-day itinerary timeline */}
              <div style={{ marginTop: "22px" }}>
                <div
                  style={{
                    fontSize: "12.5px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: ".05em",
                    color: "var(--ink)",
                    marginBottom: "12px",
                  }}
                >
                  Chi Tiết Combo Bay &amp; Phòng
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                    borderLeft: "2px solid rgba(243, 148, 25, .28)",
                    paddingLeft: "16px",
                    marginLeft: "6px",
                  }}
                >
                  {activePost.itinerary.map((step) => (
                    <div key={step.day} style={{ position: "relative" }}>
                      <span
                        style={{
                          position: "absolute",
                          left: "-22px",
                          top: "4px",
                          width: "10px",
                          height: "10px",
                          borderRadius: "50%",
                          background: "var(--orange)",
                          border: "2px solid #fffaf6",
                        }}
                      />
                      <div style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--orange)" }}>
                        {step.day}
                      </div>
                      <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--ink)", marginTop: "2px" }}>
                        {step.title}
                      </div>
                      <p style={{ fontSize: "13px", lineHeight: 1.55, color: "var(--muted)", marginTop: "4px" }}>
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Linked Stay Jump Card */}
              {linkedStay && (
                <div
                  style={{
                    marginTop: "24px",
                    background: "#fff",
                    borderRadius: "16px",
                    padding: "14px",
                    border: "1px solid rgba(29, 26, 28, .08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                    <img
                      src={linkedStay.photo700}
                      alt={linkedStay.name}
                      style={{
                        width: "58px",
                        height: "58px",
                        borderRadius: "10px",
                        objectFit: "cover",
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--orange)", textTransform: "uppercase" }}>
                        Khách sạn đi kèm trong Combo
                      </div>
                      <div style={{ fontSize: "14.5px", fontWeight: 600, color: "var(--ink)" }}>
                        {linkedStay.name}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--muted)" }}>
                        {linkedStay.area} · {formatPrice(linkedStay.priceUsd)} / đêm
                      </div>
                    </div>
                  </div>
                  <button
                    ref={linkedStayBtnRef}
                    type="button"
                    className="see-all-btn clickable"
                    onClick={handleJumpToStay}
                    style={{ padding: "7px 15px", fontSize: "12.5px" }}
                  >
                    Xem khách sạn
                  </button>
                </div>
              )}
            </div>

            {/* Right Column: Sticky Consultation & Booking Form */}
            <div className="modal-wide-right">
              <div style={{ position: "sticky", top: 0 }}>
                <div
                  style={{
                    fontSize: "11.5px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: ".05em",
                    color: "var(--orange)",
                    marginBottom: "6px",
                  }}
                >
                  Đặt Combo Trọn Gói · Tiết Kiệm 15%
                </div>
                <h4
                  style={{
                    fontFamily: "var(--font-serif), Georgia, serif",
                    fontSize: "24px",
                    fontWeight: 600,
                    lineHeight: 1.2,
                    color: "var(--ink)",
                    marginBottom: "8px",
                  }}
                >
                  Đăng Ký Đặt Combo / Khách Sạn Này
                </h4>
                <p style={{ fontSize: "13px", lineHeight: 1.55, color: "var(--muted)", marginBottom: "18px" }}>
                  Chuyên viên Krung Travel sẽ báo giá vé máy bay khứ hồi và xác nhận phòng khách sạn đồng bộ chỉ trong 15 phút.
                </p>

                {submittedBooking ? (
                  <div
                    style={{
                      background: "#fdf6f0",
                      border: "1px solid rgba(243, 148, 25, .28)",
                      borderRadius: "18px",
                      padding: "22px",
                    }}
                  >
                    <div
                      style={{
                        width: "42px",
                        height: "42px",
                        borderRadius: "50%",
                        background: "#239b66",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: "12px",
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <h5 style={{ fontSize: "17px", fontWeight: 700, color: "var(--ink)" }}>
                      Đã ghi nhận yêu cầu Combo Vé &amp; Phòng!
                    </h5>
                    <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "6px", lineHeight: 1.55 }}>
                      Mã tham chiếu:{" "}
                      <strong style={{ color: "var(--ink)" }}>{submittedBooking.id.toUpperCase()}</strong>
                      <br />
                      Khởi hành: {submittedBooking.checkIn} · {submittedBooking.guests} khách
                    </p>

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "18px" }}>
                      <button
                        type="button"
                        className="btn-primary clickable"
                        onClick={() => {
                          closePostModal();
                          setPlannerOpen(true);
                        }}
                      >
                        Xem trong Đặt Chỗ &amp; Vé Của Tôi
                      </button>
                      <button
                        type="button"
                        className="btn-dark clickable"
                        onClick={closePostModal}
                      >
                        Đóng cửa sổ
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="post-name">
                        Họ và tên
                      </label>
                      <input
                        id="post-name"
                        type="text"
                        className="form-input clickable"
                        placeholder="Nguyễn Minh Anh"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        required
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div className="form-group">
                        <label className="form-label" htmlFor="post-phone">
                          Số điện thoại
                        </label>
                        <input
                          id="post-phone"
                          type="tel"
                          className="form-input clickable"
                          placeholder="0909 123 456"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="post-email">
                          Email
                        </label>
                        <input
                          id="post-email"
                          type="email"
                          className="form-input clickable"
                          placeholder="email@domain.vn"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "10px" }}>
                      <div className="form-group">
                        <label className="form-label" htmlFor="post-date">
                          Ngày khởi hành dự kiến
                        </label>
                        <input
                          id="post-date"
                          type="date"
                          className="form-input clickable"
                          value={departureDate}
                          onChange={(e) => setDepartureDate(e.target.value)}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="post-guests">
                          Số khách
                        </label>
                        <input
                          id="post-guests"
                          type="number"
                          min={1}
                          max={20}
                          className="form-input clickable"
                          value={guests}
                          onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="post-note">
                        Ghi chú yêu cầu
                      </label>
                      <textarea
                        id="post-note"
                        rows={3}
                        className="form-input clickable"
                        placeholder="VD: bay từ TP.HCM hoặc Hà Nội, cần thêm 20kg hành lý ký gửi, phòng giường đôi..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        style={{ resize: "vertical" }}
                      />
                    </div>

                    {formError && (
                      <p style={{ color: "var(--heart-red)", fontSize: "12.5px", marginBottom: "12px", fontWeight: 500 }}>
                        {formError}
                      </p>
                    )}

                    <button type="submit" className="btn-primary clickable">
                      Gửi Yêu Cầu Tư Vấn &amp; Giữ Chỗ
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
