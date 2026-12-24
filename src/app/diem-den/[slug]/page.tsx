"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  Camera,
  CloudSun,
  Compass,
  MapPin,
  ShieldAlert,
  Sparkles,
  Star,
  TrainFront,
  Utensils,
  X,
} from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ComboCard from "@/components/ComboCard";
import BookingDialogs from "@/components/BookingDialogs";
import { useComboCms } from "@/context/ComboCmsContext";
import { useKrung } from "@/context/KrungContext";
import DestinationPageClient from "@/components/DestinationPageClient";
import ConsultationModal from "@/components/ConsultationModal";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";
import { DESTINATION_GUIDES } from "@/data/destinationGuides";

export default function DestinationDetailPage() {
  const params = useParams<{ slug: string }>();
  const { destinations: places } = useKrung();
  const place = places.find((item) => item.slug === params.slug);
  const { destinations, publishedCombos, hydrated } = useComboCms();
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  const destination = useMemo(
    () => destinations.find((d) => d.slug === params.slug),
    [destinations, params.slug]
  );

  const destCombos = useMemo(
    () => publishedCombos.filter((c) => c.destinationId === destination?.id),
    [publishedCombos, destination]
  );

  if (place) {
    return (
      <>
        <CustomCursor />
        <Navbar />
        <DestinationPageClient
          destination={place}
          similarDestinations={places.filter((item) => item.id !== place.id).slice(0, 3)}
        />
        <SiteFooter />
        <ConsultationModal />
      </>
    );
  }

  if (!destination) {
    if (!hydrated) return null;
    notFound();
  }

  const guide = DESTINATION_GUIDES[destination.slug];
  const comboFilterHref = `/combo?dest=${destination.slug}`;
  const galleryPhotos = guide?.gallery?.length
    ? guide.gallery
    : [{ url: destination.heroImage || HERO_FALLBACK_PHOTO, caption: destination.tagline }];

  return (
    <>
      <CustomCursor />
      <Navbar />

      <main>
        {/* Hero Editorial Header */}
        <div className="page-peach-header">
          <nav className="detail-breadcrumb" style={{ marginBottom: "18px" }}>
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <Link href="/combo" className="crumb-link clickable">Điểm đến Châu Á</Link>
            <span className="crumb-sep">›</span>
            <span className="crumb-current">{destination.name} ({destination.country})</span>
          </nav>

          <div className="dest-hero-banner">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    padding: "4px 12px",
                    borderRadius: "999px",
                    background: "var(--orange)",
                    color: "#fff",
                    textTransform: "uppercase",
                  }}
                >
                  {destination.country}
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    padding: "4px 12px",
                    borderRadius: "999px",
                    background: "#fff",
                    color: "var(--ink)",
                  }}
                >
                  Mùa đẹp nhất: {destination.bestSeason}
                </span>
              </div>

              <h1 className="detail-title" style={{ marginBottom: "10px" }}>
                Cẩm Nang Du Lịch {destination.name}
              </h1>
              <p style={{ fontSize: "16px", fontWeight: 500, color: "var(--ink)", lineHeight: 1.55 }}>
                {destination.tagline}
              </p>
              <p className="section-sub" style={{ maxWidth: "none", marginTop: "10px" }}>
                {destination.description}
              </p>

              {guide?.highlightsSummary && (
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px", marginTop: "14px", fontSize: "13.5px", color: "var(--muted)" }}>
                  {guide.highlightsSummary.map((h) => (
                    <li key={h} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Sparkles size={14} style={{ color: "var(--orange)", flexShrink: 0 }} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "22px" }}>
                <Link
                  href={comboFilterHref}
                  className="btn-primary clickable"
                  style={{ width: "auto", padding: "0 24px", display: "inline-flex", alignItems: "center", gap: "8px" }}
                >
                  <span>Tìm hiểu chuyến đi {destination.name}</span>
                  <ArrowRight size={16} />
                </Link>
                <a
                  href="#combos-at-dest"
                  className="see-all-btn see-all-btn--white clickable"
                  style={{ display: "inline-flex", alignItems: "center" }}
                >
                  Xem {destCombos.length} combo đang mở
                </a>
              </div>
            </div>

            <button
              type="button"
              className="clickable"
              onClick={() => setLightboxImg(destination.heroImage || HERO_FALLBACK_PHOTO)}
              style={{
                borderRadius: "22px",
                overflow: "hidden",
                aspectRatio: "16 / 10.5",
                boxShadow: "0 22px 52px rgba(95, 50, 40, .2)",
                width: "100%",
                padding: 0,
              }}
            >
              <TravelPhoto
                sizes="(max-width: 900px) 100vw, 560px"
                fetchPriority="high"
                src={destination.heroImage || HERO_FALLBACK_PHOTO}
                alt={`${destination.name}, ${destination.country}`}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </button>
          </div>
        </div>

        <div className="combo-catalog-wrap" style={{ display: "flex", flexDirection: "column", gap: "42px" }}>
          {/* Photo Gallery Showcase */}
          <section>
            <div className="stays-header">
              <div>
                <h2 className="section-title">Hình Ảnh Đẹp Tại {destination.name}</h2>
                <p className="section-sub">Nhấn vào từng khung hình để phóng to trải nghiệm thực tế tại điểm đến.</p>
              </div>
              <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--muted)", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <Camera size={15} /> {galleryPhotos.length} ảnh tuyển chọn
              </span>
            </div>

            <div className="dest-gallery-mosaic" style={{ marginTop: "18px" }}>
              {galleryPhotos.map((photo, idx) => (
                <button
                  key={`${photo.url}-${idx}`}
                  type="button"
                  className="combo-gallery-item clickable"
                  style={{ aspectRatio: "16 / 10.5" }}
                  onClick={() => setLightboxImg(photo.url)}
                >
                  <TravelPhoto
                    sizes="(max-width: 768px) 100vw, 340px"
                    src={photo.url}
                    alt={photo.caption}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: "auto 0 0 0",
                      padding: "26px 14px 12px",
                      background: "linear-gradient(180deg, transparent 0%, rgba(16,10,12,0.82) 100%)",
                      color: "#fff",
                      fontSize: "12.5px",
                      fontWeight: 500,
                      textAlign: "left",
                    }}
                  >
                    {photo.caption}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Rich Editorial Guide & Practical Info */}
          {guide && (
            <>
              <section>
                <h2 className="section-title">Khám Phá Chi Tiết {destination.name}</h2>
                <div className="admin-card" style={{ marginTop: "16px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px" }}>
                  {guide.introParagraphs.map((para, i) => (
                    <p key={i} style={{ fontSize: "15px", lineHeight: 1.75, color: "var(--muted)" }}>
                      {para}
                    </p>
                  ))}
                </div>

                <div className="styles-grid-4" style={{ marginTop: "20px" }}>
                  <div className="admin-card">
                    <div className="included-icon" style={{ marginBottom: "10px" }}><CloudSun size={19} /></div>
                    <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "6px" }}>Thời tiết &amp; Mùa đẹp</h3>
                    <p style={{ fontSize: "13px", lineHeight: 1.6, color: "var(--muted)" }}>{guide.weatherNote}</p>
                  </div>
                  <div className="admin-card">
                    <div className="included-icon" style={{ marginBottom: "10px" }}><Banknote size={19} /></div>
                    <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "6px" }}>Tiền tệ &amp; Thanh toán</h3>
                    <p style={{ fontSize: "13px", lineHeight: 1.6, color: "var(--muted)" }}>{guide.currencyAndPay}</p>
                  </div>
                  <div className="admin-card">
                    <div className="included-icon" style={{ marginBottom: "10px" }}><TrainFront size={19} /></div>
                    <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "6px" }}>Di chuyển tại chỗ</h3>
                    <p style={{ fontSize: "13px", lineHeight: 1.6, color: "var(--muted)" }}>{guide.transportTip}</p>
                  </div>
                  <div className="admin-card">
                    <div className="included-icon" style={{ marginBottom: "10px" }}><ShieldAlert size={19} /></div>
                    <h3 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "6px" }}>Lưu ý văn hóa</h3>
                    <p style={{ fontSize: "13px", lineHeight: 1.6, color: "var(--muted)" }}>{guide.etiquetteTip}</p>
                  </div>
                </div>
              </section>

              {/* Top Attractions & Local Cuisine */}
              <section style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: "24px", alignItems: "start" }} className="detail-layout">
                <div>
                  <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Compass size={22} style={{ color: "var(--orange)" }} /> Địa Danh Không Thể Bỏ Lỡ
                  </h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "16px" }}>
                    {guide.attractions.map((attr) => (
                      <div key={attr.name} className="admin-card">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--ink)" }}>{attr.name}</h3>
                          <span style={{ fontSize: "11.5px", fontWeight: 600, padding: "3px 10px", borderRadius: "999px", background: "#fdf2ea", color: "var(--orange)" }}>
                            {attr.bestTime}
                          </span>
                        </div>
                        <div style={{ fontSize: "12.5px", color: "var(--light-muted)", marginTop: "4px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                          <MapPin size={12} /> {attr.district}
                        </div>
                        <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "8px", lineHeight: 1.6 }}>
                          {attr.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="section-title" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Utensils size={22} style={{ color: "var(--orange)" }} /> Ẩm Thực Phải Thử
                  </h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "16px" }}>
                    {guide.culinary.map((food) => (
                      <div key={food.dish} className="admin-card" style={{ background: "#fffaf6" }}>
                        <h3 style={{ fontSize: "15.5px", fontWeight: 700, color: "var(--ink)" }}>{food.dish}</h3>
                        <div style={{ fontSize: "12px", fontWeight: 600, color: "var(--orange)", marginTop: "3px" }}>
                          Gợi ý: {food.spot}
                        </div>
                        <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "6px", lineHeight: 1.55 }}>
                          {food.note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Traveler Reviews */}
              <section>
                <div className="stays-header">
                  <div>
                    <h2 className="section-title">Review Thực Tế Từ Du Khách</h2>
                    <p className="section-sub">Chia sẻ và kinh nghiệm chân thực từ những chuyến đi gần đây tới {destination.name}.</p>
                  </div>
                </div>

                <div className="dest-review-grid" style={{ marginTop: "18px" }}>
                  {guide.reviews.map((rev) => (
                    <article key={rev.id} className="admin-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <TravelPhoto
                            sizes="44px"
                            src={rev.avatar}
                            alt={rev.author}
                            style={{ width: "42px", height: "42px", borderRadius: "50%", objectFit: "cover" }}
                          />
                          <div>
                            <div style={{ fontSize: "14px", fontWeight: 700 }}>{rev.author}</div>
                            <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                              {rev.travelType} · {rev.visitedAt}
                            </div>
                          </div>
                        </div>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "13px", fontWeight: 700 }}>
                          <Star size={14} fill="var(--star-yellow)" stroke="var(--star-yellow)" /> {rev.rating.toFixed(1)}
                        </span>
                      </div>

                      <h3 style={{ fontSize: "15.5px", fontWeight: 700, color: "var(--ink)" }}>{rev.title}</h3>
                      <p style={{ fontSize: "13.5px", color: "var(--muted)", lineHeight: 1.65 }}>
                        &ldquo;{rev.comment}&rdquo;
                      </p>

                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "auto" }}>
                        {rev.tags.map((t) => (
                          <span
                            key={t}
                            style={{
                              fontSize: "11.5px",
                              fontWeight: 600,
                              padding: "3px 10px",
                              borderRadius: "999px",
                              background: "#fdf2ea",
                              color: "var(--orange)",
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* Matching Combos + CTA Button linking to /combo?dest=slug */}
          <section id="combos-at-dest" style={{ scrollMarginTop: "100px" }}>
            <div className="stays-header">
              <div>
                <h2 className="section-title">Combo Trọn Gói Tới {destination.name} ({destCombos.length})</h2>
                <p className="section-sub">
                  Đã bao gồm vé bay khứ hồi, khách sạn 4–5★ trung tâm, xe đưa đón và hướng dẫn viên tiếng Việt.
                </p>
              </div>
              <Link
                href={comboFilterHref}
                className="btn-primary clickable"
                style={{ width: "auto", padding: "0 22px", display: "inline-flex", alignItems: "center", gap: "7px" }}
              >
                <span>Tìm hiểu chuyến đi</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            {destCombos.length === 0 ? (
              <div className="dat-cho-empty" style={{ marginTop: "18px" }}>
                <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
                  Hiện chưa có combo mở bán cho điểm đến này. Bạn có thể xem thêm các điểm đến Châu Á khác.
                </p>
                <Link href="/combo" className="btn-primary clickable" style={{ display: "inline-flex", alignItems: "center", width: "auto", padding: "0 24px" }}>
                  Tìm hiểu các chuyến đi khác
                </Link>
              </div>
            ) : (
              <div className="stays-grid" style={{ marginTop: "20px" }}>
                {destCombos.map((c) => (
                  <ComboCard key={c.id} combo={c} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImg(null)}
        >
          <div style={{ position: "relative", maxWidth: "min(920px, 94vw)", maxHeight: "88vh" }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close clickable" onClick={() => setLightboxImg(null)}>
              <X size={18} />
            </button>
            <TravelPhoto
              sizes="(max-width: 960px) 94vw, 920px"
              fetchPriority="high"
              src={lightboxImg}
              alt={destination.name}
              style={{ width: "100%", maxHeight: "75vh", borderRadius: "18px", objectFit: "contain", background: "#111" }}
            />
          </div>
        </div>
      )}

      <SiteFooter />
      <BookingDialogs />
    </>
  );
}
