"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Filter, Heart, LayoutGrid, List, MapPin, RotateCcw, Star, X } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import CustomSelect, { CustomSelectOption } from "@/components/CustomSelect";
import NumericStepper from "@/components/NumericStepper";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ComboCard from "@/components/ComboCard";
import BookingDialogs from "@/components/BookingDialogs";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO, formatComboTitle } from "@/data/asiaCombos";
import { COMBO_TYPE_META, ComboType } from "@/types/combo";

const COMBO_TYPES: ComboType[] = ["CA_NHAN", "GIA_DINH", "DOAN", "HONEYMOON", "CAO_CAP"];

const MONTH_OPTIONS: CustomSelectOption[] = [
  { value: "", label: "Mọi tháng" },
  { value: "2026-12", label: "Tháng 12 / 2026" },
  { value: "2027-01", label: "Tháng 01 / 2027" },
  { value: "2027-02", label: "Tháng 02 / 2027" },
  { value: "2027-03", label: "Tháng 03 / 2027" },
];

const SORT_OPTIONS: CustomSelectOption[] = [
  { value: "featured", label: "Nổi bật nhất" },
  { value: "price-asc", label: "Giá từ thấp đến cao" },
  { value: "price-desc", label: "Giá từ cao đến thấp" },
  { value: "date", label: "Khởi hành sớm nhất" },
];

