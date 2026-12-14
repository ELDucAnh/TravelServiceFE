"use client";
import { ViewState } from "@/components/ViewState";
import { TravelPhoto } from "@/components/TravelPhoto";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Heart, Map as MapIcon, LayoutGrid, MapPin, Star, X } from "lucide-react";
import { useKrung } from "@/context/KrungContext";
import { Destination } from "@/types/krung";
import NearMe from "./NearMe";
import SearchFilters from "./SearchFilters";
import { defaults } from "@/lib/places";
import TravelMap from "./TravelMap";
import SearchBar from "./SearchBar";

const DISTRICT_FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "riverside", label: "Ven sông Chao Phraya" },
  { key: "silom", label: "Silom & Sathorn" },
  { key: "sukhumvit", label: "Sukhumvit" },
  { key: "oldtown", label: "Phố Cổ" },
  { key: "bangna", label: "Bang Na" },
];

export function DestinationCard({ destination: d }: { destination: Destination }) {
  const { likedIds, toggleLike, openDetail } = useKrung();
  const saved = likedIds.includes(d.id);
  const rating = Number(d.rating.replace(",", "."));
  return (
    <article className="stay-card clickable">
      <button
        className="place-preview"
        aria-label={"Khám phá " + d.name + " tại " + d.area}
        onClick={(e) => openDetail(d, e.currentTarget.getBoundingClientRect())}
      >
        <TravelPhoto
          className="stay-card-img"
          loading="lazy"
          src={d.photo700}
          alt={d.name + " — " + d.area}
        />
        <span className="stay-card-grad" aria-hidden />
        <span className="price-pill" style={{ fontSize: "11.5px", padding: "5px 11px" }}>
          {d.categoryLabel}
        </span>
        <span className="stay-card-meta">
          <span className="stay-card-name">{d.name}</span>
          <span className="stay-card-loc">
            <MapPin size={12} strokeWidth={2} />
            {d.area}
          </span>
          <span className="stay-card-rating">
            <span className="stars-yellow" aria-hidden>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  style={{ fill: n <= Math.round(rating) ? "currentColor" : "transparent" }}
                />
              ))}
            </span>
            <span>
              {d.reviewsCount ? d.rating : "Chưa đánh giá"}
              {d.likesCount > 0 ? " · " + d.likesCount + " yêu thích" : ""}
            </span>
          </span>
        </span>
      </button>
      <button
        className={"heart-btn clickable" + (saved ? " is-liked" : "")}
        aria-pressed={saved}
        aria-label={(saved ? "Bỏ lưu " : "Lưu ") + d.name}
        onClick={() => toggleLike(d.id)}
      >
        <Heart aria-hidden />
      </button>
    </article>
  );
}

