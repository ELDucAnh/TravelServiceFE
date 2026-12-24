"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ExternalLink,
  Heart,
  MapPin,
  Plane,
  Share2,
  Star,
  Users,
  X,
} from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import CustomSelect, { CustomSelectOption } from "@/components/CustomSelect";
import NumericStepper from "@/components/NumericStepper";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ComboCard from "@/components/ComboCard";
import BookingDialogs from "@/components/BookingDialogs";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO, formatComboTitle } from "@/data/asiaCombos";
import { COMBO_TYPE_META } from "@/types/combo";

const DETAIL_TABS = [
  { id: "overview", label: "Tổng quan" },
  { id: "itinerary", label: "Lịch trình" },
  { id: "includes", label: "Bao gồm / Không bao gồm" },
  { id: "hotels", label: "Khách sạn" },
];

export default function ComboDetailPage() {
  const params = useParams<{ slug: string }>();
  const {
    publishedCombos,
    destinations,
    formatMoney,
    isComboSaved,
    toggleSaveCombo,
    openRegModal,
    notifyToast,
  } = useComboCms();

  const combo = useMemo(
    () => publishedCombos.find((c) => c.slug === params.slug),
    [publishedCombos, params.slug]
  );

  const destination = useMemo(
    () => destinations.find((d) => d.id === combo?.destinationId),
    [destinations, combo]
  );

  const similarCombos = useMemo(
    () => publishedCombos.filter((c) => c.id !== combo?.id).slice(0, 4),
    [publishedCombos, combo]
  );

  const [selectedDate, setSelectedDate] = useState<string>(combo?.departures[0]?.startDate || "");
  const [adults, setAdults] = useState<number>(Math.max(combo?.minPax || 2, 2));
  const [children, setChildren] = useState<number>(0);
  const [infants, setInfants] = useState<number>(0);
  const [openDayIdx, setOpenDayIdx] = useState<number | null>(0);
  const [openMapIdx, setOpenMapIdx] = useState<number | null>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  if (!combo) {
    return (
      <>
        <CustomCursor />
        <Navbar />
        <main className="page-peach-header">
          <p>Combo hiện không còn mở bán hoặc đã tạm ẩn.</p>
          <Link href="/combo" className="see-all-btn see-all-btn--white clickable" style={{ display: "inline-block", marginTop: "14px" }}>
            Xem các combo khác
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  const displayTitle = formatComboTitle(combo.title);
  const saved = isComboSaved(combo.id);
  const activeDep = combo.departures.find((d) => d.startDate === selectedDate) || combo.departures[0];
  const adultPrice = activeDep ? activeDep.priceAdult : combo.priceFrom;
  const childPrice = activeDep ? activeDep.priceChild : Math.round(combo.priceFrom * 0.8);
  const estimatedTotal = adults * adultPrice + children * childPrice;
  const galleryPhotos = Array.from(new Set([combo.coverImage, ...combo.gallery].filter(Boolean)));

  // Live capacity validation against active departure seatsLeft and combo limits
  const totalMainGuests = adults + children;
  const maxAllowedForDate = activeDep ? Math.min(combo.maxPax, activeDep.seatsLeft) : combo.maxPax;
  const isOverSeats = Boolean(activeDep && totalMainGuests > activeDep.seatsLeft);
  const isOverMaxPax = totalMainGuests > combo.maxPax;
  const isBelowMinPax = totalMainGuests < combo.minPax;
  const isInvalidInfants = infants > adults;
  const hasPaxError = !activeDep || isOverSeats || isOverMaxPax || isBelowMinPax || isInvalidInfants;

  const departureOptions: CustomSelectOption[] = combo.departures.map((d) => ({
    value: d.startDate,
    label: d.startDate,
  }));

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    notifyToast("Đã sao chép liên kết combo để chia sẻ!");
  };

  return (
    <>
      <CustomCursor />
      <Navbar />

      <main>
        <div className="page-peach-header">
          <nav className="detail-breadcrumb" aria-label="Breadcrumb">
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <Link href="/combo" className="crumb-link clickable">Combo Châu Á</Link>
            {destination && (
              <>
                <span className="crumb-sep">›</span>
                <Link href={`/diem-den/${destination.slug}`} className="crumb-link clickable">
                  {destination.name}
                </Link>
              </>
            )}
            <span className="crumb-sep">›</span>
            <span className="crumb-current">{displayTitle}</span>
          </nav>

          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "18px", flexWrap: "wrap" }}>
            <div style={{ maxWidth: "780px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    padding: "4px 12px",
                    borderRadius: "999px",
                    background: "#fff",
                    color: "var(--ink)",
                  }}
                >
                  {COMBO_TYPE_META[combo.type].label}
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    padding: "4px 12px",
                    borderRadius: "999px",
                    background: "var(--orange)",
                    color: "#fff",
                  }}
                >
                  {combo.days} Ngày {combo.nights} Đêm
                </span>
                <span style={{ fontSize: "13px", color: "var(--muted)", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <MapPin size={14} /> {destination ? `${destination.name}, ${destination.country}` : "Châu Á"}
                </span>
                <span style={{ fontSize: "13px", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <Star size={14} fill="var(--star-yellow)" stroke="var(--star-yellow)" />
                  {combo.rating.toFixed(1)} ({combo.reviewsCount} đánh giá)
                </span>
              </div>

              <h1 className="detail-title">{displayTitle}</h1>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                className="see-all-btn see-all-btn--white clickable"
                style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}
                onClick={() => toggleSaveCombo(combo.id)}
              >
                <Heart
                  size={15}
                  fill={saved ? "var(--heart-red)" : "none"}
                  stroke={saved ? "var(--heart-red)" : "currentColor"}
                />
                <span>{saved ? "Đã lưu combo" : "Lưu combo"}</span>
              </button>
              <button
                type="button"
                className="see-all-btn see-all-btn--white clickable"
                style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}
                onClick={handleShare}
              >
                <Share2 size={15} />
                <span>Chia sẻ</span>
              </button>
            </div>
          </div>

          {/* Gallery 1 large + 4 small */}
          <div className="combo-gallery-grid" style={galleryPhotos.length === 1 ? { gridTemplateColumns: "1fr" } : undefined}>
            <button
              type="button"
              className="combo-gallery-item combo-gallery-item--main clickable"
              onClick={() => setLightboxImg(galleryPhotos[0])}
            >
              <TravelPhoto
                sizes="(max-width: 768px) 100vw, 60vw"
                fetchPriority="high"
                src={galleryPhotos[0] || HERO_FALLBACK_PHOTO}
                alt={displayTitle}
              />
            </button>
            <div className="combo-gallery-side" style={galleryPhotos.length === 1 ? { display: "none" } : undefined}>
              {galleryPhotos.slice(1, 5).map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  className="combo-gallery-item clickable"
                  onClick={() => setLightboxImg(imgUrl)}
                >
                  <TravelPhoto
                    sizes="(max-width: 768px) 45vw, 320px"
                    src={imgUrl || HERO_FALLBACK_PHOTO}
                    alt={`${displayTitle} ảnh ${idx + 2}`}
                  />
                </button>
              ))}
            </div>
          </div>
          {galleryPhotos.length > 5 && (
            <button
              type="button"
              className="see-all-btn see-all-btn--white clickable"
              style={{ marginTop: 12 }}
              onClick={() => setLightboxImg(galleryPhotos[0])}
            >
              Xem tất cả {galleryPhotos.length} ảnh
            </button>
          )}
        </div>

        {/* 2-Column Content + Sticky Booking Card */}
        <div className="combo-catalog-wrap">
          <div className="detail-layout">
            {/* Left Content */}
            <div>
              {/* Clean transparent pill navigation without white backdrop box */}
              <nav className="detail-sticky-tabs" aria-label="Mục lục chi tiết">
                {DETAIL_TABS.map((t) => (
                  <a key={t.id} href={`#${t.id}`} className="filter-pill clickable">
                    {t.label}
                  </a>
                ))}
              </nav>

              <section id="overview" style={{ marginBottom: "34px", scrollMarginTop: "110px" }}>
                <h2 className="detail-subhead" style={{ marginTop: 0 }}>Tổng Quan Combo Trọn Gói</h2>
                <p className="detail-about">{combo.summary}</p>
                <p className="detail-about" style={{ marginTop: "10px" }}>
                  <strong>Khởi hành từ:</strong> {combo.departureCities.join(" · ")} &nbsp;|&nbsp;{" "}
                  <strong>Quy mô:</strong> {combo.minPax} – {combo.maxPax} khách
                </p>

                <div
                  className="admin-card"
                  style={{ display: "flex", alignItems: "center", gap: "14px", background: "#fffaf6", marginTop: "16px" }}
                >
                  <div className="included-icon"><Plane size={20} /></div>
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)" }}>
                      Tiêu chuẩn bay khứ hồi đi kèm trong Combo
                    </div>
                    <div style={{ fontSize: "14.5px", color: "var(--ink)", lineHeight: 1.55, marginTop: "2px" }}>
                      {combo.flightInfo} (Đã gộp trọn gói trong giá combo, không tách đặt vé lẻ)
                    </div>
                  </div>
                </div>
              </section>

              <section id="itinerary" style={{ marginBottom: "34px", scrollMarginTop: "110px" }}>
                <h2 className="detail-subhead">Lịch Trình Chi Tiết Từng Ngày</h2>
                <div className="faq-list" style={{ marginTop: "14px" }}>
                  {combo.itinerary.map((day, idx) => {
                    const isOpen = openDayIdx === idx;
                    const dayPhoto = day.image || galleryPhotos[idx % galleryPhotos.length] || HERO_FALLBACK_PHOTO;
                    return (
                      <div key={day.day} className="faq-item">
                        <button
                          type="button"
                          className="faq-trigger clickable"
                          onClick={() => setOpenDayIdx(isOpen ? null : idx)}
                        >
                          <span>
                            <strong style={{ color: "var(--orange)", marginRight: "8px" }}>{day.day}:</strong>
                            {day.title}
                          </span>
                          <ChevronDown
                            size={17}
                            style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .25s ease", flexShrink: 0 }}
                          />
                        </button>
                        {isOpen && (
                          <div className="faq-body">
                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "minmax(150px, 210px) 1fr",
                                gap: "16px",
                                alignItems: "start",
                              }}
                              className="detail-layout"
                            >
                              <button
                                type="button"
                                className="clickable"
                                onClick={() => setLightboxImg(dayPhoto)}
                                style={{
                                  borderRadius: "12px",
                                  overflow: "hidden",
                                  aspectRatio: "4 / 3",
                                  width: "100%",
                                  padding: 0,
                                  border: "1px solid rgba(29,26,28,0.08)",
                                }}
                              >
                                <TravelPhoto
                                  sizes="240px"
                                  src={dayPhoto}
                                  alt={`${day.day} - ${day.title}`}
                                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                              </button>
                              <div>
                                <p style={{ lineHeight: 1.65 }}>{day.detail}</p>
                                {day.highlights && day.highlights.length > 0 && (
                                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "10px" }}>
                                    {day.highlights.map((hl) => (
                                      <span
                                        key={hl}
                                        style={{
                                          fontSize: "11.5px",
                                          fontWeight: 600,
                                          padding: "3px 10px",
                                          borderRadius: "999px",
                                          background: "#fdf2ea",
                                          color: "var(--orange)",
                                        }}
                                      >
                                        • {hl}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                <div style={{ marginTop: "10px", fontSize: "12.5px", fontWeight: 600, color: "var(--ink)" }}>
                                  Bữa ăn bao gồm: {day.meals}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section id="includes" style={{ marginBottom: "34px", scrollMarginTop: "110px" }}>
                <h2 className="detail-subhead">Bao Gồm &amp; Không Bao Gồm</h2>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }} className="detail-layout">
                  <div className="admin-card">
                    <div style={{ fontWeight: 700, color: "#197a4f", marginBottom: "10px" }}>
                      ✓ Combo đã bao gồm
                    </div>
                    <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px", lineHeight: 1.5 }}>
                      {combo.includes.map((inc) => (
                        <li key={inc} style={{ display: "flex", gap: "8px" }}>
                          <Check size={16} style={{ color: "#197a4f", flexShrink: 0, marginTop: "2px" }} />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="admin-card">
                    <div style={{ fontWeight: 700, color: "#c93b47", marginBottom: "10px" }}>
                      ✕ Không bao gồm
                    </div>
                    <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px", lineHeight: 1.5, color: "var(--muted)" }}>
                      {combo.excludes.map((exc) => (
                        <li key={exc} style={{ display: "flex", gap: "8px" }}>
                          <X size={16} style={{ color: "#c93b47", flexShrink: 0, marginTop: "2px" }} />
                          <span>{exc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              <section id="hotels" style={{ marginBottom: "34px", scrollMarginTop: "110px" }}>
                <h2 className="detail-subhead">Khách Sạn Đi Kèm Trong Combo</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {combo.hotels.map((h, hIdx) => {
                    const queryStr = encodeURIComponent(`${h.name}, ${h.area}`);
                    const mapLink = h.mapUrl?.trim() || `https://www.google.com/maps/search/?api=1&query=${queryStr}`;
                    const embedSrc = `https://maps.google.com/maps?q=${queryStr}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
                    const mapShown = openMapIdx === hIdx;
                    return (
                      <div key={h.name} className="admin-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                        <div style={{ display: "flex", gap: "16px", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
                          <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
                            <TravelPhoto
                              sizes="160px"
                              src={h.image || HERO_FALLBACK_PHOTO}
                              alt={h.name}
                              style={{ width: "114px", height: "88px", borderRadius: "12px", objectFit: "cover", flexShrink: 0 }}
                            />
                            <div>
                              <div style={{ fontSize: "16px", fontWeight: 700 }}>{h.name} ({h.stars}★)</div>
                              <div style={{ fontSize: "13px", color: "var(--muted)", marginTop: "2px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                <MapPin size={13} /> {h.area}
                              </div>
                              <div style={{ fontSize: "13px", color: "var(--orange)", fontWeight: 600, marginTop: "4px" }}>{h.note}</div>
                            </div>
                          </div>

                          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className={`filter-pill clickable${mapShown ? " is-active" : ""}`}
                              onClick={() => setOpenMapIdx(mapShown ? null : hIdx)}
                              style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
                            >
                              <MapPin size={13} /> {mapShown ? "Ẩn bản đồ" : "Xem vị trí bản đồ"}
                            </button>
                            <a
                              href={mapLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="see-all-btn see-all-btn--white clickable"
                              style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "6px 14px", fontSize: "12.5px" }}
                            >
                              <span>Mở Google Maps</span>
                              <ExternalLink size={13} />
                            </a>
                          </div>
                        </div>

                        {mapShown && (
                          <div style={{ borderRadius: "14px", overflow: "hidden", border: "1px solid rgba(29,26,28,0.1)", height: "240px", background: "#f7eee8" }}>
                            <iframe
                              title={`Bản đồ ${h.name}`}
                              src={embedSrc}
                              style={{ width: "100%", height: "100%", border: 0 }}
                              loading="lazy"
                              referrerPolicy="no-referrer-when-downgrade"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right Sticky Registration Summary Card */}
            <aside style={{ position: "sticky", top: "96px" }}>
              <div className="booking-card" style={{ marginTop: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap" }}>
                  <div className="booking-price">
                    {formatMoney(adultPrice)} <span>/ khách</span>
                  </div>
                  <span style={{ fontSize: "13px", color: "var(--light-muted)", textDecoration: "line-through" }}>
                    {formatMoney(combo.originalPrice)}
                  </span>
                </div>

                <div className="form-group" style={{ marginTop: "16px" }}>
                  <label className="form-label" htmlFor="detail-dep-date">Chọn ngày khởi hành</label>
                  <CustomSelect
                    id="detail-dep-date"
                    ariaLabel="Chọn ngày khởi hành"
                    value={activeDep?.startDate || ""}
                    options={departureOptions}
                    onChange={setSelectedDate}
                  />
                  {activeDep && (
                    <div
                      style={{
                        marginTop: "8px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12.5px",
                        fontWeight: 600,
                        padding: "4px 10px",
                        borderRadius: "999px",
                        background: activeDep.seatsLeft <= 4 ? "rgba(255,77,94,0.12)" : "rgba(35,155,102,0.12)",
                        color: activeDep.seatsLeft <= 4 ? "#c72d3d" : "#197a4f",
                      }}
                    >
                      <Users size={13} />
                      <span>Còn {activeDep.seatsLeft} chỗ trống · Gói {combo.minPax}–{combo.maxPax} khách</span>
                    </div>
                  )}
                </div>

                {/* Adults */}
                <div className="booking-guests">
                  <div>
                    <div className="booking-guests-label">Người lớn</div>
                    <div className="booking-guests-sub">{formatMoney(adultPrice)} / khách</div>
                  </div>
                  <NumericStepper
                    ariaLabel="Số người lớn"
                    value={adults}
                    min={1}
                    max={200}
                    incDisabled={totalMainGuests >= maxAllowedForDate}
                    onChange={setAdults}
                  />
                </div>

                {/* Children */}
                <div className="booking-guests">
                  <div>
                    <div className="booking-guests-label">Trẻ em (2–11 tuổi)</div>
                    <div className="booking-guests-sub">{formatMoney(childPrice)} / bé</div>
                  </div>
                  <NumericStepper
                    ariaLabel="Số trẻ em"
                    value={children}
                    min={0}
                    max={100}
                    incDisabled={totalMainGuests >= maxAllowedForDate}
                    onChange={setChildren}
                  />
                </div>

                {/* Infants */}
                <div className="booking-guests">
                  <div>
                    <div className="booking-guests-label">Em bé (&lt;2 tuổi)</div>
                    <div className="booking-guests-sub">Tư vấn phụ thu riêng</div>
                  </div>
                  <NumericStepper
                    ariaLabel="Số em bé"
                    value={infants}
                    min={0}
                    max={50}
                    incDisabled={infants >= adults}
                    onChange={setInfants}
                  />
                </div>

                {hasPaxError && (
                  <div
                    role="alert"
                    style={{
                      marginTop: "12px",
                      padding: "10px 12px",
                      borderRadius: "12px",
                      background: "rgba(255, 77, 94, 0.1)",
                      color: "#c72d3d",
                      fontSize: "12.5px",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "7px",
                      lineHeight: 1.45,
                    }}
                  >
                    <AlertCircle size={15} style={{ flexShrink: 0, marginTop: "2px" }} />
                    <span>
                      {isOverSeats && activeDep
                        ? `Tổng số khách (${totalMainGuests}) vượt quá ${activeDep.seatsLeft} chỗ còn trống của ngày này.`
                        : isOverMaxPax
                          ? `Gói này nhận tối đa ${combo.maxPax} khách. Nhóm đông hơn vui lòng xem mục Theo đoàn.`
                          : isBelowMinPax
                            ? `Gói này yêu cầu tối thiểu ${combo.minPax} khách.`
                            : isInvalidInfants
                              ? "Mỗi em bé (<2 tuổi) cần có ít nhất 1 người lớn đi kèm."
                              : "Ngày khởi hành hiện không khả dụng."}
                    </span>
                  </div>
                )}

                <div style={{ marginTop: "18px", paddingTop: "14px", borderTop: "1px solid rgba(29,26,28,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "13.5px", color: "var(--muted)" }}>Ước tính trọn gói:</span>
                  <strong style={{ fontSize: "20px", color: "var(--ink)" }}>{formatMoney(estimatedTotal)}</strong>
                </div>

                <button
                  type="button"
                  className="book-now-btn clickable"
                  disabled={hasPaxError}
                  style={hasPaxError ? { opacity: 0.55, cursor: "not-allowed" } : undefined}
                  onClick={() => openRegModal(combo, activeDep?.startDate, { adults, children, infants })}
                >
                  {!activeDep
                    ? "Chưa có lịch còn chỗ"
                    : hasPaxError
                      ? "Kiểm tra số lượng khách"
                      : "Đăng Ký Giữ Chỗ"}
                </button>

                <button
                  type="button"
                  className="btn-dark clickable"
                  style={{ marginTop: "10px", background: saved ? "#1d1a1c" : "#f5ece6", color: saved ? "#fff" : "var(--ink)" }}
                  onClick={() => toggleSaveCombo(combo.id)}
                >
                  {saved ? "✓ Đã lưu vào tài khoản" : "🤍 Lưu Combo để xem lại"}
                </button>

                <p style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "12px", textAlign: "center", lineHeight: 1.5 }}>
                  Chỉ điền thông tin &amp; giữ chỗ — chưa thanh toán online. Tư vấn viên gọi xác nhận sau 15 phút.
                </p>
              </div>
            </aside>
          </div>

          {/* Similar Combos */}
          <section className="similar-section">
            <h2 className="section-title">Combo Châu Á Tương Tự</h2>
            <div className="similar-grid" style={{ marginTop: "22px" }}>
              {similarCombos.map((sim) => (
                <ComboCard key={sim.id} combo={sim} />
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Lightbox Popup */}
      {lightboxImg && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
        >
          <div style={{ position: "relative", maxWidth: "min(920px, 94vw)", maxHeight: "88vh" }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close clickable"
              onClick={() => setLightboxImg(null)}
            >
              <X size={18} />
            </button>
            <TravelPhoto
              sizes="(max-width: 960px) 94vw, 920px"
              fetchPriority="high"
              src={lightboxImg}
              alt="Xem ảnh lớn"
              style={{ width: "100%", maxHeight: "75vh", borderRadius: "18px", objectFit: "contain", background: "#111" }}
            />
            {galleryPhotos.length > 1 && (
              <div style={{ display: "flex", gap: 20, justifyContent: "center", padding: 12, background: "#211e1d", color: "white", borderRadius: "0 0 18px 18px" }}>
                <button
                  type="button"
                  className="clickable"
                  onClick={() =>
                    setLightboxImg(
                      galleryPhotos[(Math.max(0, galleryPhotos.indexOf(lightboxImg)) + galleryPhotos.length - 1) % galleryPhotos.length]
                    )
                  }
                >
                  ← Ảnh trước
                </button>
                <span aria-live="polite">
                  {Math.max(1, galleryPhotos.indexOf(lightboxImg) + 1)} / {galleryPhotos.length}
                </span>
                <button
                  type="button"
                  className="clickable"
                  onClick={() =>
                    setLightboxImg(
                      galleryPhotos[(Math.max(0, galleryPhotos.indexOf(lightboxImg)) + 1) % galleryPhotos.length]
                    )
                  }
                >
                  Ảnh sau →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <SiteFooter />
      <BookingDialogs />
    </>
  );
}
