"use client";
import { scheduledFlight, vietnamDay } from "@/lib/booking";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  BookOpen,
  Filter,
  Luggage,
  Plane,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import FlightCard from "@/components/FlightCard";
import BookingDialogs from "@/components/BookingDialogs";
import { useComboCms } from "@/context/ComboCmsContext";
import { useContent } from "@/context/ContentContext";
import { CABIN_CLASS_META, CabinClass, TripType } from "@/types/flight";

type TimeSlot = "ALL" | "EARLY" | "MORNING" | "AFTERNOON" | "NIGHT";
type SortKey = "featured" | "price-asc" | "price-desc" | "duration" | "depart-asc";

const TIME_SLOTS: { key: TimeSlot; label: string; range: string }[] = [
  { key: "ALL", label: "Mọi khung giờ", range: "00:00 – 24:00" },
  { key: "EARLY", label: "Đêm & Sáng sớm", range: "00:00 – 06:59" },
  { key: "MORNING", label: "Buổi sáng", range: "07:00 – 11:59" },
  { key: "AFTERNOON", label: "Buổi chiều", range: "12:00 – 17:59" },
  { key: "NIGHT", label: "Buổi tối", range: "18:00 – 23:59" },
];

const QUICK_ROUTES = [
  { origin: "SGN", dest: "BKK", label: "TP.HCM ⇄ Bangkok" },
  { origin: "SGN", dest: "NRT", label: "TP.HCM ⇄ Tokyo" },
  { origin: "SGN", dest: "ICN", label: "TP.HCM ⇄ Seoul" },
  { origin: "SGN", dest: "SIN", label: "TP.HCM ⇄ Singapore" },
  { origin: "HAN", dest: "BKK", label: "Hà Nội ⇄ Bangkok" },
  { origin: "SGN", dest: "DPS", label: "TP.HCM ⇄ Bali" },
];

function matchTimeSlot(departTime: string, slot: TimeSlot): boolean {
  if (slot === "ALL") return true;
  const hour = Number(departTime.split(":")[0]);
  if (Number.isNaN(hour)) return true;
  if (slot === "EARLY") return hour < 7;
  if (slot === "MORNING") return hour >= 7 && hour < 12;
  if (slot === "AFTERNOON") return hour >= 12 && hour < 18;
  return hour >= 18;
}

