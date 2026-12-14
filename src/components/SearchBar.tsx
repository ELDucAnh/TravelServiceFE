"use client";
import { useEffect, useRef, useState } from "react";
import { normalize } from "@/lib/places";
import { TravelPhoto } from "./TravelPhoto";
import { Compass, MapPin, Search, Send, Check, History, ArrowUpRight } from "lucide-react";
import { useKrung } from "@/context/KrungContext";
import { useRouter } from "next/navigation";

const DISTRICT_OPTIONS = [
  { key: "all", label: "Toàn Bangkok", sub: "Mọi khu vực & góc phố" },
  { key: "riverside", label: "Ven sông Chao Phraya", sub: "Khlong San · Thonburi · Bang Rak" },
  { key: "silom", label: "Silom & Sathorn", sub: "Đô thị · Skybar · Công viên" },
  { key: "sukhumvit", label: "Sukhumvit", sub: "Thonglor · Café boutique" },
  { key: "oldtown", label: "Phố Cổ Charoen Krung", sub: "Nghệ thuật · Di sản thương cảng" },
  { key: "bangna", label: "Bang Na – Bang Kachao", sub: "Sinh thái · Rừng dừa xanh" },
];

const CATEGORY_OPTIONS = [
  { key: "all", label: "Mọi chủ đề", sub: "Di sản, ẩm thực, nghệ thuật, xanh" },
  { key: "heritage", label: "Di sản & Kiến trúc", sub: "Chùa cổ, nhà gỗ, bảo tàng" },
  { key: "cuisine", label: "Ẩm thực bản địa", sub: "Phố đêm, quán gia truyền" },
  { key: "lifestyle", label: "Nghệ thuật & Café", sub: "Gallery, studio, góc check-in" },
  { key: "nature", label: "Thiên nhiên & Thư giãn", sub: "Kênh đào xanh, ốc đảo" },
];

