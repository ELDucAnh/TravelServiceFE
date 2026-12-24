"use client";
import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useKrung } from "@/context/KrungContext";
import { defaults, interests } from "@/lib/places";
import CustomSelect from "./CustomSelect";

export default function SearchFilters() {
  const {
    destinations,
    filters: f,
    setFilters,
    discovery: { origin, results },
    sortMode,
    setSortMode,
  } = useKrung();
  const count = [f.budget, f.radius, f.rating, f.period, ...f.interests].filter(Boolean).length;
  const [open, toggle] = useState(false);
  return (
    <>
      <div className="row filter-controls">
        <button
          className={"filter-pill advanced-toggle" + (open || count ? " is-active" : "")}
          onClick={() => toggle(!open)}
          aria-expanded={open}
          aria-controls="advanced-options"
        >
          <SlidersHorizontal size={15} />
          Bộ lọc{count ? " (" + count + ")" : ""}
          <ChevronDown size={14} />
        </button>
        <CustomSelect
          variant="pill"
          ariaLabel="Sắp xếp điểm đến"
          value={sortMode}
          onChange={(val) => setSortMode(val as typeof sortMode)}
          options={[
            { value: "featured", label: "Nổi bật" },
            { value: "nearest", label: "Gần nhất" },
            { value: "popular", label: "Yêu thích nhất" },
            { value: "rating", label: "Điểm cao nhất" },
            { value: "top-rated", label: "Nhiều bình chọn" },
          ]}
        />
      </div>
      <div hidden={!open} id="advanced-options">
        <div className="filter-fields">
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontWeight: 500 }}>Ngân sách / người</span>
            <CustomSelect
              variant="form"
              ariaLabel="Ngân sách trên mỗi người"
              value={String(f.budget)}
              onChange={(val) => setFilters({ ...f, budget: Number(val) })}
              options={[
                { value: "0", label: "Tất cả" },
                ...[100, 150, 200, 300, 500].map((n) => ({
                  value: String(n),
                  label: `Đến ${n} THB`,
                })),
              ]}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontWeight: 500 }}>Khoảng cách</span>
            <CustomSelect
              variant="form"
              ariaLabel="Khoảng cách tối đa"
              value={String(f.radius)}
              onChange={(val) => setFilters({ ...f, radius: Number(val) })}
              options={[
                { value: "0", label: "Tất cả" },
                ...[1, 2, 3, 5, 10, 20].map((n) => ({
                  value: String(n),
                  label: `Trong ${n} km`,
                })),
              ]}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontWeight: 500 }}>Tính từ mốc</span>
            <CustomSelect
              variant="form"
              ariaLabel="Tính khoảng cách từ mốc"
              value={String(destinations.find((d) => d.point === origin)?.id ?? 0)}
              onChange={(val) => setFilters({ ...f, location: undefined, origin: Number(val) })}
              options={[
                ...(f.location ? [{ value: "0", label: "Vị trí của bạn" }] : []),
                ...destinations
                  .filter((d) => d.point)
                  .map((d) => ({ value: String(d.id), label: d.point!.label })),
              ]}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontWeight: 500 }}>Thời điểm nên đi</span>
            <CustomSelect
              variant="form"
              ariaLabel="Thời điểm nên đi"
              value={f.period}
              onChange={(val) => setFilters({ ...f, period: val })}
              options={[
                { value: "", label: "Cả ngày" },
                ...["Sáng", "Chiều", "Tối"].map((p) => ({ value: p, label: p })),
              ]}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontWeight: 500 }}>Đánh giá</span>
            <CustomSelect
              variant="form"
              ariaLabel="Mức đánh giá"
              value={String(f.rating)}
              onChange={(val) => setFilters({ ...f, rating: Number(val) })}
              options={[
                { value: "0", label: "Tất cả" },
                ...[3, 4, 4.5, 5].map((n) => ({
                  value: String(n),
                  label: `Từ ${n.toLocaleString("vi-VN")} sao`,
                })),
              ]}
            />
          </div>
        </div>
        <div className="row" role="group" aria-label="Sở thích du lịch">
          <strong>Sở thích</strong>
          {interests.map((t) => {
            const active = f.interests.includes(t);
            return (
              <button
                key={t}
                aria-pressed={active}
                className={"filter-pill" + (active ? " is-active" : "")}
                onClick={() =>
                  setFilters({
                    ...f,
                    interests: active ? f.interests.filter((v) => v !== t) : [...f.interests, t],
                  })
                }
              >
                {t}
              </button>
            );
          })}
        </div>
        <p className="fine">
          Khớp ít nhất một sở thích đã chọn. Ngân sách tính theo mức tối thiểu của các hoạt động gợi
          ý, chưa gồm di chuyển. Khoảng cách tính theo đường thẳng giữa các mốc.
        </p>
        <div className="spread">
          <button className="fine" onClick={() => setFilters({ ...defaults, saved: f.saved })}>
            Đặt lại bộ lọc nâng cao
          </button>
          <button
            className="pill"
            onClick={() => {
              toggle(false);
              requestAnimationFrame(() =>
                document.getElementById("place-results")?.scrollIntoView(),
              );
            }}
          >
            Xem {results.length} điểm đến
          </button>
        </div>
      </div>
    </>
  );
}
