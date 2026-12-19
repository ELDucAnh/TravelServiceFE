import { useState, useEffect, useRef } from "react";
import { blank, parsePlan, decodeTrip, type Plan } from "@/lib/trips";

import { sendTravel } from "@/context/Workspace";
export function useTrips() {
  const [trips, setTrips] = useState<Plan[]>([blank()]);
  const [index, select] = useState(0);
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  const [incoming, preview] = useState<Plan>();
  const [invalid, setInvalid] = useState(false);
  const revision = useRef(0);
  const last = useRef("");
  const saves = useRef(Promise.resolve());
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/travel?plans=1", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw Error();
        const data = await res.json();
        const list: Plan[] = data.trips.length
          ? data.trips.map(parsePlan)
          : [blank()];
        if (controller.signal.aborted) return;
        const active = list[data.index] ? data.index : 0;
        last.current = JSON.stringify({ trips: list, index: active });
        revision.current = data.revision;
        setTrips(list);
        select(active);
        setReady(true);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setWarning(
            "Chưa đọc được lịch trình. Hãy tải lại trước khi chỉnh sửa.",
          );
      });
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
    return () => {
      controller.abort();
      window.removeEventListener("hashchange", receive);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const snapshot = JSON.stringify({ trips, index });
    if (snapshot === last.current) return;
    last.current = snapshot;
    saves.current = saves.current.then(async () => {
      try {
        const result = await sendTravel<{ revision: number }>({
          op: "savePlans",
          trips,
          index,
          revision: revision.current,
        });
        revision.current = result.revision;
        setWarning("");
      } catch (e) {
        setWarning(
          e instanceof Error ? e.message : "Chưa lưu được lịch trình.",
        );
      }
    });
  }, [trips, index, ready]);
  function dismiss() {
    preview(undefined);
    setInvalid(false);
    history.replaceState(
      history.state,
      "",
      location.pathname + location.search,
    );
  }
  function add(plan: Plan) {
    setTrips([...trips, plan]);
    select(trips.length);
  }
  function remove() {
    setTrips(
      trips.length === 1 ? [blank()] : trips.filter((_, i) => i !== index),
    );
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
