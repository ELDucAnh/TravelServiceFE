"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Filter, Heart, LayoutGrid, List, MapPin, RotateCcw, Star, X } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ComboCard from "@/components/ComboCard";
import BookingDialogs from "@/components/BookingDialogs";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";
import { COMBO_TYPE_META, ComboType } from "@/types/combo";

const COMBO_TYPES: ComboType[] = ["CA_NHAN", "GIA_DINH", "DOAN", "HONEYMOON", "CAO_CAP"];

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

  const [selectedDest, setSelectedDest] = useState<string>(searchParams.get("dest") || "");
  const [selectedType, setSelectedType] = useState<string>(searchParams.get("type") || "");
  const [selectedDays, setSelectedDays] = useState<string>(searchParams.get("days") || "");
  const [selectedMonth, setSelectedMonth] = useState<string>(searchParams.get("month") || "");
  const [maxPriceM, setMaxPriceM] = useState<number>(40); // Million VND
  const [minStars, setMinStars] = useState<number>(0);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "date">("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const resetAll = () => {
    setSelectedDest("");
    setSelectedType("");
    setSelectedDays("");
    setSelectedMonth("");
    setMaxPriceM(40);
    setMinStars(0);
    setSortBy("featured");
  };

  const filtered = useMemo(() => {
    let list = publishedCombos.filter((c) => {
      if (selectedDest) {
        const dest = destinations.find((d) => d.id === c.destinationId);
        if (!dest || (dest.slug !== selectedDest && dest.id !== selectedDest)) return false;
      }
      if (selectedType && c.type !== selectedType) return false;
      if (selectedDays) {
        if (selectedDays === "5" && c.days < 5) return false;
        if (selectedDays !== "5" && String(c.days) !== selectedDays) return false;
      }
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
    selectedDays,
    selectedMonth,
    maxPriceM,
    minStars,
    sortBy,
  ]);

  const filterPanelBody = (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <strong style={{ fontSize: "15px" }}>Bộ lọc tìm kiếm</strong>
        <button
          type="button"
          className="clickable"
          onClick={resetAll}
          style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "12.5px", color: "var(--orange)", fontWeight: 600 }}
        >
          <RotateCcw size={13} /> Đặt lại
        </button>
      </div>

      <div>
        <div className="filter-group-title">Điểm đến Châu Á</div>
        <select
          className="form-input clickable"
          value={selectedDest}
          onChange={(e) => setSelectedDest(e.target.value)}
        >
          <option value="">Tất cả điểm đến</option>
          {destinations.map((d) => (
            <option key={d.id} value={d.slug}>
              {d.name} ({d.country})
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="filter-group-title">Hình thức combo</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px" }}>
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
            <label key={t} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px" }}>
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

      <div>
        <div className="filter-group-title">Thời lượng</div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {[
            { k: "", l: "Tất cả" },
            { k: "3", l: "3N2Đ" },
            { k: "4", l: "4N3Đ" },
            { k: "5", l: "5N4Đ+" },
          ].map((opt) => (
            <button
              key={opt.k || "all"}
              type="button"
              className={`filter-pill clickable${selectedDays === opt.k ? " is-active" : ""}`}
              onClick={() => setSelectedDays(opt.k)}
            >
              {opt.l}
            </button>
          ))}
        </div>
      </div>

      <div>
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

      <div>
        <div className="filter-group-title">Tháng khởi hành</div>
        <select
          className="form-input clickable"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
        >
          <option value="">Mọi tháng</option>
          <option value="2026-12">Tháng 12 / 2026</option>
          <option value="2027-01">Tháng 01 / 2027</option>
          <option value="2027-02">Tháng 02 / 2027</option>
        </select>
      </div>

      <div>
        <div className="filter-group-title">Hạng khách sạn</div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {[
            { v: 0, l: "Tất cả" },
            { v: 4, l: "Từ 4★" },
            { v: 5, l: "Chuẩn 5★" },
          ].map((s) => (
            <button
              key={s.v}
              type="button"
              className={`filter-pill clickable${minStars === s.v ? " is-active" : ""}`}
              onClick={() => setMinStars(s.v)}
            >
              {s.l}
            </button>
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
                <select
                  className="sort-select clickable"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  aria-label="Sắp xếp combo"
                >
                  <option value="featured">Nổi bật nhất</option>
                  <option value="price-asc">Giá từ thấp đến cao</option>
                  <option value="price-desc">Giá từ cao đến thấp</option>
                  <option value="date">Khởi hành sớm nhất</option>
                </select>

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
                  return (
                    <article key={combo.id} className="combo-list-card">
                      <Link href={`/combo/${combo.slug}`} className="clickable" style={{ display: "block", minHeight: "200px" }}>
                        <TravelPhoto sizes="(max-width: 680px) 100vw, 340px" fetchPriority={index === 0 ? "high" : "auto"}
                          src={combo.coverImage || HERO_FALLBACK_PHOTO}
                          alt={combo.title}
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
                            <span style={{ fontSize: "12px", color: "var(--muted)" }}>
                              {combo.days}N{combo.nights}Đ
                            </span>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "var(--muted)" }}>
                              <MapPin size={12} /> {dest ? `${dest.name}, ${dest.country}` : "Châu Á"}
                            </span>
                          </div>
                          <Link href={`/combo/${combo.slug}`} className="clickable">
                            <h2 style={{ fontFamily: "var(--font-serif), serif", fontSize: "24px", fontWeight: 600 }}>
                              {combo.title}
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
                              className="see-all-btn clickable"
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
                              {combo.departures.length?"Đăng ký giữ chỗ":"Chưa có lịch còn chỗ"}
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
