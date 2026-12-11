"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useKrung } from "@/context/KrungContext";

type PopoverType = "dest" | "checkin" | "checkout" | "guests" | null;

const DISTRICT_OPTIONS = [
  { key: "all", label: "Toàn Bangkok", sub: "Tất cả khu vực tinh tuyển" },
  { key: "riverside", label: "Ven sông Chao Phraya", sub: "Khlong San · Thonburi · Bang Rak" },
  { key: "silom", label: "Silom & Sathorn", sub: "Tài chính · Skybar · Nghệ thuật" },
  { key: "sukhumvit", label: "Sukhumvit", sub: "Thonglor · Phố café boutique" },
  { key: "bangna", label: "Bang Na", sub: "Resort nhiệt đới yên bình" },
] as const;

const MONTH_NAMES = [
  "Tháng 1",
  "Tháng 2",
  "Tháng 3",
  "Tháng 4",
  "Tháng 5",
  "Tháng 6",
  "Tháng 7",
  "Tháng 8",
  "Tháng 9",
  "Tháng 10",
  "Tháng 11",
  "Tháng 12",
];

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function toDayStart(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDateVi(d: Date): string {
  return `${d.getDate()} Th${d.getMonth() + 1}, ${d.getFullYear()}`;
}

export function SearchBar({ isReady = true }: { isReady?: boolean }) {
  const {
    checkInDate,
    checkOutDate,
    setCheckInDate,
    setCheckOutDate,
    adultsCount,
    childrenCount,
    setAdultsCount,
    setChildrenCount,
    districtFilter,
    setDistrictFilter,
  } = useKrung();

  const [openPopover, setOpenPopover] = useState<PopoverType>(null);
  const [activeField, setActiveField] = useState<PopoverType>("checkin");
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // Tháng 12, 2026

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenPopover(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenPopover(null);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  const selectedDistrict =
    DISTRICT_OPTIONS.find((opt) => opt.key === districtFilter) || DISTRICT_OPTIONS[0];

  const calendarCells = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1);
    const leadingEmpty = (firstDay.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < leadingEmpty; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(calYear, calMonth, day));
    }
    return cells;
  }, [calYear, calMonth]);

  const handlePrevMonth = () => {
    setCalMonth((prev) => {
      if (prev === 0) {
        setCalYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const handleNextMonth = () => {
    setCalMonth((prev) => {
      if (prev === 11) {
        setCalYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
  };

  const handleDaySelect = (date: Date) => {
    const normalized = toDayStart(date);

    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }

    if (openPopover === "checkin" || !checkInDate) {
      setCheckInDate(normalized);
      if (checkOutDate && toDayStart(checkOutDate) <= normalized) {
        setCheckOutDate(null);
      }
      setOpenPopover("checkout");
      setActiveField("checkout");
      return;
    }

    if (openPopover === "checkout") {
      const checkInStart = toDayStart(checkInDate);
      if (normalized <= checkInStart) return;
      setCheckOutDate(normalized);
      autoAdvanceTimerRef.current = setTimeout(() => {
        setOpenPopover("guests");
        setActiveField("guests");
      }, 220);
    }
  };

  const handleSendSearch = () => {
    setOpenPopover(null);
    const staysEl = document.getElementById("stays");
    if (staysEl) {
      staysEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const totalGuests = adultsCount + childrenCount;
  const guestsSummary =
    totalGuests === 0
      ? "Thêm số khách"
      : [
          adultsCount > 0 ? `${adultsCount} người lớn` : "",
          childrenCount > 0 ? `${childrenCount} trẻ em` : "",
        ]
          .filter(Boolean)
          .join(", ");

  const isCalOpen = openPopover === "checkin" || openPopover === "checkout";
  const checkInNorm = checkInDate ? toDayStart(checkInDate) : null;
  const checkOutNorm = checkOutDate ? toDayStart(checkOutDate) : null;
  const hasRange = Boolean(checkInNorm && checkOutNorm && checkOutNorm > checkInNorm);

  return (
    <div className="search-wrap" ref={wrapRef}>
      <div className={`search-bar${isReady ? " is-ready" : ""}`}>
        <button
          type="button"
          className={`search-field search-field--dest clickable${
            activeField === "dest" ? " is-active" : ""
          }`}
          onClick={() => {
            setActiveField("dest");
            setOpenPopover((prev) => (prev === "dest" ? null : "dest"));
          }}
          aria-expanded={openPopover === "dest"}
        >
          <svg
            className="search-field-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <div className="search-field-text">
            <span className="search-field-label">Bangkok</span>
            <span
              className={`search-field-sub${
                districtFilter !== "all" ? " has-value" : ""
              }`}
            >
              {districtFilter === "all" ? "Chọn khu vực" : selectedDistrict.label}
            </span>
          </div>
        </button>

        <button
          type="button"
          id="fieldCheckin"
          className={`search-field clickable${
            activeField === "checkin" ? " is-active" : ""
          }`}
          onClick={() => {
            setActiveField("checkin");
            setOpenPopover((prev) => (prev === "checkin" ? null : "checkin"));
          }}
          aria-expanded={openPopover === "checkin"}
        >
          <svg
            className="search-field-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <div className="search-field-text">
            <span className="search-field-label">Nhận phòng</span>
            <span className={`search-field-sub${checkInDate ? " has-value" : ""}`}>
              {checkInDate ? formatDateVi(checkInDate) : "Thêm ngày"}
            </span>
          </div>
        </button>

        <button
          type="button"
          id="fieldCheckout"
          className={`search-field clickable${
            activeField === "checkout" ? " is-active" : ""
          }`}
          onClick={() => {
            setActiveField("checkout");
            setOpenPopover((prev) => (prev === "checkout" ? null : "checkout"));
          }}
          aria-expanded={openPopover === "checkout"}
        >
          <svg
            className="search-field-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <div className="search-field-text">
            <span className="search-field-label">Trả phòng</span>
            <span className={`search-field-sub${checkOutDate ? " has-value" : ""}`}>
              {checkOutDate ? formatDateVi(checkOutDate) : "Thêm ngày"}
            </span>
          </div>
        </button>

        <button
          type="button"
          id="fieldVisitors"
          className={`search-field clickable${
            activeField === "guests" ? " is-active" : ""
          }`}
          onClick={() => {
            setActiveField("guests");
            setOpenPopover((prev) => (prev === "guests" ? null : "guests"));
          }}
          aria-expanded={openPopover === "guests"}
        >
          <svg
            className="search-field-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <div className="search-field-text">
            <span className="search-field-label">Khách</span>
            <span className={`search-field-sub${totalGuests > 0 ? " has-value" : ""}`}>
              {guestsSummary}
            </span>
          </div>
        </button>

        <button
          type="button"
          className="search-send clickable"
          onClick={handleSendSearch}
          aria-label="Tìm nơi lưu trú phù hợp"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>

      {/* Destination Filter Popover */}
      <div
        className={`popover popover--dest${openPopover === "dest" ? " is-open" : ""}`}
        aria-hidden={openPopover !== "dest"}
      >
        {DISTRICT_OPTIONS.map((opt) => {
          const isSelected = districtFilter === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              className={`dest-opt clickable${isSelected ? " is-selected" : ""}`}
              onClick={() => {
                setDistrictFilter(opt.key);
                setOpenPopover(null);
              }}
            >
              <div>
                <div>{opt.label}</div>
                <div style={{ fontSize: "11.5px", color: "var(--light-muted)", fontWeight: 400 }}>
                  {opt.sub}
                </div>
              </div>
              {isSelected && (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          );
        })}
      </div>

      {/* Calendar Popover */}
      <div
        className={`popover popover--cal${isCalOpen ? " is-open" : ""}`}
        aria-hidden={!isCalOpen}
      >
        <div className="cal-header">
          <button
            type="button"
            className="cal-nav-btn clickable"
            onClick={handlePrevMonth}
            aria-label="Tháng trước"
          >
            ‹
          </button>
          <span className="cal-month">
            {MONTH_NAMES[calMonth]}, {calYear}
          </span>
          <button
            type="button"
            className="cal-nav-btn clickable"
            onClick={handleNextMonth}
            aria-label="Tháng sau"
          >
            ›
          </button>
        </div>

        <div className="cal-weekdays">
          {WEEKDAYS.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="cal-grid">
          {calendarCells.map((cellDate, idx) => {
            if (!cellDate) {
              return <span key={`empty-${idx}`} className="cal-day is-empty" />;
            }

            const isCheckIn = isSameDay(cellDate, checkInNorm);
            const isCheckOut = isSameDay(cellDate, checkOutNorm);
            const isSelected = isCheckIn || isCheckOut;
            const isInRange = Boolean(
              hasRange && checkInNorm && checkOutNorm && cellDate > checkInNorm && cellDate < checkOutNorm
            );
            const isDisabled = Boolean(
              openPopover === "checkout" && checkInNorm && cellDate <= checkInNorm
            );

            const classNames = [
              "cal-day",
              !isDisabled ? "clickable" : "",
              isDisabled ? "is-disabled" : "",
              isInRange ? "is-in-range" : "",
              isSelected ? "is-selected" : "",
              hasRange && isCheckIn ? "is-range-start" : "",
              hasRange && isCheckOut ? "is-range-end" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={cellDate.toISOString()}
                type="button"
                className={classNames}
                disabled={isDisabled}
                onClick={() => handleDaySelect(cellDate)}
                aria-label={`${cellDate.getDate()} ${MONTH_NAMES[calMonth]} ${calYear}`}
                aria-pressed={isSelected}
              >
                {cellDate.getDate()}
              </button>
            );
          })}
        </div>
      </div>

      {/* Guests Stepper Popover */}
      <div
        className={`popover popover--guests${openPopover === "guests" ? " is-open" : ""}`}
        aria-hidden={openPopover !== "guests"}
      >
        <div className="guest-row">
          <div>
            <div className="guest-title">Người lớn</div>
            <div className="guest-sub">13+ tuổi</div>
          </div>
          <div className="stepper">
            <button
              type="button"
              className="stepper-btn clickable"
              disabled={adultsCount <= 0}
              onClick={() => setAdultsCount((c) => Math.max(0, c - 1))}
              aria-label="Giảm số người lớn"
            >
              −
            </button>
            <span className="stepper-val">{adultsCount}</span>
            <button
              type="button"
              className="stepper-btn clickable"
              disabled={adultsCount >= 12}
              onClick={() => setAdultsCount((c) => Math.min(12, c + 1))}
              aria-label="Tăng số người lớn"
            >
              +
            </button>
          </div>
        </div>

        <div className="guest-row">
          <div>
            <div className="guest-title">Trẻ em</div>
            <div className="guest-sub">2–12 tuổi</div>
          </div>
          <div className="stepper">
            <button
              type="button"
              className="stepper-btn clickable"
              disabled={childrenCount <= 0}
              onClick={() => setChildrenCount((c) => Math.max(0, c - 1))}
              aria-label="Giảm số trẻ em"
            >
              −
            </button>
            <span className="stepper-val">{childrenCount}</span>
            <button
              type="button"
              className="stepper-btn clickable"
              disabled={childrenCount >= 8}
              onClick={() => setChildrenCount((c) => Math.min(8, c + 1))}
              aria-label="Tăng số trẻ em"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SearchBar;
