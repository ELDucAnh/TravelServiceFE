"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Heart, MapPin, Star } from "lucide-react";
import { STAYS } from "@/data/krungData";
import { useKrung } from "@/context/KrungContext";
import { StayProperty } from "@/types/krung";

const DISTRICT_FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "riverside", label: "Ven sông Chao Phraya" },
  { key: "silom", label: "Silom & Sathorn" },
  { key: "sukhumvit", label: "Sukhumvit" },
  { key: "bangna", label: "Bang Na" },
];

interface StayCardProps {
  stay: StayProperty;
}

export function StayCard({ stay }: StayCardProps) {
  const { formatPrice, likedIds, toggleLike, openDetail } = useKrung();
  const isLiked = likedIds.includes(stay.id);

  const handleOpen = (cardEl: HTMLElement) => {
    const rect = cardEl.getBoundingClientRect();
    openDetail(stay, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    });
  };

  return (
    <article
      className="stay-card clickable"
      role="button"
      tabIndex={0}
      aria-label={`Xem chi tiết ${stay.name} tại ${stay.area}`}
      onClick={(e) => handleOpen(e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen(e.currentTarget);
        }
      }}
    >
      <img
        className="stay-card-img"
        src={stay.photo700}
        alt={`${stay.name} — ${stay.area}`}
        loading="lazy"
      />
      <div className="stay-card-grad" aria-hidden="true" />

      <div className="price-pill">
        {formatPrice(stay.priceUsd)}
        <span>/đêm</span>
      </div>

      <button
        type="button"
        className={`heart-btn clickable ${isLiked ? "is-liked" : ""}`}
        aria-label={isLiked ? `Bỏ lưu ${stay.name}` : `Lưu ${stay.name}`}
        aria-pressed={isLiked}
        onClick={(e) => {
          e.stopPropagation();
          toggleLike(stay.id);
        }}
      >
        <Heart aria-hidden="true" />
      </button>

      <div className="stay-card-meta">
        <div className="stay-card-name">{stay.name}</div>
        <div className="stay-card-loc">
          <MapPin size={12} strokeWidth={2} aria-hidden="true" />
          <span>{stay.area}</span>
        </div>
        <div className="stay-card-rating">
          <span className="stars-yellow" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((idx) => (
              <Star key={idx} />
            ))}
          </span>
          <span>{stay.rating}</span>
        </div>
      </div>
    </article>
  );
}

export default function StaysSection() {
  const { districtFilter, setDistrictFilter, sortMode, setSortMode, likedIds } = useKrung();
  const [showLikedOnly, setShowLikedOnly] = useState(false);
  const [inViewIds, setInViewIds] = useState<number[]>([]);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const filteredStays = useMemo(() => {
    let list = STAYS.filter((stay) => {
      if (showLikedOnly && !likedIds.includes(stay.id)) return false;
      if (districtFilter !== "all" && stay.districtKey !== districtFilter) return false;
      return true;
    });

    if (sortMode === "price-asc") {
      list = [...list].sort((a, b) => a.priceUsd - b.priceUsd);
    } else if (sortMode === "price-desc") {
      list = [...list].sort((a, b) => b.priceUsd - a.priceUsd);
    }

    return list;
  }, [districtFilter, sortMode, showLikedOnly, likedIds]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const slots = Array.from(grid.querySelectorAll<HTMLElement>(".card-slot"));
    if (slots.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const newlyVisible: number[] = [];
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idAttr = entry.target.getAttribute("data-stay-id");
            if (idAttr) newlyVisible.push(Number(idAttr));
            observer.unobserve(entry.target);
          }
        });
        if (newlyVisible.length > 0) {
          setInViewIds((prev) => {
            const next = new Set(prev);
            newlyVisible.forEach((id) => next.add(id));
            return Array.from(next);
          });
        }
      },
      { threshold: 0.12 }
    );

    slots.forEach((slot) => observer.observe(slot));
    return () => observer.disconnect();
  }, [filteredStays]);

  const handleToggleSavedView = () => {
    setShowLikedOnly((prev) => !prev);
  };

  return (
    <section id="stays" className="stays" aria-labelledby="stays-heading">
      <div className="stays-header">
        <div>
          <h2 id="stays-heading" className="section-title">
            Khách Sạn &amp; Lưu Trú Bangkok Đề Xuất
          </h2>
          <p className="section-sub">
            Từ khách sạn boutique trung tâm đến biệt thự ven sông Bangkok — giá cuối minh bạch, đặt
            phòng lẻ hoặc gộp Combo cùng vé máy bay để tiết kiệm đến 15%.
          </p>
        </div>

        <button
          type="button"
          className={`see-all-btn clickable ${showLikedOnly ? "is-active" : ""}`}
          onClick={handleToggleSavedView}
          aria-pressed={showLikedOnly}
        >
          {showLikedOnly
            ? "Xem Tất Cả"
            : likedIds.length > 0
              ? `Đã Lưu (${likedIds.length})`
              : "Đã Lưu"}
        </button>
      </div>

      <div className="filter-strip">
        <div className="filter-pills" role="group" aria-label="Lọc theo khu vực Bangkok">
          {DISTRICT_FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`filter-pill clickable ${districtFilter === item.key ? "is-active" : ""}`}
              onClick={() => setDistrictFilter(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <select
          className="sort-select clickable"
          aria-label="Sắp xếp điểm lưu trú"
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value as "featured" | "price-asc" | "price-desc")}
        >
          <option value="featured">Nổi bật</option>
          <option value="price-asc">Giá tăng dần</option>
          <option value="price-desc">Giá giảm dần</option>
        </select>
      </div>

      {filteredStays.length === 0 ? (
        <div
          style={{
            background: "rgba(255,255,255,0.78)",
            borderRadius: "18px",
            padding: "40px 24px",
            textAlign: "center",
            border: "1px solid rgba(29,26,28,0.06)",
          }}
        >
          <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
            {showLikedOnly
              ? "Bạn chưa lưu điểm lưu trú nào trong bộ lọc này."
              : "Không có điểm lưu trú nào phù hợp với bộ lọc hiện tại."}
          </p>
          <button
            type="button"
            className="see-all-btn clickable"
            onClick={() => {
              setShowLikedOnly(false);
              setDistrictFilter("all");
            }}
          >
            Xem Tất Cả
          </button>
        </div>
      ) : (
        <div ref={gridRef} className="stays-grid">
          {filteredStays.map((stay, idx) => {
            const isInView = inViewIds.includes(stay.id);
            return (
              <div
                key={stay.id}
                data-stay-id={stay.id}
                className={`card-slot ${isInView ? "is-inview" : ""}`}
                style={{ "--cd": `${(idx % 4) * 90}ms` } as React.CSSProperties}
              >
                <StayCard stay={stay} />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
