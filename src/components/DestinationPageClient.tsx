"use client";
import { DestinationGallery } from "./PhotoViewer";
import VisitGuide from "./VisitGuide";
import { TravelPhoto } from "@/components/TravelPhoto";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Compass,
  Heart,
  MapPin,
  RotateCcw,
  Sun,
} from "lucide-react";
import PlaceActions from "./PlaceActions";
import { useKrung } from "@/context/KrungContext";
import { Destination } from "@/types/krung";

export default function DestinationPageClient({
  destination,
  similarDestinations,
}: {
  destination: Destination;
  similarDestinations: Destination[];
}) {
  const { destinations, likedIds, toggleLike, openConsultModal } = useKrung();

  // Keep counts synced with client engagement state
  const liveDest = destinations.find((d) => d.id === destination.id) || destination;
  const isLiked = likedIds.includes(liveDest.id);
  const [selectedGalleryUrl, setSelectedGalleryUrl] = useState<string | null>(null);

  const displayedPhoto = selectedGalleryUrl || liveDest.photo1400;

  return (
    <main className="dat-cho-main">
      {/* Breadcrumb */}
      <nav className="detail-breadcrumb" style={{ marginBottom: "22px" }} aria-label="Điều hướng">
        <Link href="/" className="crumb-link clickable">
          Trang chủ
        </Link>
        <span className="crumb-sep" aria-hidden="true">
          ›
        </span>
        <span className="crumb-link">{liveDest.categoryLabel}</span>
        <span className="crumb-sep" aria-hidden="true">
          ›
        </span>
        <span className="crumb-current">
          {liveDest.name}, {liveDest.area}
        </span>

        <Link
          href="/#destinations"
          className="crumb-link clickable"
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
          <span>Tất cả điểm đến</span>
        </Link>
      </nav>

      {/* Main layout */}
      <div className="detail-layout">
        <div>
          <div className="detail-main-photo is-landed">
            <TravelPhoto sizes="(max-width: 960px) 100vw, 960px" fetchPriority="high" src={displayedPhoto} alt={liveDest.name} style={{ opacity: 1 }} />
            <button
              type="button"
              className={`heart-btn clickable ${isLiked ? "is-liked" : ""}`}
              aria-label={isLiked ? `Bỏ lưu ${liveDest.name}` : `Lưu ${liveDest.name}`}
              aria-pressed={isLiked}
              onClick={() => void toggleLike(liveDest.id)}
            >
              <Heart aria-hidden="true" />
            </button>

            <DestinationGallery key={liveDest.id} place={liveDest} selected={selectedGalleryUrl}/>
                  {selectedGalleryUrl && (
              <button
                type="button"
                className="clickable"
                onClick={() => setSelectedGalleryUrl(null)}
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
                <span>Quay về ảnh chính</span>
              </button>
            )}
          </div>

          {liveDest.gallery.length > 0 && (
            <div className="detail-thumbs">
              {liveDest.gallery.slice(0, 3).map((thumb) => {
                const active = selectedGalleryUrl === thumb.url;
                return (
                  <button
                    key={thumb.url}
                    type="button"
                    className="detail-thumb clickable"
                    onClick={() =>
                      setSelectedGalleryUrl((prev) => (prev === thumb.url ? null : thumb.url))
                    }
                    style={
                      active
                        ? { outline: "2.5px solid var(--orange)", outlineOffset: "2px" }
                        : undefined
                    }
                  >
                    <TravelPhoto sizes="96px" src={thumb.url} alt={thumb.alt} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <h1 className="detail-title">{liveDest.name}</h1>

          <div className="detail-host">
            <MapPin size={15} style={{ color: "var(--orange)" }} />
            <strong>{liveDest.area}</strong>
            <span>· {liveDest.categoryLabel}</span>
          </div>

          <p
            style={{
              marginTop: "14px",
              fontSize: "15.5px",
              fontWeight: 500,
              color: "var(--ink)",
              lineHeight: 1.55,
            }}
          >
            {liveDest.tagline}
          </p>

          <h2 className="detail-subhead">Câu Chuyện &amp; Góc Nhìn Bản Địa</h2>
          <p className="detail-about">{liveDest.about}</p>

          {liveDest.highlights.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "16px" }}>
              {liveDest.highlights.map((item) => (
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
          )}

          {/* Editorial Info Card */}
          <div className="booking-card">
            <div className="booking-price" style={{ fontSize: "20px" }}>
              Thông Tin Tham Quan
            </div>
            <div className="booking-dates">
              <div className="booking-date-cell">
                <div className="booking-date-label">Thời điểm đẹp nhất</div>
                <div className="booking-date-val" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Sun size={14} style={{ color: "var(--orange)" }} />
                  <span>{liveDest.bestTime}</span>
                </div>
              </div>
              <div className="booking-date-cell">
                <div className="booking-date-label">Thời lượng gợi ý</div>
                <div className="booking-date-val" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Clock size={14} style={{ color: "var(--orange)" }} />
                  <span>{liveDest.durationSuggest}</span>
                </div>
              </div>
            </div>

            <VisitGuide place={liveDest} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "18px" }}>
              <button
                type="button"
                className={`book-now-btn clickable ${isLiked ? "is-booked" : ""}`}
                style={{ marginTop: 0 }}
                onClick={() => void toggleLike(liveDest.id)}
              >
                {isLiked ? "Đã lưu ✓" : "Lưu yêu thích"}
              </button>
              <button
                type="button"
                className="btn-dark clickable"
                style={{ height: "46px" }}
                onClick={() => openConsultModal(`Gợi ý lịch trình ghé ${liveDest.name}`, {type:"destination"})}
              >
                Tư vấn lịch trình
              </button>
            </div>
          </div>

          <PlaceActions place={liveDest}/>
          {liveDest.tips.length > 0 && (
            <>
              <h3 className="detail-subhead">Mẹo Di Chuyển &amp; Trải Nghiệm</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" }}>
                {liveDest.tips.map((tip) => (
                  <div key={tip} className="amenity-item">
                    <Compass size={16} style={{ color: "var(--orange)" }} />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Similar Destinations */}
      {similarDestinations.length > 0 && (
        <section className="similar-section">
          <h2 className="section-title">Khám Phá Thêm Tại Bangkok</h2>
          <div className="similar-grid">
            {similarDestinations.map((sim) => (
              <Link key={sim.id} href={`/diem-den/${sim.slug}`} className="stay-card clickable">
                <TravelPhoto
                  className="stay-card-img"
                  src={sim.photo700}
                  alt={sim.name}
                  loading="lazy"
                />
                <div className="stay-card-grad" aria-hidden="true" />
                <div className="price-pill" style={{ fontSize: "11.5px", padding: "5px 11px" }}>
                  {sim.categoryLabel}
                </div>
                <div className="stay-card-meta">
                  <div className="stay-card-name">{sim.name}</div>
                  <div className="stay-card-loc">
                    <MapPin size={12} />
                    <span>{sim.area}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
