"use client";
import { useEffect, useRef, useState } from "react";
import type { Destination } from "@/types/krung";
import type { LatLngExpression } from "leaflet";
import { useKrung } from "@/context/KrungContext";
import { directions } from "@/lib/places";
import { buildPins } from "@/lib/mapPins";
import { roadKey, describe, type Road } from "@/lib/road";
import { useRoad } from "./useRoad";
import { Heart, Navigation, Maximize, Minimize, Scan, Car, CalendarPlus } from "lucide-react";
import Link from "next/link";
import { TravelPhoto } from "./TravelPhoto";
import { ViewState } from "./ViewState";
import CustomSelect from "./CustomSelect";

export default function TravelMap({
  places,
  route = false,
  day,
  note,
}: {
  places: Destination[];
  route?: boolean;
  day?: string;
  note?: (id: number) => string;
}) {
  const {
    likedIds,
    toggleLike,
    filters,
    destinations,
    discovery: { origin },
  } = useKrung();
  const [selected, setSelected] = useState<number>();
  const [status, setStatus] = useState<"loading" | "ready" | "partial" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const retry = () => setAttempt((n) => n + 1);
  useEffect(() => {
    if (status !== "partial" && status !== "failed") return;
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, [status]);
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<() => void>(() => {});
  const points = places.filter((d) => d.point);
  const current = points.find((d) => d.id === selected) ?? points[0];
  const pins = useRef<ReturnType<typeof buildPins> | null>(null);
  const [full, setFull] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<number>();
  const [requested, request] = useState("");
  const location = route ? undefined : filters.location;
  useEffect(() => {
    setFrom(undefined);
    setSelected(undefined);
    request("");
  }, [location, filters.origin]);
  const start =
    from === 0 && location
      ? location
      : (destinations.find((d) => d.id === from)?.point ??
        (origin === current?.point
          ? (destinations.find((d) => d.point && d.point !== origin)?.point ?? origin)
          : origin));
  const locate = useRef<() => void>(() => {});
  const stops = points.map((p) => p.point!);
  const routeId = route
    ? points.length > 1 && points.length === places.length
      ? roadKey(stops)
      : ""
    : start && current && start !== current.point
      ? roadKey([start, current.point!])
      : "";
  const key = route ? routeId : requested === routeId ? routeId : "";
  const trip = useRoad(key, !!location && start === location);
  const road = trip.road;
  const paint = useRef<((road?: Road) => void) | null>(null);
  const selectedId = useRef(current?.id);
  const geometry = JSON.stringify([
    points.map((p) => [p.id, p.name, p.point, p.categoryKey]),
    location,
  ]);
  const select = (id: number) => {
    setSelected(id);
    pins.current?.focus(id);
  };
  useEffect(() => {
    request("");
    selectedId.current = current?.id;
    pins.current?.highlight();
    const row = strip.current;
    const card = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && card) row.scrollLeft = card.offsetLeft - (row.clientWidth - card.clientWidth) / 2;
  }, [current?.id]);
  useEffect(() => {
    if (!full) return;
    const root = document.documentElement;
    const before = root.style.overflowY;
    root.style.overflowY = "hidden";
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
      if (e.key === "Tab" && host.current) {
        const list = Array.from(
          host.current.querySelectorAll<HTMLElement>(
            "button:not(:disabled),a[href],select,[tabindex='0']",
          ),
        ).filter((el) => el.getClientRects().length && !el.closest("[inert]"));
        const first = list[0],
          last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", escape);
    return () => {
      root.style.overflowY = before;
      document.removeEventListener("keydown", escape);
    };
  }, [full]);
  useEffect(() => {
    if (!wrap.current || !points.length) return;
    let cancelled = false;
    let clean = () => {};
    setStatus("loading");
    let missing = false;
    let loaded = false;
    const timeout = window.setTimeout(() => {
      if (!cancelled) setStatus(loaded ? "partial" : "failed");
    }, 12000);
    import("leaflet")
      .then((L) => {
        if (cancelled || !wrap.current) return;
        const map = L.map(wrap.current, {
          scrollWheelZoom: false,
          zoomAnimation: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          zoomSnap: 0.25,
          attributionControl: true,
        });
        const observer = new ResizeObserver(() => map.invalidateSize({ animate: false }));
        observer.observe(wrap.current);
        clean = () => {
          observer.disconnect();
          map.remove();
          pins.current = null;
          paint.current = null;
          frame.current = () => {};
        };
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        })
          .on("tileload", () => {
            loaded = true;
          })
          .on("tileerror", () => {
            missing = true;
          })
          .on("load", () => {
            if (cancelled) return;
            clearTimeout(timeout);
            setStatus(!loaded ? "failed" : missing ? "partial" : "ready");
            missing = false;
          })
          .addTo(map);
        const coords: LatLngExpression[] = stops.map((p) => [p.lat, p.lng]);
        if (location) {
          locate.current = () => map.setView([location.lat, location.lng], 14);
          const here = L.circleMarker([location.lat, location.lng], {
            radius: 9,
            color: "#fff",
            weight: 3,
            fillColor: "#1267d0",
            fillOpacity: 1,
          }).addTo(map);
          here.bindTooltip("Vị trí của bạn");
        }
        let path = L.polyline([], { interactive: false }).addTo(map);
        const bounds = L.latLngBounds(coords);
        frame.current = () => {
          const area = route && path.getBounds().isValid() ? path.getBounds() : bounds;
          map.fitBounds(area, { padding: [36, 36], maxZoom: 15, animate: false });
        };
        paint.current = (data) => {
          const line: LatLngExpression[] =
            data?.line ?? (route && points.length === places.length ? coords : []);
          path.remove();
          path = L.polyline(line, {
            color: data ? "#a23e15" : "#514337",
            weight: data ? 5 : 3,
            dashArray: data ? undefined : "6 9",
            interactive: false,
          }).addTo(map);
          if (data) {
            map.fitBounds(path.getBounds(), { padding: [42,42], maxZoom: 15, animate:false });
          } else if (route) frame.current();
        };
        frame.current();
        pins.current = buildPins(L, map, points, route, () => selectedId.current, setSelected);
        paint.current(roadRef.current);
      })
      .catch(() => {
        clearTimeout(timeout);
        if (!cancelled) setStatus("failed");
      });
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      clean();
    };
  }, [geometry, route, attempt]);

  const roadRef = useRef(road);
  useEffect(() => {
    roadRef.current = road;
    paint.current?.(road);
  }, [road]);
  if (!current)
    return (
      <ViewState
        icon="map"
        title="Chưa có tọa độ"
        action={
          <Link href="/#destinations" className="pill">
            Xem danh sách
          </Link>
        }
      >
        Bạn vẫn có thể xem thông tin của từng điểm đến.
      </ViewState>
    );
  const saved = likedIds.includes(current.id);
  return (
    <div
      ref={host}
      role={full ? "dialog" : undefined}
      aria-modal={full || undefined}
      aria-label={full ? "Bản đồ toàn màn hình" : undefined}
      className={"atlas" + (route ? " day-map" : "") + (full ? " atlas-full" : "")}
    >
      <div className="map-window">
        <div
          ref={wrap}
          className="map-surface"
          inert={status === "failed" || status === "loading"}
          aria-label="Bản đồ Bangkok"
        />
        {status === "loading" && (
          <div className="map-loading skeleton" role="status">
            Đang tải bản đồ…
          </div>
        )}
        {status === "failed" && (
          <div className="map-failure">
            <ViewState
              icon="map"
              title="Chưa tải được bản đồ"
              action={
                <button className="pill" onClick={retry}>
                  Thử lại
                </button>
              }
            >
              Bạn vẫn có thể chọn mốc và xem thông tin điểm đến.
            </ViewState>
          </div>
        )}
        {location && (
          <button
            className="fit fit-here"
            aria-label="Xem vị trí của tôi"
            onClick={() => locate.current()}
          >
            <Navigation size={19} />
          </button>
        )}
        <button
          className="fit expand-map"
          aria-label={full ? "Thoát toàn màn hình" : "Toàn màn hình"}
          onClick={() => setFull(!full)}
        >
          {full ? <Minimize size={19} /> : <Maximize size={19} />}
        </button>
        <button
          className="fit fit-all"
          disabled={status === "failed" || status === "loading"}
          aria-label="Xem tất cả các mốc"
          onClick={() => frame.current()}
        >
          <Scan size={20} />
        </button>
      </div>
      <div className="map-info">
        {day && (
          <h3>
            {day} · {points.length} điểm dừng
          </h3>
        )}
        {status === "partial" && (
          <p role="status" className="inline-warning">
            Bản đồ chưa tải đầy đủ. <button onClick={retry}>Thử lại</button>
          </p>
        )}
        <div className="fine" style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "8px" }}>
          <span>Điểm đang chọn</span>
          <CustomSelect
            variant="form"
            ariaLabel="Chọn mốc bản đồ"
            value={String(current.id)}
            onChange={(val) => select(Number(val))}
            options={points.map((p, i) => ({
              value: String(p.id),
              label: `${i + 1}. ${p.point!.label}`,
            }))}
          />
        </div>
        {!route && <TravelPhoto src={current.photo700} alt="" />}
        <h3>
          <Link href={"/diem-den/" + current.slug}>{current.name} ↗</Link>
        </h3>
        <p className="fine">
          {current.bestTime} · {current.durationSuggest}
          {note?.(current.id) && <strong className="search-meta">{note(current.id)}</strong>}
        </p>
        <div className="row">
          <a className="pill" href={directions(current.point!)} target="_blank" rel="noreferrer">
            <Navigation size={15} />
            Chỉ đường
          </a>
          {!route && (
            <>
              <button className="pill" aria-pressed={saved} onClick={() => toggleLike(current.id)}>
                <Heart size={15} fill={saved ? "currentColor" : "none"} />
                {saved ? "Đã lưu" : "Lưu"}
              </button>
              <Link className="pill" href={"/hanh-trinh?them=" + current.id}>
                <CalendarPlus size={15} />
                Thêm vào lịch
              </Link>
            </>
          )}
        </div>
        <div className="road-info">
          {!route && (
            <>
              <div className="fine" style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "8px" }}>
                <span>Đi ô tô từ</span>
                <CustomSelect
                  variant="form"
                  ariaLabel="Chọn điểm xuất phát"
                  value={String(
                    start === location && location
                      ? 0
                      : (destinations.find((p) => p.point === start)?.id ?? ""),
                  )}
                  onChange={(val) => {
                    setFrom(Number(val));
                    request("");
                  }}
                  options={[
                    ...(location ? [{ value: "0", label: "Vị trí của bạn" }] : []),
                    ...destinations
                      .filter((d) => d.point)
                      .map((d) => ({ value: String(d.id), label: d.point!.label })),
                  ]}
                />
              </div>
              {!routeId ? (
                <p className="fine">Chọn mốc khác để tính đường đến đây.</p>
              ) : (
                !key && (
                  <>
                    {start === location && (
                      <p className="fine">Khi tính tuyến, tọa độ của bạn sẽ được gửi đến OSRM.</p>
                    )}
                    <button className="pill" onClick={() => request(routeId)}>
                      <Car size={16} />
                      Tính tuyến
                    </button>
                  </>
                )
              )}
            </>
          )}
          {route && !key && (
            <p className="fine">
              {places.length < 2
                ? "Thêm một điểm dừng để xem tuyến trong ngày."
                : "Cần đủ tọa độ cho mỗi điểm dừng để tính tuyến."}
            </p>
          )}
          {key && (
            <div role="status">
              {road ? (
                <>
                  <strong>
                    <Car size={17} /> {describe(road)}
                  </strong>
                {!route && <button className="clear-road" onClick={() => {request("");frame.current()}}>Ẩn tuyến đường</button>}
                  {route &&
                    road.legs.map((leg, i) => (
                      <button
                        className="leg"
                        key={points[i].id}
                        onClick={() => select(points[i + 1].id)}
                      >
                        <span>
                          {i + 1} → {i + 2}
                        </span>
                        {describe(leg)}
                      </button>
                    ))}
                  <p className="fine">
                    Ước tính theo đường ô tô giữa các mốc, chưa tính kẹt xe.{" "}
                    <a href="https://project-osrm.org/" target="_blank" rel="noreferrer">
                      OSRM ↗
                    </a>
                  </p>
                </>
              ) : trip.failed ? (
                <p className="fine">
                  Không tính được đường đi. {route && "Nét đứt chỉ thể hiện thứ tự ghé. "}
                  <button onClick={trip.retry}>Thử lại</button>
                </p>
              ) : (
                <p className="fine">Đang tính tuyến ô tô…</p>
              )}
            </div>
          )}
        </div>
        {points.length !== places.length && (
          <p className="fine">{places.length - points.length} điểm chưa có tọa độ.</p>
        )}
      </div>
      <div ref={strip} className="map-cards" role="group" aria-label="Điểm đến trên bản đồ">
        {points.map((p, i) => (
          <button
            key={p.id}
            aria-pressed={p.id === current.id}
            onClick={() => select(p.id)}
            className={"map-card kind-" + p.categoryKey}
          >
            <TravelPhoto src={p.photo700} loading="lazy" alt="" />
            <span>
              <small>
                {route ? i + 1 + ". " : ""}
                {p.categoryLabel}
              </small>
              {p.name}
              {!route && note?.(p.id) && <small>{note(p.id)}</small>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
