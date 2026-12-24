"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Check,
  ChevronDown,
  Heart,
  MapPin,
  Plane,
  Share2,
  Star,
  X,
} from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ComboCard from "@/components/ComboCard";
import BookingDialogs from "@/components/BookingDialogs";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";
import { formatDuration } from "@/data/flightsData";
import { COMBO_TYPE_META } from "@/types/combo";

const DETAIL_TABS = [
  { id: "overview", label: "Tổng quan" },
  { id: "itinerary", label: "Lịch trình" },
  { id: "includes", label: "Bao gồm / Không bao gồm" },
  { id: "hotels", label: "Khách sạn" },
  { id: "flights", label: "Chuyến bay" },
  { id: "departures", label: "Lịch khởi hành" },
];

export default function ComboDetailPage() {
  const params = useParams<{ slug: string }>();
  const {
    publishedCombos,
    publishedFlights,
    destinations,
    formatMoney,
    isComboSaved,
    toggleSaveCombo,
    openRegModal,
    openFlightModal,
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
    () =>
      publishedCombos
        .filter((c) => c.id !== combo?.id)
        .slice(0, 4),
    [publishedCombos, combo]
  );

  const matchingFlights = useMemo(
    () =>
      publishedFlights
        .filter((f) => f.destinationId === combo?.destinationId)
        .slice(0, 2),
    [publishedFlights, combo]
  );

  const [selectedDate, setSelectedDate] = useState<string>(combo?.departures[0]?.startDate || "");
  const [adults, setAdults] = useState<number>(Math.max(combo?.minPax || 2, 2));
  const [children, setChildren] = useState<number>(0);
  const [infants, setInfants] = useState<number>(0);
  const [openDayIdx, setOpenDayIdx] = useState<number | null>(0);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  if (!combo) return <main className="page-peach-header">Combo không còn mở bán. <Link href="/combo">Xem các combo khác</Link></main>;

  const saved = isComboSaved(combo.id);
  const activeDep = combo.departures.find((d) => d.startDate === selectedDate) || combo.departures[0];
  const adultPrice = activeDep ? activeDep.priceAdult : combo.priceFrom;
  const childPrice = activeDep ? activeDep.priceChild : Math.round(combo.priceFrom * 0.8);
  const estimatedTotal = adults * adultPrice + children * childPrice;
  const galleryPhotos = Array.from(new Set([combo.coverImage, ...combo.gallery].filter(Boolean)));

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
            <span className="crumb-current">{combo.title}</span>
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

              <h1 className="detail-title">{combo.title}</h1>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                className="see-all-btn clickable"
                style={{ background: "#fff", display: "inline-flex", alignItems: "center", gap: "7px" }}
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
                className="see-all-btn clickable"
                style={{ background: "#fff", display: "inline-flex", alignItems: "center", gap: "7px" }}
                onClick={handleShare}
              >
                <Share2 size={15} />
                <span>Chia sẻ</span>
              </button>
            </div>
          </div>

          {/* Gallery 1 large + 4 small */}
          <div className="combo-gallery-grid" style={galleryPhotos.length===1?{gridTemplateColumns:"1fr"}:undefined}>
            <button
              type="button"
              className="combo-gallery-item combo-gallery-item--main clickable"
              onClick={() => setLightboxImg(galleryPhotos[0])}
            >
              <TravelPhoto sizes="(max-width: 768px) 100vw, 60vw" fetchPriority="high"
                src={galleryPhotos[0] || HERO_FALLBACK_PHOTO}
                alt={combo.title}
              />
            </button>
            <div className="combo-gallery-side" style={galleryPhotos.length===1?{display:"none"}:undefined}>
              {galleryPhotos.slice(1, 5).map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  className="combo-gallery-item clickable"
                  onClick={() => setLightboxImg(imgUrl)}
                >
                  <TravelPhoto sizes="(max-width: 768px) 45vw, 320px"
                    src={imgUrl || HERO_FALLBACK_PHOTO}
                    alt={`${combo.title} ảnh ${idx + 2}`}
                  />
                </button>
              ))}
            </div>
          </div>
          {galleryPhotos.length>5 && <button type="button" className="see-all-btn clickable" style={{marginTop:12}} onClick={()=>setLightboxImg(galleryPhotos[0])}>Xem tất cả {galleryPhotos.length} ảnh</button>}
        </div>

        {/* 2-Column Content + Sticky Booking Card */}
        <div className="combo-catalog-wrap">
          <div className="detail-layout">
            {/* Left Content */}
            <div>
              <nav className="detail-sticky-tabs" aria-label="Mục lục chi tiết">
                {DETAIL_TABS.map((t) => (
                  <a key={t.id} href={`#${t.id}`} className="filter-pill clickable">
                    {t.label}
                  </a>
                ))}
              </nav>

              <section id="overview" style={{ marginBottom: "34px", scrollMarginTop: "140px" }}>
                <h2 className="detail-subhead" style={{ marginTop: 0 }}>Tổng Quan Combo Trọn Gói</h2>
                <p className="detail-about">{combo.summary}</p>
                <p className="detail-about" style={{ marginTop: "10px" }}>
                  <strong>Khởi hành từ:</strong> {combo.departureCities.join(" · ")} &nbsp;|&nbsp;{" "}
                  <strong>Quy mô:</strong> {combo.minPax} – {combo.maxPax} khách
                </p>
              </section>

              <section id="itinerary" style={{ marginBottom: "34px", scrollMarginTop: "140px" }}>
                <h2 className="detail-subhead">Lịch Trình Chi Tiết Từng Ngày</h2>
                <div className="faq-list" style={{ marginTop: "14px" }}>
                  {combo.itinerary.map((day, idx) => {
                    const isOpen = openDayIdx === idx;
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
                            <p>{day.detail}</p>
                            <div style={{ marginTop: "8px", fontSize: "12.5px", fontWeight: 600, color: "var(--ink)" }}>
                              Bữa ăn bao gồm: {day.meals}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section id="includes" style={{ marginBottom: "34px", scrollMarginTop: "140px" }}>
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

              <section id="hotels" style={{ marginBottom: "34px", scrollMarginTop: "140px" }}>
                <h2 className="detail-subhead">Khách Sạn Đi Kèm Trong Combo</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  {combo.hotels.map((h) => (
                    <div key={h.name} className="admin-card" style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
                      <TravelPhoto sizes="160px"
                        src={h.image || HERO_FALLBACK_PHOTO}
                        alt={h.name}
                        style={{ width: "110px", height: "86px", borderRadius: "12px", objectFit: "cover", flexShrink: 0 }}
                      />
                      <div>
                        <div style={{ fontSize: "16px", fontWeight: 700 }}>{h.name} ({h.stars}★)</div>
                        <div style={{ fontSize: "13px", color: "var(--muted)", marginTop: "2px" }}>{h.area}</div>
                        <div style={{ fontSize: "13px", color: "var(--orange)", fontWeight: 600, marginTop: "4px" }}>{h.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section id="flights" style={{ marginBottom: "34px", scrollMarginTop: "140px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginBottom: "12px" }}>
                  <h2 className="detail-subhead" style={{ margin: 0 }}>Thông Tin Chuyến Bay Dự Kiến</h2>
                  <Link
                    href={`/chuyen-bay?dest=${combo.destinationId}`}
                    className="clickable"
                    style={{ fontSize: "13px", fontWeight: 700, color: "var(--orange)" }}
                  >
                    Xem thêm chuyến bay tuyến này →
                  </Link>
                </div>

                <div className="admin-card" style={{ display: "flex", alignItems: "center", gap: "14px", background: "#fffaf6" }}>
                  <div className="included-icon"><Plane size={20} /></div>
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)" }}>
                      Tiêu chuẩn bay đi kèm trong Combo
                    </div>
                    <div style={{ fontSize: "14.5px", color: "var(--ink)", lineHeight: 1.55, marginTop: "2px" }}>
                      {combo.flightInfo}
                    </div>
                  </div>
                </div>

                {matchingFlights.length > 0 && (
                  <div className="combo-flight-grid">
                    {matchingFlights.map((fl) => (
                      <div key={fl.id} className="admin-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span className="flight-airline-code" style={{ width: "30px", height: "30px", fontSize: "11px", background: fl.airlineColor }}>
                              {fl.airlineCode}
                            </span>
                            <div>
                              <div style={{ fontSize: "13.5px", fontWeight: 700 }}>{fl.airline}</div>
                              <div style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>{fl.code} · {fl.outbound.aircraft}</div>
                            </div>
                          </div>
                          <span style={{ fontSize: "11px", fontWeight: 700, color: "#197a4f", background: "rgba(35,155,102,0.12)", padding: "3px 8px", borderRadius: "999px" }}>
                            {fl.stops === 0 ? "Bay thẳng" : "1 điểm dừng"}
                          </span>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: "12px", background: "#fdf9f6" }}>
                          <div>
                            <div style={{ fontSize: "16px", fontWeight: 800 }}>{fl.outbound.departTime}</div>
                            <div style={{ fontSize: "11.5px", color: "var(--muted)" }}>{fl.outbound.departAirport}</div>
                          </div>
                          <div style={{ textAlign: "center", fontSize: "11px", color: "var(--light-muted)" }}>
                            <div>{formatDuration(fl.outbound.durationMinutes)}</div>
                            <div style={{ color: "var(--orange)", fontWeight: 700 }}>Chiều đi</div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontSize: "16px", fontWeight: 800 }}>{fl.outbound.arriveTime}</div>
                            <div style={{ fontSize: "11.5px", color: "var(--muted)" }}>{fl.outbound.arriveAirport}</div>
                          </div>
                        </div>

                        {fl.inbound && (
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", borderRadius: "12px", background: "#fdf9f6" }}>
                            <div>
                              <div style={{ fontSize: "16px", fontWeight: 800 }}>{fl.inbound.departTime}</div>
                              <div style={{ fontSize: "11.5px", color: "var(--muted)" }}>{fl.inbound.departAirport}</div>
                            </div>
                            <div style={{ textAlign: "center", fontSize: "11px", color: "var(--light-muted)" }}>
                              <div>{formatDuration(fl.inbound.durationMinutes)}</div>
                              <div style={{ color: "var(--ink)", fontWeight: 700 }}>Chiều về</div>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <div style={{ fontSize: "16px", fontWeight: 800 }}>{fl.inbound.arriveTime}</div>
                              <div style={{ fontSize: "11.5px", color: "var(--muted)" }}>{fl.inbound.arriveAirport}</div>
                            </div>
                          </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "var(--muted)", marginTop: "2px" }}>
                          <span>{fl.baggageCarryOn} · {fl.baggageChecked}</span>
                          <button
                            type="button"
                            className="clickable"
                            style={{ color: "var(--orange)", fontWeight: 700 }}
                            onClick={() => openFlightModal(fl, { departDate: activeDep?.startDate, adults, children })}
                          >
                            Đặt riêng vé bay →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section id="departures" style={{ marginBottom: "34px", scrollMarginTop: "140px" }}>
                <h2 className="detail-subhead">Bảng Lịch Khởi Hành &amp; Giá</h2>
                <div className="departures-panel">
                  <table className="departures-table">
                    <thead>
                      <tr>
                        <th>Ngày khởi hành</th>
                        <th>Người lớn</th>
                        <th>Trẻ em</th>
                        <th>Tình trạng</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {combo.departures.map((d) => (
                        <tr key={d.id}>
                          <td style={{ fontWeight: 700 }}>{d.startDate}</td>
                          <td style={{ fontWeight: 700 }}>{formatMoney(d.priceAdult)}</td>
                          <td>{formatMoney(d.priceChild)}</td>
                          <td>Còn {d.seatsLeft} chỗ</td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              type="button"
                              className="exp-btn clickable"
                              onClick={() => {
                                setSelectedDate(d.startDate);
                                openRegModal(combo, d.startDate, {adults,children,infants});
                              }}
                            >
                              Chọn ngày này
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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
                  <select
                    id="detail-dep-date"
                    className="form-input clickable"
                    value={activeDep?.startDate || ""}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  >
                    {combo.departures.map((d) => (
                      <option key={d.id} value={d.startDate}>
                        {d.startDate} · Còn {d.seatsLeft} chỗ
                      </option>
                    ))}
                  </select>
                </div>

                <div className="booking-guests">
                  <div>
                    <div className="booking-guests-label">Người lớn</div>
                    <div className="booking-guests-sub">{formatMoney(adultPrice)} / khách</div>
                  </div>
                  <div className="stepper">
                    <button type="button" className="stepper-btn clickable" disabled={adults <= 1} onClick={() => setAdults((v) => Math.max(1, v - 1))}>−</button>
                    <span className="stepper-val">{adults}</span>
                    <button type="button" className="stepper-btn clickable" onClick={() => setAdults((v) => v + 1)}>+</button>
                  </div>
                </div>

                <div className="booking-guests">
                  <div>
                    <div className="booking-guests-label">Trẻ em (2–11 tuổi)</div>
                    <div className="booking-guests-sub">{formatMoney(childPrice)} / bé</div>
                  </div>
                  <div className="stepper">
                    <button type="button" className="stepper-btn clickable" disabled={children <= 0} onClick={() => setChildren((v) => Math.max(0, v - 1))}>−</button>
                    <span className="stepper-val">{children}</span>
                    <button type="button" className="stepper-btn clickable" onClick={() => setChildren((v) => v + 1)}>+</button>
                  </div>
                </div>

                <div className="booking-guests">
                  <div>
                    <div className="booking-guests-label">Em bé (&lt;2 tuổi)</div>
                    <div className="booking-guests-sub">Tư vấn phụ thu riêng</div>
                  </div>
                  <div className="stepper">
                    <button type="button" className="stepper-btn clickable" disabled={infants <= 0} onClick={() => setInfants((v) => Math.max(0, v - 1))}>−</button>
                    <span className="stepper-val">{infants}</span>
                    <button type="button" className="stepper-btn clickable" onClick={() => setInfants((v) => v + 1)}>+</button>
                  </div>
                </div>

                <div style={{ marginTop: "18px", paddingTop: "14px", borderTop: "1px solid rgba(29,26,28,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "13.5px", color: "var(--muted)" }}>Ước tính trọn gói:</span>
                  <strong style={{ fontSize: "20px", color: "var(--ink)" }}>{formatMoney(estimatedTotal)}</strong>
                </div>

                <button
                  type="button"
                  className="book-now-btn clickable"
                  disabled={!activeDep}
                  onClick={() => openRegModal(combo, activeDep?.startDate, {adults,children,infants})}
                >
                  {activeDep?"Đăng Ký Giữ Chỗ":"Chưa có lịch còn chỗ"}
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
            <TravelPhoto sizes="(max-width: 960px) 94vw, 920px" fetchPriority="high"
              src={lightboxImg}
              alt="Xem ảnh lớn"
              style={{ width: "100%", maxHeight: "75vh", borderRadius: "18px", objectFit: "contain", background: "#111" }}
            />
            {galleryPhotos.length>1 && <div style={{display:"flex",gap:20,justifyContent:"center",padding:12,background:"#211e1d",color:"white"}}>
              <button type="button" className="clickable" onClick={()=>setLightboxImg(galleryPhotos[(galleryPhotos.indexOf(lightboxImg)+galleryPhotos.length-1)%galleryPhotos.length])}>← Ảnh trước</button>
              <span aria-live="polite">{galleryPhotos.indexOf(lightboxImg)+1} / {galleryPhotos.length}</span>
              <button type="button" className="clickable" onClick={()=>setLightboxImg(galleryPhotos[(galleryPhotos.indexOf(lightboxImg)+1)%galleryPhotos.length])}>Ảnh sau →</button>
            </div>}
          </div>
        </div>
      )}

      <SiteFooter />
      <BookingDialogs />
    </>
  );
}
