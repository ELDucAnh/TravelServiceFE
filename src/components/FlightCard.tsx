"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Check,
  ChevronDown,
  Heart,
  Info,
  Luggage,
  Plane,
  RefreshCw,
  ShieldCheck,
  Star,
  Utensils,
} from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { formatDuration } from "@/data/flightsData";
import {
  CABIN_CLASS_META,
  CabinClass,
  FlightItem,
  FlightSegment,
  TRIP_TYPE_META,
} from "@/types/flight";

interface FlightCardProps {
  flight: FlightItem;
  selectedCabin?: CabinClass;
  departDate?: string;
  returnDate?: string;
  adults?: number;
  childrenCount?: number;
}

function LegRow({ label, seg, stops }: { label: string; seg: FlightSegment; stops: number }) {
  return (
    <div className="flight-leg-row">
      <div>
        <div className="flight-leg-tag">{label}</div>
        <div style={{ fontSize: "11px", color: "var(--light-muted)", marginTop: "2px" }}>
          {seg.flightNumber}
        </div>
      </div>

      <div>
        <div className="flight-time">{seg.departTime}</div>
        <div className="flight-airport">
          {seg.departAirport}
          {seg.terminalDepart ? ` · ${seg.terminalDepart}` : ""}
        </div>
      </div>

      <div className="flight-timeline">
        <span className="flight-duration">{formatDuration(seg.durationMinutes)}</span>
        <div className="flight-line">
          <span className="flight-line-dot" />
        </div>
        <span className={`flight-stops-label${stops > 0 ? " is-stop" : ""}`}>
          {stops === 0
            ? "Bay thẳng"
            : `1 điểm dừng (${seg.layoverAirport || "Nối chuyến"})`}
        </span>
      </div>

      <div style={{ textAlign: "right" }}>
        <div className="flight-time">
          {seg.arriveTime}
          {seg.nextDayArrival && (
            <sup style={{ fontSize: "10.5px", color: "var(--orange)", marginLeft: "2px" }}>+1</sup>
          )}
        </div>
        <div className="flight-airport">
          {seg.arriveAirport}
          {seg.terminalArrive ? ` · ${seg.terminalArrive}` : ""}
        </div>
      </div>
    </div>
  );
}

