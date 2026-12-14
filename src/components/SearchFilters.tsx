"use client";
import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useKrung } from "@/context/KrungContext";
import { defaults, interests } from "@/lib/places";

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
        <select
          className="sort-select"
          aria-label="Sắp xếp điểm đến"
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value as typeof sortMode)}
        >
          <option value="featured">Nổi bật</option>
          <option value="nearest">Gần nhất</option>
          <option value="popular">Yêu thích nhất</option>
          <option value="rating">Điểm cao nhất</option>
          <option value="top-rated">Nhiều bình chọn</option>
        </select>
      </div>
      <div hidden={!open} id="advanced-options">
        <div className="filter-fields">
          <label>
            Ngân sách / người
            <select
              value={f.budget}
              onChange={(e) => setFilters({ ...f, budget: +e.target.value })}
            >
              <option value={0}>Tất cả</option>
              {[100, 150, 200, 300, 500].map((n) => (
                <option key={n} value={n}>
                  Đến {n} THB
                </option>
              ))}
            </select>
          </label>
          <label>
            Khoảng cách
            <select
              value={f.radius}
              onChange={(e) => setFilters({ ...f, radius: +e.target.value })}
            >
              <option value={0}>Tất cả</option>
              {[1, 2, 3, 5, 10, 20].map((n) => (
                <option key={n} value={n}>
                  Trong {n} km
                </option>
              ))}
            </select>
          </label>
          <label>
            Tính từ mốc
            <select
              value={destinations.find((d) => d.point === origin)?.id ?? 0}
              onChange={(e) => setFilters({ ...f, location: undefined, origin: +e.target.value })}
            >
              {f.location && <option value={0}>Vị trí của bạn</option>}
              {destinations
                .filter((d) => d.point)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.point!.label}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Thời điểm nên đi
            <select value={f.period} onChange={(e) => setFilters({ ...f, period: e.target.value })}>
              <option value="">Cả ngày</option>
              {["Sáng", "Chiều", "Tối"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            Đánh giá
            <select
              value={f.rating}
              onChange={(e) => setFilters({ ...f, rating: +e.target.value })}
            >
              <option value={0}>Tất cả</option>
              {[3, 4, 4.5, 5].map((n) => (
                <option key={n} value={n}>
                  Từ {n.toLocaleString("vi-VN")} sao
                </option>
              ))}
            </select>
          </label>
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
