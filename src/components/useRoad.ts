"use client";
import { useState, useEffect } from "react";
import { getRoad, type Road } from "@/lib/road";

export function useRoad(key: string, personal: boolean) {
  const [attempt, increment] = useState(0);
  const [state, set] = useState<{ key: string; failed?: boolean; road?: Road }>({ key: "" });
  useEffect(() => {
    if (!key) {
      set({ key: "" });
      return;
    }
    const ac = new AbortController();
    set({ key });
    const timeout = setTimeout(() => {
      ac.abort();
      set({ key, failed: true });
    }, 16000);
    const timer = setTimeout(() => {
      getRoad(key, ac.signal, personal)
        .then((road) => {
          if (!ac.signal.aborted) set({ key, road });
        })
        .catch(() => {
          if (!ac.signal.aborted) set({ key, failed: true });
        })
        .finally(() => clearTimeout(timeout));
    }, 350);
    return () => {
      clearTimeout(timer);
      clearTimeout(timeout);
      ac.abort();
    };
  }, [key, attempt, personal]);
  return {
    road: state.key === key ? state.road : undefined,
    failed: state.key === key && state.failed,
    retry: () => increment((n) => n + 1),
  };
}
