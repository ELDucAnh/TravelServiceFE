"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React from "react";
import Link from "next/link";
import { Calendar, Heart, MapPin, Star } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO, formatComboTitle } from "@/data/asiaCombos";
import { COMBO_TYPE_META, ComboPackage } from "@/types/combo";

interface ComboCardProps {
  combo: ComboPackage;
}

function formatDateShort(iso?: string): string {
  if (!iso) return "Linh hoạt";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

export default function ComboCard({ combo }: ComboCardProps) {
  const { destinations, formatMoney, isComboSaved, toggleSaveCombo } = useComboCms();
  const saved = isComboSaved(combo.id);
  const dest = destinations.find((d) => d.id === combo.destinationId);
  const typeMeta = COMBO_TYPE_META[combo.type];
  const nextDep = combo.departures[0];

  const displayTitle = formatComboTitle(combo.title);

  return (
    <article className="stay-card clickable" style={{ position: "relative" }}>
      <Link
        href={`/combo/${combo.slug}`}
        className="place-preview clickable"
        aria-label={`Xem chi tiết ${displayTitle}`}
      >
        <TravelPhoto sizes="(max-width: 640px) 88vw, 360px"
          src={combo.coverImage || HERO_FALLBACK_PHOTO}
          alt={displayTitle}
          className="stay-card-img"
          loading="lazy"
        />
        <div className="stay-card-grad" aria-hidden="true" />
      </Link>

      {/* Price Pill */}
      <div className="price-pill" style={{ pointerEvents: "none" }}>
        Từ {formatMoney(combo.priceFrom)}
        <span>/khách</span>
      </div>

      {/* Save Button */}
      <button
        type="button"
        className={`heart-btn clickable ${saved ? "is-liked" : ""}`}
        aria-label={saved ? `Bỏ lưu ${displayTitle}` : `Lưu ${displayTitle}`}
        aria-pressed={saved}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleSaveCombo(combo.id);
        }}
      >
        <Heart aria-hidden="true" />
      </button>

      {/* Card Bottom Meta */}
      <Link href={`/combo/${combo.slug}`} className="stay-card-meta clickable">
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px", flexWrap: "wrap" }}>
          <span
            style={{
              fontSize: "10.5px",
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.92)",
              color: "#1d1a1c",
            }}
          >
            {typeMeta.shortLabel}
          </span>
          <span
            style={{
              fontSize: "10.5px",
              fontWeight: 600,
              padding: "2px 8px",
              borderRadius: "999px",
              background: "rgba(243,148,25,0.9)",
              color: "#fff",
            }}
          >
            {combo.days}N{combo.nights}Đ
          </span>
        </div>

        <span className="stay-card-name">{displayTitle}</span>

        <div className="stay-card-loc">
          <MapPin size={12} strokeWidth={2} aria-hidden="true" />
          <span>{dest ? `${dest.name}, ${dest.country}` : "Châu Á"}</span>
        </div>

        <div
          className="stay-card-rating"
          style={{ justifyContent: "space-between", width: "100%", marginTop: "6px" }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <span className="stars-yellow" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((idx) => (
                <Star key={idx} />
              ))}
            </span>
            <span>{combo.rating.toFixed(1)}</span>
          </span>

          {nextDep && (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "11px",
                fontWeight: 500,
                color: "rgba(255,255,255,0.88)",
              }}
            >
              <Calendar size={11} aria-hidden="true" />
              KH {formatDateShort(nextDep.startDate)}
            </span>
          )}
        </div>
      </Link>
    </article>
  );
}
