"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Compass, MapPin, Send, Users } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { COMBO_TYPE_META, ComboType } from "@/types/combo";

type PopoverKey = "dest" | "month" | "type" | "guests" | null;

const MONTHS_OPTIONS = [
  { key: "", label: "Mọi tháng" },
  { key: "2026-12", label: "Tháng 12 / 2026" },
  { key: "2027-01", label: "Tháng 01 / 2027" },
  { key: "2027-02", label: "Tháng 02 / 2027" },
];

const TYPE_OPTIONS: { key: "" | ComboType; label: string }[] = [
  { key: "", label: "Mọi hình thức" },
  { key: "CA_NHAN", label: COMBO_TYPE_META.CA_NHAN.label },
  { key: "GIA_DINH", label: COMBO_TYPE_META.GIA_DINH.label },
  { key: "DOAN", label: COMBO_TYPE_META.DOAN.label },
  { key: "HONEYMOON", label: COMBO_TYPE_META.HONEYMOON.label },
  { key: "CAO_CAP", label: COMBO_TYPE_META.CAO_CAP.label },
];

export default function ComboSearchBar({ isReady = true }: { isReady?: boolean }) {
  const router = useRouter();
  const { destinations } = useComboCms();

  const [openPopover, setOpenPopover] = useState<PopoverKey>(null);
  const [activeField, setActiveField] = useState<PopoverKey>("dest");
  const [destSlug, setDestSlug] = useState<string>("");
  const [month, setMonth] = useState<string>("");
  const [comboType, setComboType] = useState<"" | ComboType>("");
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(0);

  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPopover(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const selectedDest = destinations.find((d) => d.slug === destSlug);
  const selectedMonth = MONTHS_OPTIONS.find((m) => m.key === month) || MONTHS_OPTIONS[0];
  const selectedType = TYPE_OPTIONS.find((t) => t.key === comboType) || TYPE_OPTIONS[0];
  const totalGuests = adults + children;

  const handleSubmit = () => {
    setOpenPopover(null);
    const params = new URLSearchParams();
    if (destSlug) params.set("dest", destSlug);
    if (month) params.set("month", month);
    if (comboType) params.set("type", comboType);
    if (totalGuests > 0) params.set("guests", String(totalGuests));
    const q = params.toString();
    router.push(q ? `/combo?${q}` : "/combo");
  };

  return (
    <div className="search-wrap" ref={wrapRef}>
      <div className={`search-bar${isReady ? " is-ready" : ""}`}>
        {/* Field 1: Destination */}
        <button
          type="button"
          className={`search-field search-field--dest clickable${activeField === "dest" ? " is-active" : ""}`}
          onClick={() => {
            setActiveField("dest");
            setOpenPopover((p) => (p === "dest" ? null : "dest"));
          }}
        >
          <MapPin className="search-field-icon" strokeWidth={1.8} aria-hidden="true" />
          <div className="search-field-text">
            <span className="search-field-label">Điểm đến</span>
            <span className={`search-field-sub${selectedDest ? " has-value" : ""}`}>
              {selectedDest ? `${selectedDest.name}, ${selectedDest.country}` : "Khám phá Châu Á"}
            </span>
          </div>
        </button>

        {/* Field 2: Departure Month */}
        <button
          type="button"
          className={`search-field clickable${activeField === "month" ? " is-active" : ""}`}
          onClick={() => {
            setActiveField("month");
            setOpenPopover((p) => (p === "month" ? null : "month"));
          }}
        >
          <Calendar className="search-field-icon" strokeWidth={1.8} aria-hidden="true" />
          <div className="search-field-text">
            <span className="search-field-label">Khởi hành</span>
            <span className={`search-field-sub${month ? " has-value" : ""}`}>
              {selectedMonth.label}
            </span>
          </div>
        </button>

        {/* Field 3: Combo Type */}
        <button
          type="button"
          className={`search-field clickable${activeField === "type" ? " is-active" : ""}`}
          onClick={() => {
            setActiveField("type");
            setOpenPopover((p) => (p === "type" ? null : "type"));
          }}
        >
          <Compass className="search-field-icon" strokeWidth={1.8} aria-hidden="true" />
          <div className="search-field-text">
            <span className="search-field-label">Hình thức</span>
            <span className={`search-field-sub${comboType ? " has-value" : ""}`}>
              {selectedType.label}
            </span>
          </div>
        </button>

        {/* Field 4: Guests */}
        <button
          type="button"
          className={`search-field clickable${activeField === "guests" ? " is-active" : ""}`}
          onClick={() => {
            setActiveField("guests");
            setOpenPopover((p) => (p === "guests" ? null : "guests"));
          }}
        >
          <Users className="search-field-icon" strokeWidth={1.8} aria-hidden="true" />
          <div className="search-field-text">
            <span className="search-field-label">Số khách</span>
            <span className="search-field-sub has-value">
              {adults} người lớn{children > 0 ? `, ${children} trẻ em` : ""}
            </span>
          </div>
        </button>

        {/* Send Button */}
        <button
          type="button"
          className="search-send clickable"
          onClick={handleSubmit}
          aria-label="Tìm combo trọn gói phù hợp"
        >
          <Send size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Destination Popover */}
      <div className={`popover popover--dest${openPopover === "dest" ? " is-open" : ""}`}>
        <button
          type="button"
          className={`dest-opt clickable${destSlug === "" ? " is-selected" : ""}`}
          onClick={() => {
            setDestSlug("");
            setOpenPopover("month");
            setActiveField("month");
          }}
        >
          <span>Tất cả điểm đến Châu Á</span>
        </button>
        {destinations.map((d) => (
          <button
            key={d.id}
            type="button"
            className={`dest-opt clickable${destSlug === d.slug ? " is-selected" : ""}`}
            onClick={() => {
              setDestSlug(d.slug);
              setOpenPopover("month");
              setActiveField("month");
            }}
          >
            <span>{d.name}</span>
            <span style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>{d.country}</span>
          </button>
        ))}
      </div>

      {/* Month Popover */}
      <div
        className={`popover popover--cal${openPopover === "month" ? " is-open" : ""}`}
        style={{ width: "260px" }}
      >
        {MONTHS_OPTIONS.map((m) => (
          <button
            key={m.key || "all"}
            type="button"
            className={`dest-opt clickable${month === m.key ? " is-selected" : ""}`}
            onClick={() => {
              setMonth(m.key);
              setOpenPopover("type");
              setActiveField("type");
            }}
          >
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {/* Combo Type Popover */}
      <div
        className={`popover${openPopover === "type" ? " is-open" : ""}`}
        style={{ left: "50%", width: "270px" }}
      >
        {TYPE_OPTIONS.map((t) => (
          <button
            key={t.key || "all"}
            type="button"
            className={`dest-opt clickable${comboType === t.key ? " is-selected" : ""}`}
            onClick={() => {
              setComboType(t.key);
              setOpenPopover("guests");
              setActiveField("guests");
            }}
          >
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Guests Stepper Popover */}
      <div className={`popover popover--guests${openPopover === "guests" ? " is-open" : ""}`}>
        <div className="guest-row">
          <div>
            <div className="guest-title">Người lớn</div>
            <div className="guest-sub">Từ 12 tuổi trở lên</div>
          </div>
          <div className="stepper">
            <button
              type="button"
              className="stepper-btn clickable"
              disabled={adults <= 1}
              onClick={() => setAdults((v) => Math.max(1, v - 1))}
            >
              −
            </button>
            <span className="stepper-val">{adults}</span>
            <button
              type="button"
              className="stepper-btn clickable"
              disabled={adults >= 50}
              onClick={() => setAdults((v) => Math.min(50, v + 1))}
            >
              +
            </button>
          </div>
        </div>
        <div className="guest-row">
          <div>
            <div className="guest-title">Trẻ em</div>
            <div className="guest-sub">2 – 11 tuổi</div>
          </div>
          <div className="stepper">
            <button
              type="button"
              className="stepper-btn clickable"
              disabled={children <= 0}
              onClick={() => setChildren((v) => Math.max(0, v - 1))}
            >
              −
            </button>
            <span className="stepper-val">{children}</span>
            <button
              type="button"
              className="stepper-btn clickable"
              disabled={children >= 20}
              onClick={() => setChildren((v) => Math.min(20, v + 1))}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