function FlightsCatalogContent() {
  const { airports: { origins: ORIGIN_AIRPORTS, destinations: DESTINATION_AIRPORTS } } = useContent();
  const searchParams = useSearchParams();
  const { publishedFlights, formatMoney } = useComboCms();

  const initialDest = searchParams.get("dest") || "";
  const initialOrigin = searchParams.get("origin") || "";
  const initialTrip = (searchParams.get("trip") as TripType | null) || "";

  const [tripType, setTripType] = useState<"" | TripType>(initialTrip);
  const [origin, setOrigin] = useState<string>(initialOrigin);
  const [destination, setDestination] = useState<string>(initialDest);
  const [departDate, setDepartDate] = useState<string>("");
  const [returnDate, setReturnDate] = useState<string>("");
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<number>(0);
  const [cabinClass, setCabinClass] = useState<CabinClass>("ECONOMY");

  // Sidebar filters
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [stopsFilter, setStopsFilter] = useState<"ALL" | "DIRECT" | "ONE_STOP">("ALL");
  const [timeSlot, setTimeSlot] = useState<TimeSlot>("ALL");
  const [maxPriceM, setMaxPriceM] = useState<number>(40);
  const [onlyRefundable, setOnlyRefundable] = useState<boolean>(false);
  const [onlyMeal, setOnlyMeal] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortKey>("featured");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const airlineList = useMemo(() => {
    const names = Array.from(new Set(publishedFlights.map((f) => f.airline)));
    return names.sort();
  }, [publishedFlights]);

  const toggleAirline = (name: string) => {
    setSelectedAirlines((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  const resetAll = () => {
    setTripType("");
    setDepartDate(""); setReturnDate(""); setAdults(2); setChildren(0);
    setOrigin("");
    setDestination("");
    setCabinClass("ECONOMY");
    setSelectedAirlines([]);
    setStopsFilter("ALL");
    setTimeSlot("ALL");
    setMaxPriceM(40);
    setOnlyRefundable(false);
    setOnlyMeal(false);
    setSortBy("featured");
  };

  const filtered = useMemo(() => {
    let list = publishedFlights.flatMap(f=>scheduledFlight(f,departDate,returnDate,adults+children,cabinClass)).filter((f) => {
      if (tripType && f.tripType !== tripType) return false;
      if (origin && f.outbound.departAirport !== origin) return false;
      if (destination) {
        const matchAirport = f.outbound.arriveAirport === destination;
        const matchDestId = f.destinationId === destination;
        if (!matchAirport && !matchDestId) return false;
      }
      if (selectedAirlines.length > 0 && !selectedAirlines.includes(f.airline)) return false;
      if (stopsFilter === "DIRECT" && f.stops !== 0) return false;
      if (stopsFilter === "ONE_STOP" && f.stops === 0) return false;
      if (!matchTimeSlot(f.outbound.departTime, timeSlot)) return false;
      const price = f.cabinPrices[cabinClass] || f.cabinPrices.ECONOMY;
      if (price > maxPriceM * 1_000_000) return false;
      if (onlyRefundable && !f.refundable) return false;
      if (onlyMeal && !f.mealIncluded) return false;
      return true;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort(
        (a, b) => (a.cabinPrices[cabinClass] || 0) - (b.cabinPrices[cabinClass] || 0)
      );
    } else if (sortBy === "price-desc") {
      list = [...list].sort(
        (a, b) => (b.cabinPrices[cabinClass] || 0) - (a.cabinPrices[cabinClass] || 0)
      );
    } else if (sortBy === "duration") {
      list = [...list].sort((a, b) => a.outbound.durationMinutes - b.outbound.durationMinutes);
    } else if (sortBy === "depart-asc") {
      list = [...list].sort((a, b) => a.outbound.departTime.localeCompare(b.outbound.departTime));
    } else {
      list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    return list;
  }, [
    publishedFlights, departDate,returnDate,adults,children,
    tripType,
    origin,
    destination,
    selectedAirlines,
    stopsFilter,
    timeSlot,
    cabinClass,
    maxPriceM,
    onlyRefundable,
    onlyMeal,
    sortBy,
  ]);

  const filterBody = (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <strong style={{ fontSize: "15px" }}>Bộ lọc chuyến bay</strong>
        <button
          type="button"
          className="clickable"
          onClick={resetAll}
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "var(--orange)",
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <RotateCcw size={12} /> Đặt lại
        </button>
      </div>

      {/* Stops */}
      <div>
        <div className="filter-group-title">Điểm dừng</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "7px", fontSize: "13.5px" }}>
          {[
            { key: "ALL" as const, label: "Tất cả hành trình" },
            { key: "DIRECT" as const, label: "Chỉ bay thẳng (0 điểm dừng)" },
            { key: "ONE_STOP" as const, label: "Có quá cảnh (1 điểm dừng)" },
          ].map((opt) => (
            <label key={opt.key} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="radio"
                name="stops"
                className="clickable"
                checked={stopsFilter === opt.key}
                onChange={() => setStopsFilter(opt.key)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Airlines */}
      <div>
        <div className="filter-group-title">Hãng hàng không</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "7px", fontSize: "13.5px" }}>
          {airlineList.map((air) => (
            <label key={air} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="checkbox"
                className="clickable"
                checked={selectedAirlines.includes(air)}
                onChange={() => toggleAirline(air)}
              />
              <span>{air}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Time Slot */}
      <div>
        <div className="filter-group-title">Giờ cất cánh chiều đi</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot.key}
              type="button"
              className="clickable"
              onClick={() => setTimeSlot(slot.key)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 10px",
                borderRadius: "10px",
                fontSize: "12.5px",
                background: timeSlot === slot.key ? "#fff3ea" : "#fdfaf8",
                border:
                  timeSlot === slot.key
                    ? "1px solid var(--orange)"
                    : "1px solid rgba(29,26,28,0.06)",
                fontWeight: timeSlot === slot.key ? 700 : 500,
              }}
            >
              <span>{slot.label}</span>
              <span style={{ fontSize: "11px", color: "var(--light-muted)" }}>{slot.range}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Max Price */}
      <div>
        <div className="filter-group-title">
          Giá tối đa ({formatMoney(maxPriceM * 1_000_000)})
        </div>
        <input
          type="range"
          min={3}
          max={40}
          step={1}
          value={maxPriceM}
          onChange={(e) => setMaxPriceM(Number(e.target.value))}
          style={{ width: "100%", accentColor: "var(--orange)" }}
          className="clickable"
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11.5px", color: "var(--light-muted)" }}>
          <span>3 triệu</span>
          <span>40 triệu</span>
        </div>
      </div>

      {/* Amenities */}
      <div>
        <div className="filter-group-title">Tiện ích &amp; Điều kiện</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13.5px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="checkbox"
              className="clickable"
              checked={onlyRefundable}
              onChange={(e) => setOnlyRefundable(e.target.checked)}
            />
            <span>Hỗ trợ hoàn vé linh hoạt</span>
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="checkbox"
              className="clickable"
              checked={onlyMeal}
              onChange={(e) => setOnlyMeal(e.target.checked)}
            />
            <span>Đã bao gồm suất ăn nóng</span>
          </label>
        </div>
      </div>
    </>
  );

  return (
    <>
      <CustomCursor />
      <Navbar />

      <main>
        {/* Peach Header + Flight Search Box */}
        <div className="page-peach-header">
          <nav className="detail-breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: "12px" }}>
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <span className="crumb-current">Chuyến bay Châu Á</span>
          </nav>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "16px" }}>
            <div>
              <h1 className="section-title">Tra Cứu &amp; Giữ Chỗ Chuyến Bay Châu Á</h1>
              <p className="section-sub">
                Chọn ngày đi để xem giá và số ghế còn lại. Ngày về dự kiến sẽ được nhân viên xác nhận với hãng.
              </p>
            </div>
            <Link href="/thong-tin?tab=hanh-ly" className="see-all-btn clickable" style={{ background: "#fff" }}>
              Xem quy định hành lý &amp; Visa →
            </Link>
          </div>

          {/* Search Form Panel */}
          <div className="flight-search-box">
            <div className="flight-trip-tabs">
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {[
                  { key: "" as const, label: "Tất cả chặng" },
                  { key: "ROUND_TRIP" as const, label: "Khứ hồi" },
                  { key: "ONE_WAY" as const, label: "Một chiều" },
                ].map((t) => (
                  <button
                    key={t.key || "all"}
                    type="button"
                    className={`filter-pill clickable${tripType === t.key ? " is-active" : ""}`}
                    onClick={() => {setTripType(t.key); if(t.key==="ONE_WAY")setReturnDate("");}}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--muted)" }}>Hạng vé:</span>
                {(["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS"] as CabinClass[]).map((cab) => (
                  <button
                    key={cab}
                    type="button"
                    className={`flight-route-chip clickable${cabinClass === cab ? " is-active" : ""}`}
                    onClick={() => setCabinClass(cab)}
                  >
                    {CABIN_CLASS_META[cab].shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="flight-search-grid">
              <div>
                <label className="form-label" htmlFor="fl-search-origin">Điểm khởi hành</label>
                <select
                  id="fl-search-origin"
                  className="form-input clickable"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                >
                  <option value="">Tất cả sân bay Việt Nam</option>
                  {ORIGIN_AIRPORTS.map((ap) => (
                    <option key={ap.code} value={ap.code}>
                      {ap.city} ({ap.code})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="flight-swap-btn clickable"
                aria-label="Đặt lại điểm đi và đến"
                title="Chuyển nhanh chặng bay"
                onClick={() => {
                  if (origin && destination) {
                    setOrigin("");
                    setDestination("");
                  } else {
                    setOrigin("SGN");
                    setDestination("BKK");
                  }
                }}
              >
                <ArrowLeftRight size={16} />
              </button>

              <div>
                <label className="form-label" htmlFor="fl-search-dest">Điểm đến Châu Á</label>
                <select
                  id="fl-search-dest"
                  className="form-input clickable"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                >
                  <option value="">Tất cả điểm đến Châu Á</option>
                  {DESTINATION_AIRPORTS.map((ap) => (
                    <option key={ap.code} value={ap.code}>
                      {ap.city}, {ap.country} ({ap.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label" htmlFor="fl-search-depart">Ngày đi</label>
                <input
                  id="fl-search-depart"
                  type="date"
                  className="form-input clickable"
                  min={vietnamDay()} value={departDate}
                  onChange={(e) => {setDepartDate(e.target.value);if(returnDate<e.target.value)setReturnDate("");}}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="fl-search-return">Ngày về</label>
                <input
                  id="fl-search-return"
                  type="date"
                  disabled={tripType === "ONE_WAY"}
                  className="form-input clickable"
                  min={departDate||vietnamDay()} value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  style={tripType === "ONE_WAY" ? { opacity: 0.5 } : undefined}
                />
              </div>

              <div>
                <label className="form-label" htmlFor="fl-search-pax">Hành khách</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
                  <input
                    id="fl-search-pax"
                    type="number"
                    min={1}
                    max={20}
                    title="Người lớn"
                    className="form-input clickable"
                    value={adults}
                    onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))}
                    placeholder="NL"
                  />
                  <input
                    type="number"
                    min={0}
                    max={10}
                    title="Trẻ em"
                    className="form-input clickable"
                    value={children}
                    onChange={(e) => setChildren(Math.max(0, Number(e.target.value) || 0))}
                    placeholder="TE"
                  />
                </div>
              </div>
            </div>

            <div className="flight-quick-routes">
              <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)" }}>Chặng phổ biến:</span>
              {QUICK_ROUTES.map((r) => {
                const active = origin === r.origin && destination === r.dest;
                return (
                  <button
                    key={r.label}
                    type="button"
                    className={`flight-route-chip clickable${active ? " is-active" : ""}`}
                    onClick={() => {
                      if (active) {
                        setOrigin("");
                        setDestination("");
                      } else {
                        setOrigin(r.origin);
                        setDestination(r.dest);
                      }
                    }}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Catalog Layout */}
        <div className="combo-catalog-wrap">
          <div className="combo-catalog-layout">
            {/* Desktop Filter Sidebar */}
            <aside className="filter-sidebar filter-sidebar--desktop" aria-label="Bộ lọc chuyến bay">
              {filterBody}
            </aside>

            {/* Right Results Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: "18px", minWidth: 0 }}>
              {/* Toolbar: Result count + Sort + Mobile filter trigger */}
              <div
                className="admin-card"
                style={{
                  padding: "14px 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "14.5px", fontWeight: 700, color: "var(--ink)" }}>
                    Tìm thấy {filtered.length} chuyến bay phù hợp
                  </span>
                  <span style={{ fontSize: "12.5px", color: "var(--muted)" }}>
                    · Hạng {CABIN_CLASS_META[cabinClass].shortLabel} · {adults} NL{children > 0 ? `, ${children} TE` : ""}
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="see-all-btn clickable"
                    onClick={() => setMobileFilterOpen(true)}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 14px" }}
                  >
                    <Filter size={14} /> Bộ lọc
                  </button>

                  <select
                    aria-label="Sắp xếp chuyến bay"
                    className="form-input clickable"
                    style={{ width: "auto", minWidth: "185px", height: "38px", padding: "0 12px" }}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                  >
                    <option value="featured">Đề xuất nổi bật</option>
                    <option value="price-asc">Giá thấp → cao</option>
                    <option value="price-desc">Giá cao → thấp</option>
                    <option value="duration">Thời gian bay ngắn nhất</option>
                    <option value="depart-asc">Giờ cất cánh sớm nhất</option>
                  </select>
                </div>
              </div>

              {/* Flight Results */}
              {filtered.length === 0 ? (
                <div className="admin-card" style={{ textAlign: "center", padding: "46px 24px" }}>
                  <Plane size={34} style={{ color: "var(--orange)", margin: "0 auto 12px" }} />
                  <h2 style={{ fontSize: "20px", fontWeight: 700 }}>Không tìm thấy chuyến bay khớp bộ lọc</h2>
                  <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "6px", marginBottom: "18px" }}>
                    Hãy kiểm tra ngày đi, ngày về, số khách và hạng ghế hoặc thử một lịch khác.
                  </p>
                  <button
                    type="button"
                    className="btn-primary clickable"
                    style={{ width: "auto", padding: "0 24px" }}
                    onClick={resetAll}
                  >
                    Đặt lại toàn bộ bộ lọc
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {filtered.map((flight) => (
                    <FlightCard
                      key={flight.id}
                      flight={flight}
                      selectedCabin={cabinClass}
                      departDate={departDate}
                      returnDate={tripType === "ONE_WAY" ? undefined : returnDate}
                      adults={adults}
                      childrenCount={children}
                    />
                  ))}
                </div>
              )}

              {/* Helpful Info Links Strip */}
              <div className="admin-card" style={{ marginTop: "8px", background: "linear-gradient(145deg, #fff 0%, #fdf2ea 100%)" }}>
                <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)", marginBottom: "8px" }}>
                  Thông tin hữu ích trước giờ bay
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "12px" }}>
                  <Link href="/thong-tin?tab=hanh-ly" className="mega-item clickable" style={{ background: "#fff", border: "1px solid rgba(29,26,28,0.06)" }}>
                    <span className="mega-item-title" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Luggage size={15} style={{ color: "var(--orange)" }} /> Quy định hành lý 8 hãng bay
                    </span>
                    <span className="mega-item-sub">So sánh kg xách tay, ký gửi &amp; giờ đóng quầy</span>
                  </Link>
                  <Link href="/thong-tin?tab=visa" className="mega-item clickable" style={{ background: "#fff", border: "1px solid rgba(29,26,28,0.06)" }}>
                    <span className="mega-item-title" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <BookOpen size={15} style={{ color: "var(--orange)" }} /> Visa &amp; Nhập cảnh Châu Á
                    </span>
                    <span className="mega-item-sub">Kiểm tra miễn thị thực Thái, Sing, Bali, Nhật, Hàn</span>
                  </Link>
                  <Link href="/thong-tin?tab=chinh-sach" className="mega-item clickable" style={{ background: "#fff", border: "1px solid rgba(29,26,28,0.06)" }}>
                    <span className="mega-item-title" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <ShieldCheck size={15} style={{ color: "var(--orange)" }} /> Chính sách đổi/hoàn &amp; Bảo hiểm
                    </span>
                    <span className="mega-item-sub">Quy trình đặt chỗ &amp; hỗ trợ đổi ngày bay</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Filter Centered Popup */}
      {mobileFilterOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Bộ lọc chuyến bay"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="modal-card"
            style={{ width: "min(460px, 100%)", padding: "24px", display: "flex", flexDirection: "column", gap: "18px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close clickable"
              onClick={() => setMobileFilterOpen(false)}
              aria-label="Đóng bộ lọc"
            >
              <X size={17} />
            </button>
            {filterBody}
            <button
              type="button"
              className="btn-primary clickable"
              onClick={() => setMobileFilterOpen(false)}
            >
              Xem {filtered.length} chuyến bay
            </button>
          </div>
        </div>
      )}

      <SiteFooter />
      <BookingDialogs />
    </>
  );
}

export default function FlightsPage() {
  return (
    <Suspense fallback={<div style={{ padding: "120px 24px", textAlign: "center" }}>Đang tải danh sách chuyến bay...</div>}>
      <FlightsCatalogContent />
    </Suspense>
  );
}