export default function SearchBar({ isReady = true }: { isReady?: boolean }) {
  const {
    districtFilter,
    setDistrictFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    discovery: { results, alternatives },
  } = useKrung();
  const [open, setOpen] = useState<string | null>(null);
  const router = useRouter();
  const [recent, setRecent] = useState<string[]>([]);
  const [highlight, setHighlight] = useState(-1);
  const key = "krung-search-history";
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(stored))
        setRecent(stored.filter((v) => typeof v === "string" && v.length <= 120).slice(0, 5));
    } catch {}
  }, []);
  function save(history: string[]) {
    setRecent(history);
    try {
      localStorage.setItem(key, JSON.stringify(history));
    } catch {}
  }
  const historyMode = !searchQuery.trim() && recent.length > 0;
  const fallback = results.length === 0;
  const options = historyMode
    ? recent.map((name) => ({ name, place: null }))
    : (fallback ? alternatives : results)
        .slice(0, 4)
        .map(({ place }) => ({ name: place.name, place }));
  const menu = open === "keyword" && !!options.length;
  const wrap = useRef<HTMLDivElement>(null);
  const groups = [
    {
      id: "dest",
      title: "Khu vực",
      icon: MapPin,
      options: DISTRICT_OPTIONS,
      value: districtFilter,
      set: setDistrictFilter,
    },
    {
      id: "cal",
      title: "Chủ đề",
      icon: Compass,
      options: CATEGORY_OPTIONS,
      value: categoryFilter,
      set: setCategoryFilter,
    },
  ];
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(null);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  function search(value = searchQuery) {
    const q = value.trim();
    if (q) save([q, ...recent.filter((s) => normalize(s) !== normalize(q))].slice(0, 5));
    setSearchQuery(q);
    setOpen(null);
    setHighlight(-1);
    document.getElementById("krung-search-keyword")?.blur();
    requestAnimationFrame(() => {
      const section = document.getElementById("destinations");
      (section?.classList.contains("map-page")
        ? document.getElementById("place-results")
        : section
      )?.scrollIntoView({ block: "start" });
    });
  }
  function select(index: number) {
    const choice = options[index];
    if (!choice) return;
    if (fallback && choice.place) {
      router.push("/diem-den/" + choice.place.slug);
    } else search(choice.name);
  }
  return (
    <div
      className="search-wrap"
      ref={wrap}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null);
      }}
    >
      <div className={"search-bar" + (isReady ? " is-ready" : "")} role="search">
        {groups.map(({ id, title, icon: Icon, options, value }) => (
          <button
            key={id}
            type="button"
            className={
              "search-field clickable" +
              (id === "dest" ? " search-field--dest" : "") +
              (open === id ? " is-active" : "")
            }
            onClick={() => setOpen(open === id ? null : id)}
            aria-expanded={open === id}
          >
            <Icon className="search-field-icon" size={16} aria-hidden />
            <span className="search-field-text">
              <span className="search-field-label">{title}</span>
              <span className={"search-field-sub" + (value !== "all" ? " has-value" : "")}>
                {options.find((o) => o.key === value)?.label}
              </span>
            </span>
          </button>
        ))}
        <div
          className="search-field search-field--dest keyword-field"
          onClick={() => setOpen("keyword")}
        >
          <Search className="search-field-icon" size={16} aria-hidden />
          <div className="search-field-text" style={{ width: "100%" }}>
            <label htmlFor="krung-search-keyword" className="search-field-label">
              Khám phá
            </label>
            <input
              className="search-keyword-input clickable"
              id="krung-search-keyword"
              placeholder="Hoàng hôn, phố cổ, café..."
              value={searchQuery}
              autoComplete="off"
              maxLength={120}
              role="combobox"
              aria-expanded={menu}
              aria-autocomplete="list"
              aria-controls={menu ? "krung-hints" : undefined}
              aria-activedescendant={menu && highlight >= 0 ? "hint-" + highlight : undefined}
              onFocus={() => {
                setOpen("keyword");
                setHighlight(-1);
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setOpen("keyword");
                setHighlight(-1);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  setOpen("keyword");
                  if (!options.length) return;
                  const next =
                    e.key === "ArrowDown"
                      ? (highlight + 1) % options.length
                      : highlight <= 0
                        ? options.length - 1
                        : highlight - 1;
                  setHighlight(next);
                  requestAnimationFrame(() =>
                    document.getElementById("hint-" + next)?.scrollIntoView({ block: "nearest" }),
                  );
                }
                if (e.key === "Enter") menu && highlight >= 0 ? select(highlight) : search();
              }}
            />
          </div>
        </div>
        <button
          type="button"
          className="search-send clickable"
          onClick={() => search()}
          aria-label="Khám phá điểm đến phù hợp"
        >
          <Send size={17} strokeWidth={2.2} />
        </button>
      </div>
      {menu && (
        <div className="popover is-open hints" onMouseDown={(e) => e.preventDefault()}>
          <div className="spread fine">
            <strong>
              {historyMode
                ? "Tìm kiếm gần đây"
                : fallback
                  ? "Gợi ý ngoài bộ lọc"
                  : searchQuery.trim()
                    ? "Điểm đến phù hợp"
                    : "Gợi ý khám phá"}
            </strong>
            {historyMode && (
              <button
                onClick={() => {
                  save([]);
                  setHighlight(-1);
                }}
              >
                Xóa lịch sử
              </button>
            )}
          </div>
          <div role="listbox" aria-label="Gợi ý tìm kiếm" id="krung-hints">
            {options.map(({ name, place }, i) => (
              <button
                type="button"
                className="dest-opt"
                key={place?.id ?? name}
                role="option"
                aria-selected={i === highlight}
                id={"hint-" + i}
                tabIndex={-1}
                onClick={() => select(i)}
              >
                {place ? <TravelPhoto src={place.photo700} alt="" /> : <History size={16} />}
                <span>
                  {name}
                  {place && <small>{place.area}</small>}
                </span>
                <ArrowUpRight size={15} />
              </button>
            ))}
          </div>
        </div>
      )}
      {groups.map(({ id, value, set, options }) => (
        <div
          key={id}
          className={"popover popover--" + id + (open === id ? " is-open" : "")}
          inert={open !== id}
          aria-hidden={open !== id}
        >
          {options.map((o) => (
            <button
              type="button"
              key={o.key}
              className={"dest-opt clickable" + (value === o.key ? " is-selected" : "")}
              onClick={() => {
                set(o.key);
                setOpen(null);
              }}
            >
              <div>
                <div>{o.label}</div>
                <div style={{ fontSize: "11.5px", color: "var(--light-muted)", fontWeight: 400 }}>
                  {o.sub}
                </div>
              </div>
              {value === o.key && <Check size={15} />}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
