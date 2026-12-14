"use client";
import { DestinationGallery } from "./PhotoViewer";
import VisitGuide from "./VisitGuide";
import { TravelPhoto } from "./TravelPhoto";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Compass,
  Heart,
  MapPin,
  RotateCcw,
  Sparkles,
  Sun,
} from "lucide-react";
import PlaceActions from "./PlaceActions";
import { useKrung } from "@/context/KrungContext";
import { FlightSourceRect } from "@/types/krung";
import { DestinationCard } from "@/components/DestinationsSection";

interface FlightSession {
  key: number;
  photo700: string;
  initialRect: FlightSourceRect;
  alt: string;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function DestinationDetailModal() {
  const {
    destinations,
    activeDetailDestination,
    isDetailOpen,
    flightRect,
    detailRevealKey,
    closeDetail,
    likedIds,
    toggleLike,
    openConsultModal,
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

  useEffect(() => {
    if (!isDetailOpen || !activeDetailDestination) {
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

    if (flightRect && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsRevealed(false);
      setIsLanded(false);
      setFlightSession({
        key: detailRevealKey,
        photo700: activeDetailDestination.photo700,
        initialRect: flightRect,
        alt: activeDetailDestination.name,
      });
    } else {
      setFlightSession(null);
      setIsLanded(true);
      setIsRevealed(true);
    }
  }, [isDetailOpen, activeDetailDestination, flightRect, detailRevealKey]);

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
        clone.style.transform = `translate3d(${left - from.left}px, ${top - from.top}px, 0)`;
        clone.style.width = `${width}px`;
        clone.style.height = `${height}px`;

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

  useEffect(() => {
    if (highImgRef.current && highImgRef.current.complete && highImgRef.current.naturalWidth > 0) {
      setHighLoaded(true);
    }
  }, [activeDetailDestination, previewThumbUrl]);

  const similarDestinations = useMemo(() => {
    if (!activeDetailDestination) return [];
    return destinations.filter((d) => d.id !== activeDetailDestination.id).slice(0, 4);
  }, [activeDetailDestination, destinations]);

  const dest = destinations.find(item=>item.id===activeDetailDestination?.id) ?? activeDetailDestination;
  const isLiked = dest ? likedIds.includes(dest.id) : false;
  const displayedHighUrl = dest ? previewThumbUrl || dest.photo1400 : "";

  return (
    <>
      <div
        id="detailPage" role="dialog" aria-modal="true" aria-label={dest?.name}
        ref={detailPageRef}
        className={`detail-page ${isDetailOpen && dest ? "is-open" : ""} ${
          isDetailOpen && dest && isRevealed ? "is-revealed" : ""
        }`}
        aria-hidden={!isDetailOpen || !dest} inert={!isDetailOpen || !dest}
      >
        {dest && (
          <div className="detail-backdrop-band">
            {/* Breadcrumb */}
            <nav
              className="detail-breadcrumb detail-reveal"
              style={{ "--d": 0 } as React.CSSProperties}
              aria-label="Điều hướng chi tiết điểm đến"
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
              <span className="crumb-link">{dest.categoryLabel}</span>
              <span className="crumb-sep" aria-hidden="true">
                ›
              </span>
              <span className="crumb-current">
                {dest.name}, {dest.area}
              </span>

              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "8px" }}>
                <Link
                  href={`/diem-den/${dest.slug}`}
                  className="crumb-link clickable"
                  onClick={() => closeDetail(false)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "6px 14px",
                    borderRadius: "999px",
                    background: "var(--ink)",
                    color: "#fff",
                    fontSize: "12.5px",
                    fontWeight: 500,
                  }}
                >
                  <span>Trang chi tiết</span>
                  <ArrowUpRight size={14} />
                </Link>
                <button
                  type="button"
                  className="crumb-link clickable"
                  onClick={() => closeDetail(false)}
                  style={{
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
              </div>
            </nav>

            {/* Two-column editorial detail */}
            <div className="detail-layout">
              <div>
                <div
                  ref={mainPhotoRef}
                  className={`detail-main-photo ${isLanded ? "is-landed" : ""}`}
                >
                  <TravelPhoto src={dest.photo700} alt={dest.name} />
                  <img
                    ref={highImgRef}
                    src={displayedHighUrl}
                    alt={
                      previewThumbUrl
                        ? `${dest.name} — ảnh góc nhìn`
                        : `${dest.name} độ phân giải cao`
                    }
                    className={`detail-img-high ${highLoaded ? "is-loaded" : ""}`}
                    onLoad={() => setHighLoaded(true)}
                  />

                  <button
                    type="button"
                    className={`heart-btn clickable ${isLiked ? "is-liked" : ""}`}
                    aria-label={isLiked ? `Bỏ lưu ${dest.name}` : `Lưu ${dest.name}`}
                    aria-pressed={isLiked}
                    onClick={() => void toggleLike(dest.id)}
                  >
                    <Heart aria-hidden="true" />
                  </button>

                  <DestinationGallery key={dest.id} place={dest} selected={previewThumbUrl}/>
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
                      <span>Quay về ảnh chính</span>
                    </button>
                  )}
                </div>

                {dest.gallery.length > 0 && (
                  <div
                    className="detail-thumbs detail-reveal"
                    style={{ "--d": 1 } as React.CSSProperties}
                  >
                    {dest.gallery.slice(0, 3).map((thumb) => {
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
                          <TravelPhoto src={thumb.url} alt={thumb.alt} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Column: Editorial Copy & Discovery Card */}
              <div>
                <h1
                  className="detail-title detail-reveal"
                  style={{ "--d": 1 } as React.CSSProperties}
                >
                  {dest.name}
                </h1>

                <div
                  className="detail-host detail-reveal"
                  style={{ "--d": 2 } as React.CSSProperties}
                >
                  <MapPin size={15} style={{ color: "var(--orange)" }} />
                  <strong>{dest.area}</strong>
                  <span>· {dest.categoryLabel}</span>
                </div>

                <h2
                  className="detail-subhead detail-reveal"
                  style={{ "--d": 3 } as React.CSSProperties}
                >
                  Câu Chuyện &amp; Trải Nghiệm
                </h2>

                <p
                  className="detail-about detail-reveal"
                  style={{ "--d": 3 } as React.CSSProperties}
                >
                  {dest.about}
                </p>

                {dest.highlights.length > 0 && (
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
                    {dest.highlights.map((item) => (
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

                {/* Promotional Discovery Guide Card */}
                <div
                  className="booking-card detail-reveal"
                  style={{ "--d": 4 } as React.CSSProperties}
                >
                  <div className="booking-price" style={{ fontSize: "20px" }}>
                    Gợi Ý Khám Phá Bản Địa
                  </div>

                  <div className="booking-dates">
                    <div className="booking-date-cell">
                      <div className="booking-date-label">Thời điểm đẹp nhất</div>
                      <div className="booking-date-val" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Sun size={14} style={{ color: "var(--orange)" }} />
                        <span>{dest.bestTime}</span>
                      </div>
                    </div>
                    <div className="booking-date-cell">
                      <div className="booking-date-label">Thời lượng gợi ý</div>
                      <div className="booking-date-val" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <Clock size={14} style={{ color: "var(--orange)" }} />
                        <span>{dest.durationSuggest}</span>
                      </div>
                    </div>
                  </div>

                  <VisitGuide place={dest} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "18px" }}>
                    <button
                      type="button"
                      className={`book-now-btn clickable ${isLiked ? "is-booked" : ""}`}
                      style={{ marginTop: 0 }}
                      onClick={() => void toggleLike(dest.id)}
                    >
                      {isLiked ? "Đã lưu ✓" : "Lưu yêu thích"}
                    </button>
                    <button
                      type="button"
                      className="btn-dark clickable"
                      style={{ height: "46px" }}
                      onClick={() => {
                        closeDetail(false);
                        openConsultModal(`Gợi ý lịch trình ghé ${dest.name}`, {type:"destination"});
                      }}
                    >
                      Tư vấn lịch trình
                    </button>
                  </div>
                </div>

                <PlaceActions place={dest}/>
                {/* Local Travel Tips */}
                {dest.tips.length > 0 && (
                  <>
                    <h3
                      className="detail-subhead detail-reveal"
                      style={{ "--d": 6 } as React.CSSProperties}
                    >
                      Mẹo Di Chuyển &amp; Trải Nghiệm
                    </h3>
                    <div
                      className="detail-reveal"
                      style={{
                        "--d": 6,
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                        marginTop: "12px",
                      } as React.CSSProperties}
                    >
                      {dest.tips.map((tip) => (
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
              <section
                className="similar-section detail-reveal"
                style={{ "--d": 7 } as React.CSSProperties}
                aria-labelledby="similar-dests-heading"
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Sparkles size={18} style={{ color: "var(--orange)" }} />
                  <h2 id="similar-dests-heading" className="section-title">
                    Điểm Đến Liên Quan Tại Bangkok
                  </h2>
                </div>
                <div className="similar-grid">
                  {similarDestinations.map((simDest) => (
                    <DestinationCard key={simDest.id} destination={simDest} />
                  ))}
                </div>
              </section>
            )}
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
