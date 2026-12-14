"use client";
import { useEffect, useRef, useState } from "react";
import { LocateFixed, LoaderCircle } from "lucide-react";
import { useKrung } from "@/context/KrungContext";

export default function NearMe() {
  const { filters, setFilters, setSortMode, showToast } = useKrung();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const version = useRef(0);
  useEffect(
    () => () => {
      version.current++;
    },
    [],
  );
  function locate() {
    setError("");
    if (filters.location) {
      setFilters((f) => ({ ...f, location: undefined, radius: 0 }));
      setSortMode("featured");
      return;
    }
    if (!navigator.geolocation) {
      setError("Trình duyệt không hỗ trợ định vị. Hãy chọn mốc trong Bộ lọc.");
      return;
    }
    const request = ++version.current;
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (request !== version.current) return;
        setBusy(false);
        setFilters((f) => ({
          ...f,
          origin: 0,
          location: { lat: coords.latitude, lng: coords.longitude, label: "Vị trí của bạn" },
        }));
        setSortMode("nearest");
        showToast("Đã sắp xếp theo khoảng cách từ vị trí của bạn.");
      },
      (err) => {
        if (request !== version.current) return;
        setBusy(false);
        setError(
          err.code === 1
            ? "Chưa được phép định vị. Bạn có thể chọn mốc trong Bộ lọc hoặc cho phép vị trí trong trình duyệt."
            : "Chưa xác định được vị trí. Thử lại hoặc chọn mốc trong Bộ lọc.",
        );
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  }
  return (
    <>
      <button
        className={"see-all-btn map-link" + (filters.location ? " is-active" : "")}
        disabled={busy}
        aria-pressed={!!filters.location}
        onClick={locate}
      >
        {busy ? <LoaderCircle size={16} /> : <LocateFixed size={16} />}
        {busy ? "Đang định vị…" : filters.location ? "Tắt vị trí" : "Gần tôi"}
      </button>
      {error && (
        <p role="alert" className="geo-error">
          {error}
        </p>
      )}
    </>
  );
}
