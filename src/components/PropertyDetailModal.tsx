"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Anchor,
  ArrowLeft,
  Award,
  ConciergeBell,
  Film,
  Heart,
  RotateCcw,
  Star,
  Wifi,
  Wine,
} from "lucide-react";
import { AVATARS, INTERIOR_THUMBS, STAYS } from "@/data/krungData";
import { HOST_AVATAR, useKrung } from "@/context/KrungContext";
import { FlightSourceRect } from "@/types/krung";
import { StayCard } from "@/components/StaysSection";

interface FlightSession {
  key: number;
  photo700: string;
  initialRect: FlightSourceRect;
  alt: string;
}

const AMENITIES = [
  { icon: Wifi, label: "Wi-Fi tốc độ cao" },
  { icon: Wine, label: "Bao gồm bữa sáng" },
  { icon: Anchor, label: "Gần ga BTS / Bến tàu" },
  { icon: Award, label: "Đối tác Uy tín" },
  { icon: Film, label: "Combo Bay + Phòng -15%" },
  { icon: ConciergeBell, label: "Hỗ trợ 24/7" },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function formatViDate(date: Date | null, fallback: string): string {
  if (!date) return fallback;
  return `${date.getDate()} Th${date.getMonth() + 1}, ${date.getFullYear()}`;
}

export default function PropertyDetailModal() {
  const {
    activeDetailStay,
    isDetailOpen,
    flightRect,
    detailRevealKey,
    closeDetail,
    formatPrice,
    likedIds,
    toggleLike,
    ratedIds,
    markRated,
    checkInDate,
    checkOutDate,
    adultsCount,
    childrenCount,
    user,
    bookedStayIds,
    submitBooking,
    showToast,
  } = useKrung();

  const detailPageRef = useRef<HTMLDivElement | null>(null);
  const mainPhotoRef = useRef<HTMLDivElement | null>(null);
  const highImgRef = useRef<HTMLImageElement | null>(null);
  const flightCloneRef = useRef<HTMLDivElement | null>(null);

  const [isRevealed, setIsRevealed] = useState(false);
  const [isLanded, setIsLanded] = useState(false);
  const [highLoaded, setHighLoaded] = useState(false);
  const [previewThumbUrl, setPreviewThumbUrl] = useState<string | null>(null);
  const [flightSession, setFlightSession] = useState<FlightSession | null>(null);

  const searchGuests = adultsCount + childrenCount;
  const [detailGuests, setDetailGuests] = useState<number>(searchGuests > 0 ? searchGuests : 2);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  useEffect(() => {
    setDetailGuests(searchGuests > 0 ? searchGuests : 2);
  }, [searchGuests, detailRevealKey]);

  useEffect(() => {
    if (user) {
      setContactName((prev) => prev || user.name);
      setContactPhone((prev) => prev || user.phone);
    }
  }, [user]);

  // Initiate flight or instant reveal whenever detail opens or switches property
  useEffect(() => {
    if (!isDetailOpen || !activeDetailStay) {
      setIsRevealed(false);
      setIsLanded(false);
      setHighLoaded(false);
      setPreviewThumbUrl(null);
      setFlightSession(null);
      return;
    }

    if (detailPageRef.current) {
      detailPageRef.current.scrollTop = 0;
    }

    setPreviewThumbUrl(null);
    setHighLoaded(false);

    if (flightRect) {
      setIsRevealed(false);
      setIsLanded(false);
      setFlightSession({
        key: detailRevealKey,
        photo700: activeDetailStay.photo700,
        initialRect: flightRect,
        alt: activeDetailStay.name,
      });
    } else {
      setFlightSession(null);
      setIsLanded(true);
      setIsRevealed(true);
    }
  }, [isDetailOpen, activeDetailStay, flightRect, detailRevealKey]);

  // Execute 900ms easeInOutCubic shared-element flight via requestAnimationFrame
  useEffect(() => {
    if (!flightSession) return;

    let rafId = 0;
    let cancelled = false;

    rafId = requestAnimationFrame(() => {
      if (cancelled) return;

      if (detailPageRef.current) {
        detailPageRef.current.scrollTop = 0;
      }

      setIsRevealed(true);

      const clone = flightCloneRef.current;
      const targetEl = mainPhotoRef.current;
      if (!clone || !targetEl) {
        setIsLanded(true);
        setFlightSession(null);
        return;
      }

      const dest = targetEl.getBoundingClientRect();
      if (dest.width === 0 || dest.height === 0) {
        setIsLanded(true);
        setFlightSession(null);
        return;
      }

      const from = flightSession.initialRect;
      const duration = 900;
      const startTime = performance.now();

      const step = (now: number) => {
        if (cancelled) return;
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = easeInOutCubic(progress);

        const left = from.left + (dest.left - from.left) * eased;
        const top = from.top + (dest.top - from.top) * eased;
        const width = from.width + (dest.width - from.width) * eased;
        const height = from.height + (dest.height - from.height) * eased;
        const radius = 12 + (10 - 12) * eased;

        clone.style.left = `${left}px`;
        clone.style.top = `${top}px`;
        clone.style.width = `${width}px`;
        clone.style.height = `${height}px`;
        clone.style.borderRadius = `${radius}px`;

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setIsLanded(true);
          rafId = requestAnimationFrame(() => {
            if (!cancelled) {
              setFlightSession(null);
            }
          });
        }
      };

      rafId = requestAnimationFrame(step);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [flightSession]);

  // Check if high-res image is already cached
  useEffect(() => {
    if (highImgRef.current && highImgRef.current.complete && highImgRef.current.naturalWidth > 0) {
      setHighLoaded(true);
    }
  }, [activeDetailStay, previewThumbUrl]);

  const similarStays = useMemo(() => {
    if (!activeDetailStay) return [];
    return STAYS.filter((s) => s.id !== activeDetailStay.id).slice(0, 4);
  }, [activeDetailStay]);

  const checkInLabel = formatViDate(checkInDate, "22 Th12, 2026");
  const checkOutLabel = formatViDate(checkOutDate, "27 Th12, 2026");

  const stay = activeDetailStay;
  const isLiked = stay ? likedIds.includes(stay.id) : false;
  const isRated = stay ? ratedIds.includes(stay.id) : false;
  const isBooked = stay ? bookedStayIds.includes(stay.id) : false;
  const displayedHighUrl = stay ? previewThumbUrl || stay.photo1400 : "";

  const handleBookNow = () => {
    if (!stay) return;
    if (isBooked) {
      showToast(`Bạn đã đặt "${stay.name}". Mở mục Tài khoản để xem chi tiết.`);
      return;
    }

    submitBooking({
      type: "stay",
      title: stay.name,
      subtitle: `${stay.category} · ${stay.area} · ${formatPrice(stay.priceUsd)}/đêm`,
      customerName: contactName.trim() || user?.name || "Khách Krung Travel",
      customerPhone: contactPhone.trim() || user?.phone || "0908 886 246",
      customerEmail: user?.email || "guest@krungtravel.vn",
      checkIn: checkInLabel,
      checkOut: checkOutLabel,
      guests: detailGuests,
      note: `Đặt phòng trực tiếp tại ${stay.name} (${detailGuests} khách).`,
    });
  };

  return (
    <>
      <div
        id="detailPage"
        ref={detailPageRef}
        className={`detail-page ${isDetailOpen && stay ? "is-open" : ""} ${
          isDetailOpen && stay && isRevealed ? "is-revealed" : ""
        }`}
        aria-hidden={!isDetailOpen || !stay}
      >
        {stay && (
          <div className="detail-backdrop-band">
            {/* Breadcrumb */}
            <nav
              className="detail-breadcrumb detail-reveal"
              style={{ "--d": 0 } as React.CSSProperties}
              aria-label="Điều hướng chi tiết"
            >
              <button
                type="button"
                className="crumb-link clickable"
                onClick={() => closeDetail(false)}
              >
                Trang chủ
              </button>
              <span className="crumb-sep" aria-hidden="true">
                ›
              </span>
              <span>Loại hình lưu trú</span>
              <span className="crumb-sep" aria-hidden="true">
                ›
              </span>
              <span className="crumb-link">Khách sạn Bangkok</span>
              <span className="crumb-sep" aria-hidden="true">
                ›
              </span>
              <span className="crumb-current">
                {stay.name}, {stay.area}
              </span>

              <button
                type="button"
                className="crumb-link clickable"
                onClick={() => closeDetail(false)}
                style={{
                  marginLeft: "auto",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "6px 14px",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.78)",
                  border: "1px solid rgba(29,26,28,0.1)",
                }}
              >
                <ArrowLeft size={14} />
                <span>Quay lại</span>
              </button>
            </nav>

            {/* Two-column property detail */}
            <div className="detail-layout">
              {/* Left Column: Main photo + Interior thumbs */}
              <div>
                <div
                  ref={mainPhotoRef}
                  className={`detail-main-photo ${isLanded ? "is-landed" : ""}`}
                >
                  <img src={stay.photo700} alt={stay.name} />
                  <img
                    ref={highImgRef}
                    src={displayedHighUrl}
                    alt={
                      previewThumbUrl
                        ? `${stay.name} — ảnh nội thất`
                        : `${stay.name} độ phân giải cao`
                    }
                    className={`detail-img-high ${highLoaded ? "is-loaded" : ""}`}
                    onLoad={() => setHighLoaded(true)}
                  />

                  <button
                    type="button"
                    className={`heart-btn clickable ${isLiked ? "is-liked" : ""}`}
                    aria-label={isLiked ? `Bỏ lưu ${stay.name}` : `Lưu ${stay.name}`}
                    aria-pressed={isLiked}
                    onClick={() => toggleLike(stay.id)}
                  >
                    <Heart aria-hidden="true" />
                  </button>

                  {previewThumbUrl && (
                    <button
                      type="button"
                      className="clickable"
                      onClick={() => {
                        setHighLoaded(false);
                        setPreviewThumbUrl(null);
                      }}
                      style={{
                        position: "absolute",
                        bottom: "12px",
                        left: "12px",
                        zIndex: 4,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "6px 12px",
                        borderRadius: "999px",
                        background: "rgba(29, 26, 28, 0.82)",
                        color: "#fff",
                        fontSize: "12px",
                        fontWeight: 500,
                      }}
                    >
                      <RotateCcw size={12} />
                      <span>Quay về ảnh bìa</span>
                    </button>
                  )}
                </div>

                <div
                  className="detail-thumbs detail-reveal"
                  style={{ "--d": 1 } as React.CSSProperties}
                >
                  {INTERIOR_THUMBS.map((thumb, idx) => {
                    const isSelected = previewThumbUrl === thumb.url;
                    return (
                      <button
                        key={thumb.url}
                        type="button"
                        className="detail-thumb clickable"
                        aria-label={`Xem ${thumb.alt}`}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setHighLoaded(false);
                          setPreviewThumbUrl((prev) => (prev === thumb.url ? null : thumb.url));
                        }}
                        style={
                          isSelected
                            ? {
                                outline: "2.5px solid var(--orange)",
                                outlineOffset: "2px",
                              }
                            : undefined
                        }
                      >
                        <img src={thumb.url} alt={thumb.alt} />
                        {idx === 2 && <div className="detail-thumb-more">+9</div>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Title, Host, About, Booking Card, Rating, Amenities */}
              <div>
                <h1
                  className="detail-title detail-reveal"
                  style={{ "--d": 1 } as React.CSSProperties}
                >
                  {stay.name}
                </h1>

                <div
                  className="detail-host detail-reveal"
                  style={{ "--d": 2 } as React.CSSProperties}
                >
                  <span>Chủ nhà:</span>
                  <img src={HOST_AVATAR} alt="Ploy Sirikul" />
                  <strong>Ploy Sirikul</strong>
                  <span>· {stay.area}</span>
                </div>

                <h2
                  className="detail-subhead detail-reveal"
                  style={{ "--d": 3 } as React.CSSProperties}
                >
                  Về {stay.name}
                </h2>

                <p
                  className="detail-about detail-reveal"
                  style={{ "--d": 3 } as React.CSSProperties}
                >
                  {stay.about}
                </p>

                <div
                  className="detail-reveal"
                  style={{
                    "--d": 4,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginTop: "14px",
                  } as React.CSSProperties}
                >
                  {stay.highlights.map((item) => (
                    <span
                      key={item}
                      style={{
                        fontSize: "12px",
                        fontWeight: 500,
                        padding: "5px 12px",
                        borderRadius: "999px",
                        background: "var(--peach-end)",
                        color: "var(--ink)",
                        border: "1px solid rgba(29,26,28,0.08)",
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>

                {/* Booking Card */}
                <div
                  className="booking-card detail-reveal"
                  style={{ "--d": 4 } as React.CSSProperties}
                >
                  <div className="booking-price">
                    {formatPrice(stay.priceUsd)}
                    <span>/đêm</span>
                  </div>

                  <div className="booking-dates">
                    <div className="booking-date-cell">
                      <div className="booking-date-label">Nhận phòng</div>
                      <div className="booking-date-val">{checkInLabel}</div>
                    </div>
                    <div className="booking-date-cell">
                      <div className="booking-date-label">Trả phòng</div>
                      <div className="booking-date-val">{checkOutLabel}</div>
                    </div>
                  </div>

                  <div className="booking-guests">
                    <div>
                      <div className="booking-guests-label">Khách</div>
                      <div className="booking-guests-sub">{detailGuests} khách</div>
                    </div>
                    <div className="stepper">
                      <button
                        type="button"
                        className="stepper-btn clickable"
                        aria-label="Giảm số khách"
                        disabled={detailGuests <= 1}
                        onClick={() => setDetailGuests((g) => Math.max(1, g - 1))}
                      >
                        −
                      </button>
                      <span className="stepper-val">{detailGuests}</span>
                      <button
                        type="button"
                        className="stepper-btn clickable"
                        aria-label="Tăng số khách"
                        disabled={detailGuests >= 12}
                        onClick={() => setDetailGuests((g) => Math.min(12, g + 1))}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {!isBooked && (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "10px",
                        marginTop: "14px",
                      }}
                    >
                      <input
                        type="text"
                        className="form-input clickable"
                        placeholder="Họ tên liên hệ (tuỳ chọn)"
                        aria-label="Họ tên liên hệ"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        style={{ padding: "9px 12px", fontSize: "13px" }}
                      />
                      <input
                        type="tel"
                        className="form-input clickable"
                        placeholder="Số điện thoại (tuỳ chọn)"
                        aria-label="Số điện thoại liên hệ"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        style={{ padding: "9px 12px", fontSize: "13px" }}
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    className={`book-now-btn clickable ${isBooked ? "is-booked" : ""}`}
                    onClick={handleBookNow}
                  >
                    {isBooked ? "Đã Đặt ✓" : "Đặt Ngay"}
                  </button>
                </div>

                {/* Rating Row */}
                <div
                  className="rating-row detail-reveal"
                  style={{ "--d": 5 } as React.CSSProperties}
                >
                  <div className="rating-left">
                    <div className="rating-score-line">
                      <span className="rating-score">4.8</span>
                      <span className="rating-reviews">
                        ({stay.reviewsCount + (isRated ? 1 : 0)} đánh giá)
                      </span>
                    </div>
                    <div className="stars-red" aria-label="5 sao">
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <Star key={idx} />
                      ))}
                    </div>
                  </div>

                  <div className="reviewer-avatars">
                    {AVATARS.map((avatar, idx) => (
                      <img key={avatar} src={avatar} alt={`Khách đánh giá ${idx + 1}`} />
                    ))}
                  </div>

                  <button
                    type="button"
                    className={`rate-now-btn clickable ${isRated ? "is-rated" : ""}`}
                    onClick={() => markRated(stay.id)}
                  >
                    {isRated ? "Đã Đánh Giá ★" : "Đánh Giá Ngay"}
                  </button>
                </div>

                {/* Amenities 3x2 */}
                <h3
                  className="detail-subhead detail-reveal"
                  style={{ "--d": 6 } as React.CSSProperties}
                >
                  Tiện Nghi
                </h3>

                <div
                  className="amenities-grid detail-reveal"
                  style={{ "--d": 6 } as React.CSSProperties}
                >
                  {AMENITIES.map((amenity) => {
                    const Icon = amenity.icon;
                    return (
                      <div key={amenity.label} className="amenity-item">
                        <Icon strokeWidth={1.6} aria-hidden="true" />
                        <span>{amenity.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Similar Properties */}
            <section
              className="similar-section detail-reveal"
              style={{ "--d": 7 } as React.CSSProperties}
              aria-labelledby="similar-stays-heading"
            >
              <h2 id="similar-stays-heading" className="section-title">
                Khách Sạn Tương Tự Tại Bangkok
              </h2>
              <div className="similar-grid">
                {similarStays.map((simStay) => (
                  <StayCard key={simStay.id} stay={simStay} />
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Floating Shared-Element Photo Flight Clone */}
      {flightSession && (
        <div
          ref={flightCloneRef}
          className="flight-clone"
          aria-hidden="true"
          style={{
            left: `${flightSession.initialRect.left}px`,
            top: `${flightSession.initialRect.top}px`,
            width: `${flightSession.initialRect.width}px`,
            height: `${flightSession.initialRect.height}px`,
            borderRadius: "12px",
          }}
        >
          <img src={flightSession.photo700} alt={flightSession.alt} />
        </div>
      )}
    </>
  );
}