function ComboCatalogContent() {
  const searchParams = useSearchParams();
  const {
    publishedCombos,
    destinations,
    formatMoney,
    isComboSaved,
    toggleSaveCombo,
    openRegModal,
  } = useComboCms();

  const initialDaysParam = searchParams.get("days");
  const parsedDays = initialDaysParam ? Number.parseInt(initialDaysParam, 10) : 0;

  const [selectedDest, setSelectedDest] = useState<string>(searchParams.get("dest") || "");
  const [selectedType, setSelectedType] = useState<string>(searchParams.get("type") || "");
  const [daysFilter, setDaysFilter] = useState<number>(Number.isFinite(parsedDays) && parsedDays > 0 ? parsedDays : 0);
  const [nightsFilter, setNightsFilter] = useState<number>(
    Number.isFinite(parsedDays) && parsedDays > 0 ? Math.max(0, parsedDays - 1) : 0
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(searchParams.get("month") || "");
  const [maxPriceM, setMaxPriceM] = useState<number>(40); // Million VND
  const [minStars, setMinStars] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "date">("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const destOptions: CustomSelectOption[] = useMemo(
    () => [
      { value: "", label: "Tất cả điểm đến Châu Á" },
      ...destinations.map((d) => ({
        value: d.slug,
        label: `${d.name} (${d.country})`,
      })),
    ],
    [destinations]
  );

  const resetAll = () => {
    setSelectedDest("");
    setSelectedType("");
    setDaysFilter(0);
    setNightsFilter(0);
    setSelectedMonth("");
    setMaxPriceM(40);
    setMinStars(0);
    setSortBy("featured");
  };

  const updateDays = (nextDays: number) => {
    const clamped = Math.max(0, Math.min(15, nextDays));
    setDaysFilter(clamped);
    setNightsFilter(clamped > 0 ? Math.max(0, clamped - 1) : 0);
  };

  const updateNights = (nextNights: number) => {
    const clamped = Math.max(0, Math.min(14, nextNights));
    setNightsFilter(clamped);
    if (clamped > 0 && daysFilter === 0) {
      setDaysFilter(clamped + 1);
    }
  };

  const filtered = useMemo(() => {
    let list = publishedCombos.filter((c) => {
      if (selectedDest) {
        const dest = destinations.find((d) => d.id === c.destinationId);
        if (!dest || (dest.slug !== selectedDest && dest.id !== selectedDest)) return false;
      }
      if (selectedType && c.type !== selectedType) return false;
      if (daysFilter > 0 && c.days !== daysFilter) return false;
      if (nightsFilter > 0 && c.nights !== nightsFilter) return false;
      if (selectedMonth) {
        const hasMonth = c.departures.some((d) => d.startDate.startsWith(selectedMonth));
        if (!hasMonth) return false;
      }
      if (c.priceFrom > maxPriceM * 1_000_000) return false;
      if (minStars > 0) {
        const hasStars = c.hotels.some((h) => h.stars >= minStars);
        if (!hasStars) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") list = [...list].sort((a, b) => a.priceFrom - b.priceFrom);
    else if (sortBy === "price-desc") list = [...list].sort((a, b) => b.priceFrom - a.priceFrom);
    else if (sortBy === "date") {
      list = [...list].sort((a, b) =>
        (a.departures[0]?.startDate || "9999").localeCompare(b.departures[0]?.startDate || "9999")
      );
    } else {
      list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }, [
    publishedCombos,
    destinations,
    selectedDest,
    selectedType,
    daysFilter,
    nightsFilter,
    selectedMonth,
    maxPriceM,
    minStars,
    sortBy,
  ]);

  const filterPanelBody = (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "14px", borderBottom: "1px solid rgba(29,26,28,0.08)" }}>
        <strong style={{ fontSize: "16px" }}>Bộ lọc tìm kiếm</strong>
        <button
          type="button"
          className="clickable"
          onClick={resetAll}
          style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "12.5px", color: "var(--orange)", fontWeight: 600 }}
        >
          <RotateCcw size={13} /> Đặt lại
        </button>
      </div>

      <div className="filter-group">
        <div className="filter-group-title">Điểm đến Châu Á</div>
        <CustomSelect
          ariaLabel="Chọn điểm đến Châu Á"
          value={selectedDest}
          options={destOptions}
          onChange={setSelectedDest}
        />
      </div>

      <div className="filter-group">
        <div className="filter-group-title">Hình thức combo</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <label className="filter-radio-row clickable">
            <input
              type="radio"
              name="comboTypeFilter"
              className="clickable"
              checked={selectedType === ""}
              onChange={() => setSelectedType("")}
            />
            <span>Tất cả hình thức</span>
          </label>
          {COMBO_TYPES.map((t) => (
            <label key={t} className="filter-radio-row clickable">
              <input
                type="radio"
                name="comboTypeFilter"
                className="clickable"
                checked={selectedType === t}
                onChange={() => setSelectedType(t)}
              />
              <span>{COMBO_TYPE_META[t].label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
          <div className="filter-group-title" style={{ marginBottom: 0 }}>Thời lượng</div>
          {(daysFilter > 0 || nightsFilter > 0) && (
            <button
              type="button"
              className="clickable"
              onClick={() => {
                setDaysFilter(0);
                setNightsFilter(0);
              }}
              style={{ fontSize: "12px", color: "var(--orange)", fontWeight: 600 }}
            >
              Mọi thời lượng
            </button>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
            <span style={{ fontSize: "13.5px", color: "var(--muted)" }}>Số ngày</span>
            <NumericStepper
              ariaLabel="Số ngày combo"
              value={daysFilter}
              min={0}
              max={15}
              emptyAtZero
              emptyText="Tất cả"
              firstStepFromZero={3}
              onChange={updateDays}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
            <span style={{ fontSize: "13.5px", color: "var(--muted)" }}>Số đêm</span>
            <NumericStepper
              ariaLabel="Số đêm combo"
              value={nightsFilter}
              min={0}
              max={14}
              emptyAtZero
              emptyText="Tất cả"
              firstStepFromZero={2}
              onChange={updateNights}
            />
          </div>
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-group-title">Ngân sách tối đa: {maxPriceM} triệu</div>
        <input
          type="range"
          min={8}
          max={40}
          step={1}
          value={maxPriceM}
          onChange={(e) => setMaxPriceM(Number(e.target.value))}
          className="clickable"
          style={{ width: "100%", accentColor: "var(--orange)" }}
        />
      </div>

      <div className="filter-group">
        <div className="filter-group-title">Tháng khởi hành</div>
        <CustomSelect
          ariaLabel="Chọn tháng khởi hành"
          value={selectedMonth}
          options={MONTH_OPTIONS}
          onChange={setSelectedMonth}
        />
      </div>

      <div className="filter-group">
        <div className="filter-group-title">Hạng khách sạn</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {[
            { v: 0, l: "Tất cả hạng sao" },
            { v: 4, l: "Từ 4★ trở lên" },
            { v: 5, l: "Chuẩn 5★ sang trọng" },
          ].map((s) => (
            <label key={s.v} className="filter-radio-row clickable">
              <input
                type="radio"
                name="hotelStarFilter"
                className="clickable"
                checked={minStars === s.v}
                onChange={() => setMinStars(s.v)}
              />
              <span>{s.l}</span>
            </label>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <main>
      <div className="page-peach-header">
        <div className="detail-breadcrumb" style={{ marginBottom: "12px" }}>
          <Link href="/" className="crumb-link clickable">Trang chủ</Link>
          <span className="crumb-sep">›</span>
          <span className="crumb-current">Danh sách Combo Trọn Gói</span>
        </div>
        <h1 className="section-title">Tất Cả Combo Châu Á Trọn Gói</h1>
        <p className="section-sub">
          Mỗi combo đều bao gồm vé máy bay khứ hồi, khách sạn 4–5★, xe đưa đón sân bay và hướng dẫn viên tiếng Việt. Lưu combo yêu thích hoặc điền form giữ chỗ ngay.
        </p>
      </div>

      <div className="combo-catalog-wrap">
        <div className="combo-catalog-layout">
          {/* Desktop Sticky Filter Sidebar */}
          <aside className="filter-sidebar filter-sidebar--desktop">
            {filterPanelBody}
          </aside>

          {/* Right Catalog Results */}
          <div>
            <div className="filter-strip">
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="see-all-btn clickable"
                  onClick={() => setMobileFilterOpen(true)}
                  style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                >
                  <Filter size={14} /> Bộ lọc
                </button>
                <span style={{ fontSize: "14px", color: "var(--muted)" }}>
                  Hiển thị <strong>{filtered.length}</strong> combo phù hợp
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <CustomSelect
                  variant="pill"
                  ariaLabel="Sắp xếp combo"
                  value={sortBy}
                  options={SORT_OPTIONS}
                  onChange={(v) => setSortBy(v as typeof sortBy)}
                />

                <button
                  type="button"
                  className={`filter-pill clickable${viewMode === "grid" ? " is-active" : ""}`}
                  aria-label="Xem dạng lưới"
                  onClick={() => setViewMode("grid")}
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  className={`filter-pill clickable${viewMode === "list" ? " is-active" : ""}`}
                  aria-label="Xem dạng danh sách"
                  onClick={() => setViewMode("list")}
                >
                  <List size={15} />
                </button>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="dat-cho-empty">
                <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
                  Không có combo nào khớp với bộ lọc hiện tại.
                </p>
                <button
                  type="button"
                  className="btn-primary clickable"
                  style={{ width: "auto", padding: "0 24px" }}
                  onClick={resetAll}
                >
                  Đặt lại bộ lọc
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <div
                className="stays-grid"
                style={{ gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}
              >
                {filtered.map((combo) => (
                  <ComboCard key={combo.id} combo={combo} />
                ))}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                {filtered.map((combo, index) => {
                  const dest = destinations.find((d) => d.id === combo.destinationId);
                  const saved = isComboSaved(combo.id);
                  const displayTitle = formatComboTitle(combo.title);
                  return (
                    <article key={combo.id} className="combo-list-card">
                      <Link href={`/combo/${combo.slug}`} className="clickable" style={{ display: "block", minHeight: "200px" }}>
                        <TravelPhoto
                          sizes="(max-width: 680px) 100vw, 340px"
                          fetchPriority={index === 0 ? "high" : "auto"}
                          src={combo.coverImage || HERO_FALLBACK_PHOTO}
                          alt={displayTitle}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </Link>
                      <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}>
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "8px" }}>
                            <span
                              style={{
                                fontSize: "11.5px",
                                fontWeight: 700,
                                padding: "3px 10px",
                                borderRadius: "999px",
                                background: COMBO_TYPE_META[combo.type].badgeBg,
                                color: COMBO_TYPE_META[combo.type].badgeColor,
                              }}
                            >
                              {COMBO_TYPE_META[combo.type].label}
                            </span>
                            <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 600 }}>
                              {combo.days}N{combo.nights}Đ
                            </span>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "var(--muted)" }}>
                              <MapPin size={12} /> {dest ? `${dest.name}, ${dest.country}` : "Châu Á"}
                            </span>
                          </div>
                          <Link href={`/combo/${combo.slug}`} className="clickable">
                            <h2 style={{ fontFamily: "var(--font-serif), serif", fontSize: "24px", fontWeight: 600 }}>
                              {displayTitle}
                            </h2>
                          </Link>
                          <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "6px", lineHeight: 1.55 }}>
                            {combo.summary}
                          </p>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", paddingTop: "12px", borderTop: "1px solid rgba(29,26,28,0.07)" }}>
                          <div>
                            <div style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>Trọn gói từ</div>
                            <strong style={{ fontSize: "20px", color: "var(--ink)" }}>
                              {formatMoney(combo.priceFrom)}
                            </strong>
                            <span style={{ fontSize: "12.5px", color: "var(--muted)" }}> / khách</span>
                            <span style={{ marginLeft: "10px", display: "inline-flex", alignItems: "center", gap: "3px", fontSize: "12.5px", fontWeight: 600 }}>
                              <Star size={13} fill="var(--star-yellow)" stroke="var(--star-yellow)" /> {combo.rating.toFixed(1)}
                            </span>
                          </div>

                          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                            <button
                              type="button"
                              className="see-all-btn see-all-btn--white clickable"
                              onClick={() => toggleSaveCombo(combo.id)}
                              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                            >
                              <Heart size={14} fill={saved ? "var(--heart-red)" : "none"} stroke={saved ? "var(--heart-red)" : "currentColor"} />
                              <span>{saved ? "Đã lưu" : "Lưu"}</span>
                            </button>
                            <button
                              type="button"
                              className="exp-btn clickable"
                              disabled={!combo.departures.length}
                              onClick={() => openRegModal(combo)}
                            >
                              {combo.departures.length ? "Đăng ký giữ chỗ" : "Chưa có lịch còn chỗ"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Fullscreen Centered Popup (NO 1-side drawer) */}
      {mobileFilterOpen && (
        <div
          className="mobile-menu-popup"
          role="dialog"
          aria-modal="true"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div className="mobile-menu-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <strong style={{ fontSize: "17px" }}>Lọc Combo Châu Á</strong>
              <button
                type="button"
                className="modal-close clickable"
                style={{ position: "static" }}
                onClick={() => setMobileFilterOpen(false)}
              >
                <X size={17} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              {filterPanelBody}
              <button
                type="button"
                className="btn-primary clickable"
                onClick={() => setMobileFilterOpen(false)}
              >
                Xem {filtered.length} combo phù hợp
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ComboCatalogPage() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <Suspense fallback={<div className="page-peach-header">Đang tải danh sách combo...</div>}>
        <ComboCatalogContent />
      </Suspense>
      <SiteFooter />
      <BookingDialogs />
    </>
  );
}