export default function FlightCard({
  flight,
  selectedCabin = "ECONOMY",
  departDate,
  returnDate,
  adults = 1,
  childrenCount = 0,
}: FlightCardProps) {
  const { formatMoney, isFlightSaved, toggleSaveFlight, openFlightModal } = useComboCms();
  const [expanded, setExpanded] = useState(false);

  const saved = isFlightSaved(flight.id);
  const activePrice = flight.cabinPrices[selectedCabin] || flight.cabinPrices.ECONOMY;
  const cabinMeta = CABIN_CLASS_META[selectedCabin];

  return (
    <article className="flight-card">
      <div className="flight-card-main">
        {/* Left: Airline + Route Legs + Perks */}
        <div>
          <div className="flight-airline-row">
            <div className="flight-airline-badge">
              <span
                className="flight-airline-code"
                style={{ background: flight.airlineColor || "#1d1a1c" }}
              >
                {flight.airlineCode}
              </span>
              <div>
                <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--ink)" }}>
                  {flight.airline}
                </div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <span>{flight.outbound.aircraft}</span>
                  <span>·</span>
                  <span>{TRIP_TYPE_META[flight.tripType].label}</span>
                  <span>·</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "3px", color: "var(--ink)", fontWeight: 600 }}>
                    <Star size={12} fill="var(--star-yellow)" stroke="var(--star-yellow)" />
                    {flight.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  padding: "4px 10px",
                  borderRadius: "999px",
                  background: cabinMeta.badgeBg,
                  color: cabinMeta.badgeColor,
                }}
              >
                {cabinMeta.shortLabel}
              </span>
              <button
                type="button"
                className={`flight-save-btn clickable${saved ? " is-saved" : ""}`}
                aria-label={saved ? `Bỏ lưu chuyến bay ${flight.code}` : `Lưu chuyến bay ${flight.code}`}
                aria-pressed={saved}
                onClick={() => toggleSaveFlight(flight.id)}
              >
                <Heart size={16} fill={saved ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          <div className="flight-legs">
            <LegRow label="Chiều đi" seg={flight.outbound} stops={flight.stops} />
            {flight.tripType === "ROUND_TRIP" && flight.inbound && (
              <LegRow label="Chiều về" seg={flight.inbound} stops={flight.stops} />
            )}
          </div>

          <div className="flight-card-perks">
            <span className="flight-perk-pill">
              <Briefcase size={13} /> {flight.baggageCarryOn}
            </span>
            <span className="flight-perk-pill">
              <Luggage size={13} /> {flight.baggageChecked}
            </span>
            {flight.mealIncluded && (
              <span className="flight-perk-pill">
                <Utensils size={13} /> Có suất ăn
              </span>
            )}
            {flight.refundable && (
              <span className="flight-perk-pill" style={{ background: "rgba(35,155,102,0.1)", color: "#197a4f" }}>
                <ShieldCheck size={13} /> Hỗ trợ hoàn vé
              </span>
            )}
            {flight.changeable && (
              <span className="flight-perk-pill">
                <RefreshCw size={13} /> Cho phép đổi ngày
              </span>
            )}
          </div>
        </div>

        {/* Right: Price & Action */}
        <div className="flight-card-aside">
          <span
            style={{
              fontSize: "11.5px",
              fontWeight: 700,
              padding: "3px 10px",
              borderRadius: "999px",
              background: flight.seatsLeft <= 6 ? "rgba(255,77,94,0.12)" : "rgba(243,148,25,0.14)",
              color: flight.seatsLeft <= 6 ? "#c72d3d" : "#b86807",
            }}
          >
            {flight.departureDates[0]?.split("-").reverse().join("/")} · Còn {flight.seatsLeft} ghế
          </span>

          <div>
            {selectedCabin === "ECONOMY" && flight.originalPrice > activePrice && (
              <div className="flight-price-orig">{formatMoney(flight.originalPrice)}</div>
            )}
            <div className="flight-price-main">{formatMoney(activePrice)}</div>
            <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "2px" }}>
              / khách · đã gồm thuế phí
            </div>
          </div>

          <button
            type="button"
            className="btn-primary clickable"
            style={{ height: "42px", fontSize: "13.5px", marginTop: "4px" }}
            onClick={() =>
              openFlightModal(flight, {
                cabinClass: selectedCabin,
                departDate: departDate || flight.departureDates[0],
                returnDate,
                adults,
                children: childrenCount,
              })
            }
          >
            Giữ Chỗ Ngay
          </button>

          <button
            type="button"
            className="clickable"
            onClick={() => setExpanded((v) => !v)}
            style={{
              fontSize: "12.5px",
              fontWeight: 600,
              color: "var(--muted)",
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              marginTop: "2px",
            }}
          >
            <Info size={13} />
            <span>{expanded ? "Thu gọn điều kiện vé" : "Chi tiết & điều kiện vé"}</span>
            <ChevronDown
              size={14}
              style={{
                transform: expanded ? "rotate(180deg)" : "none",
                transition: "transform .22s ease",
              }}
            />
          </button>
        </div>
      </div>

      {/* Expandable Details & Fare Rules */}
      {expanded && (
        <div className="flight-card-expand">
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)", marginBottom: "8px" }}>
              Điều kiện giá vé &amp; Dịch vụ đi kèm
            </div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", color: "var(--muted)", lineHeight: 1.5 }}>
              {flight.fareRules.map((rule) => (
                <li key={rule} style={{ display: "flex", gap: "7px", alignItems: "flex-start" }}>
                  <Check size={14} style={{ color: "#197a4f", flexShrink: 0, marginTop: "3px" }} />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)", marginBottom: "8px" }}>
              So sánh giá các hạng ghế
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
              {(["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS"] as CabinClass[]).map((cab) => (
                <div
                  key={cab}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    background: cab === selectedCabin ? "#fff3e8" : "#fff",
                    border: "1px solid rgba(29,26,28,0.07)",
                    fontSize: "13px",
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: cab === selectedCabin ? 700 : 500 }}>
                    <Plane size={13} style={{ color: "var(--orange)" }} />
                    {CABIN_CLASS_META[cab].label}
                  </span>
                  <strong>{formatMoney(flight.cabinPrices[cab])}</strong>
                </div>
              ))}
            </div>
            {flight.outbound.layoverCity && (
              <div style={{ marginTop: "10px", fontSize: "12px", color: "#b86807", fontWeight: 600 }}>
                Quá cảnh tại {flight.outbound.layoverCity} ({formatDuration(flight.outbound.layoverMinutes || 90)}) — hành lý chuyển thẳng.
              </div>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
