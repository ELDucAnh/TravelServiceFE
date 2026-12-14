import { useState, useEffect } from "react";
import { blank, parsePlan, decodeTrip, type Plan } from "@/lib/trips";

const key = "krung-trips-v2";
export function useTrips() {
  const [trips, setTrips] = useState<Plan[]>([blank()]);
  const [index, select] = useState(0);
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  const [incoming, preview] = useState<Plan>();
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const data = JSON.parse(raw);
        const list: Plan[] = data.trips.map(parsePlan);
        if (!Number.isInteger(data.index) || !list[data.index]) throw Error();
        setTrips(list);
        select(data.index);
      } else {
        const old = localStorage.getItem("krung-plan-v1");
        if (old) setTrips([parsePlan(JSON.parse(old))]);
      }
      setReady(true);
    } catch {
      setWarning("Không đọc được lịch trình. Thay đổi chỉ giữ trong phiên này.");
    }
    function receive() {
      preview(undefined);
      setInvalid(false);
      if (location.hash.startsWith("#trip=")) {
        try {
          preview(decodeTrip(location.hash.slice(6)));
        } catch {
          setInvalid(true);
        }
      }
    }
    receive();
    window.addEventListener("hashchange", receive);
    return () => window.removeEventListener("hashchange", receive);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify({ trips, index }));
      setWarning("");
    } catch {
      setWarning("Không lưu được trên thiết bị. Hãy sao chép lịch trước khi rời trang.");
    }
  }, [trips, index, ready]);
  function dismiss() {
    preview(undefined);
    setInvalid(false);
    history.replaceState(history.state, "", location.pathname + location.search);
  }
  function add(plan: Plan) {
    setTrips([...trips, plan]);
    select(trips.length);
  }
  function remove() {
    setTrips(trips.length === 1 ? [blank()] : trips.filter((_, i) => i !== index));
    select(Math.max(0, index - 1));
  }
  function setPlan(next: Plan) {
    setTrips(trips.map((p, i) => (i === index ? next : p)));
  }
  return {
    trips,
    index,
    select,
    plan: trips[index],
    setPlan,
    ready,
    warning,
    incoming,
    invalid,
    dismiss,
    add,
    remove,
  };
}