function CardSlot({ place, index, note }: { place: Destination; index: number; note: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!slot.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(slot.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={slot}
      className={"card-slot" + (visible ? " is-inview" : "")}
      style={{ "--cd": (index % 4) * 90 + "ms" } as React.CSSProperties}
    >
      <DestinationCard destination={place} />
      {note && <p className="fine search-meta">{note}</p>}
    </div>
  );
}

export default function DestinationsSection({ map = false }: { map?: boolean }) {
  const {
    destinations,
    likedIds,
    categoryFilter,
    setCategoryFilter,
    districtFilter,
    setDistrictFilter,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    discovery: { results, alternatives, origin },
    sortMode,
    setSortMode,
  } = useKrung();
  const saved = filters.saved;
  useEffect(() => {
    if (map || window.location.hash !== "#destinations") return;
    const frame = requestAnimationFrame(() => {
      document.getElementById("destinations")?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [map]);
  const filtered = results.map((r) => r.place);
  const note = (id: number) => {
    const row = results.find((r) => r.place.id === id);
    return [
      filters.budget && "Từ " + row?.cost + " THB",
      (filters.radius || filters.location || sortMode === "nearest") &&
        row?.km != null &&
        row.km.toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " km",
      !map && filters.period && row?.place.bestTime,
    ]
      .filter(Boolean)
      .join(" · ");
  };
  const reset = () => {
    setDistrictFilter("all");
    setCategoryFilter("all");
    setSearchQuery("");
    setFilters(defaults);
    setSortMode("featured");
  };
  const filteredBy =
    filters.location ||
    sortMode === "nearest" ||
    filters.budget ||
    filters.radius ||
    filters.period ||
    filters.interests.length ||
    filters.rating ||
    saved ||
    districtFilter !== "all" ||
    categoryFilter !== "all" ||
    searchQuery.trim();
  return (
    <section id="destinations" className={map ? "map-page" : "stays"}>
      <div className="stays-header">
        <div>
          {map ? (
            <h1 className="section-title">Bản Đồ Bangkok</h1>
          ) : (
            <>
              <h2 className="section-title">Điểm Đến &amp; Góc Phố Bangkok Tinh Tuyển</h2>
              <p className="section-sub">
                Từ bến thuyền gỗ ven sông Chao Phraya đến những con hẻm nghệ thuật và ốc đảo xanh —
                chọn địa điểm bạn muốn ghé để xem câu chuyện, mẹo bản địa và lưu vào hành trình
                riêng.
              </p>
            </>
          )}
        </div>
        <div className="row">
          {map && <NearMe />}
          <Link
            className="see-all-btn map-link clickable"
            href={map ? "/#destinations" : "/ban-do"}
          >
            {map ? (
              <>
                <LayoutGrid size={15} />
                Danh sách
              </>
            ) : (
              <>
                <MapIcon size={15} />
                Bản đồ
              </>
            )}
          </Link>
          <button
            className={"see-all-btn clickable" + (saved ? " is-active" : "")}
            aria-pressed={saved}
            onClick={() => setFilters({ ...filters, saved: !saved })}
          >
            {saved ? "Xem Tất Cả" : likedIds.length ? "Đã Lưu (" + likedIds.length + ")" : "Đã Lưu"}
          </button>
        </div>
      </div>
      {map && <SearchBar />}
      <div className="filter-strip">
        <div className="filter-pills" role="group" aria-label="Lọc theo khu vực Bangkok">
          {DISTRICT_FILTERS.map((f) => (
            <button
              key={f.key}
              className={"filter-pill clickable" + (districtFilter === f.key ? " is-active" : "")}
              onClick={() => setDistrictFilter(f.key)}
              aria-pressed={districtFilter === f.key}
            >
              {f.label}
            </button>
          ))}
        </div>
        <SearchFilters />
      </div>
      <div id="place-results" />
      {filteredBy && (
        <p className="results" role="status">
          {filtered.length} điểm đến
          {[
            searchQuery && "“" + searchQuery + "”",
            categoryFilter !== "all" &&
              (
                {
                  heritage: "Di sản",
                  cuisine: "Ẩm thực",
                  nature: "Thiên nhiên",
                  lifestyle: "Nghệ thuật & Café",
                } as Record<string, string>
              )[categoryFilter],
            filters.period,
            filters.budget && "≤ " + filters.budget + " THB",
            filters.radius
              ? filters.radius + " km từ " + origin?.label
              : (filters.location || sortMode === "nearest") &&
                "Từ " + origin?.label + " · đường thẳng",
            filters.rating && "≥ " + filters.rating + " ★",
            ...filters.interests,
          ]
            .filter(Boolean)
            .map((label, i) => (
              <span key={i}>{label}</span>
            ))}
          <button onClick={reset}>
            <X size={15} />
            Xóa bộ lọc
          </button>
        </p>
      )}
      {!filtered.length ? (
        <>
          <ViewState
            icon={
              !destinations.length ? "explore" : saved && !likedIds.length ? "favorites" : "search"
            }
            title={
              !destinations.length
                ? "Chưa có điểm đến"
                : saved && !likedIds.length
                  ? "Chưa có điểm đã lưu"
                  : "Không tìm thấy điểm đến phù hợp"
            }
            action={
              destinations.length ? (
                <button className="pill" onClick={reset}>
                  Xem tất cả điểm đến
                </button>
              ) : null
            }
          >
            {!destinations.length
              ? "Krung Travel đang cập nhật danh sách điểm đến."
              : saved && !likedIds.length
                ? "Nhấn biểu tượng trái tim để lưu những nơi bạn muốn ghé."
                : "Thử một từ khóa ngắn hơn hoặc bỏ bớt bộ lọc."}
          </ViewState>
          {!!alternatives.length && (
            <div className="similar-options">
              <h3 className="detail-subhead">Gợi ý ngoài bộ lọc</h3>
              {alternatives.map(({ place }) => (
                <Link key={place.id} href={"/diem-den/" + place.slug}>
                  <TravelPhoto src={place.photo700} alt="" />
                  <span>
                    {place.name}
                    <small>
                      {place.area} · {place.durationSuggest}
                    </small>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </>
      ) : map ? (
        <>
          <TravelMap places={filtered} note={note} />
          {filtered
            .filter((p) => !p.point)
            .map((d) => (
              <Link className="pill" key={d.id} href={"/diem-den/" + d.slug}>
                {d.name}
              </Link>
            ))}
        </>
      ) : (
        <div className="stays-grid">
          {filtered.map((d, index) => (
            <CardSlot key={d.id} place={d} index={index} note={note(d.id)} />
          ))}
        </div>
      )}
    </section>
  );
}
