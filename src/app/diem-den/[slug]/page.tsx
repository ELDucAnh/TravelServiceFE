"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { useMemo } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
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

export default function DestinationDetailPage() {
  const params = useParams<{ slug: string }>();
  const { destinations: places } = useKrung();
  const place = places.find((item) => item.slug === params.slug);
  const { destinations, publishedCombos, hydrated } = useComboCms();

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

  return (
    <>
      <CustomCursor />
      <Navbar />

      <main>
        <div className="page-peach-header">
          <nav className="detail-breadcrumb" style={{ marginBottom: "14px" }}>
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <Link href="/combo" className="crumb-link clickable">Điểm đến Châu Á</Link>
            <span className="crumb-sep">›</span>
            <span className="crumb-current">{destination.name} ({destination.country})</span>
          </nav>

          <div className="dat-cho-hero-card" style={{ padding: "24px" }}>
            <div>
              <span style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)" }}>
                {destination.country} · Mùa đẹp: {destination.bestSeason}
              </span>
              <h1 className="section-title" style={{ marginTop: "6px" }}>
                Combo Trọn Gói {destination.name}
              </h1>
              <p className="section-sub">{destination.description}</p>
            </div>
            <div style={{ borderRadius: "18px", overflow: "hidden", aspectRatio: "16/10" }}>
              <TravelPhoto sizes="(max-width: 768px) 100vw, 640px" fetchPriority="high"
                src={destination.heroImage || HERO_FALLBACK_PHOTO}
                alt={destination.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>

        <div className="combo-catalog-wrap">
          <div className="stays-header">
            <h2 className="section-title">Các Combo Khởi Hành Tới {destination.name} ({destCombos.length})</h2>
            <Link href="/combo" className="see-all-btn clickable">Xem tất cả điểm đến</Link>
          </div>

          {destCombos.length === 0 ? (
            <div className="dat-cho-empty">
              <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
                Hiện chưa có combo nào cho điểm đến này. Bạn có thể xem thêm các điểm đến Châu Á khác.
              </p>
              <Link href="/combo" className="btn-primary clickable" style={{ display: "inline-flex", alignItems: "center", width: "auto", padding: "0 24px" }}>
                Xem danh sách Combo
              </Link>
            </div>
          ) : (
            <div className="stays-grid">
              {destCombos.map((c) => (
                <ComboCard key={c.id} combo={c} />
              ))}
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
      <BookingDialogs />
    </>
  );
}
