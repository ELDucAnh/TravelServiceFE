"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { Workspace } from "@/lib/travel";

const empty: Workspace = {
  registrations: [],
  flightBookings: [],
  contactInquiries: [],
  notifications: [],
  savedComboIds: [],
  savedFlightIds: [],
  likedIds: [],
  recent: [],
  scores: {},
  receipts: [],
};
const Context = createContext<{
  data: Workspace;
  ready: boolean;
  refresh: () => Promise<void>;
} | null>(null);
export function useWorkspace() {
  const value = useContext(Context);
  if (!value) throw Error("Missing workspace");
  return value;
}

export async function sendTravel<T>(body: object, admin = false): Promise<T> {
  const response = await fetch(admin ? "/api/admin/travel" : "/api/travel", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Không thể lưu dữ liệu.");
  return result;
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const admin = path.startsWith("/admin");
  const [state, setState] = useState<{ data: Workspace; admin: boolean }>();
  const [error, setError] = useState(false);
  const seq = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++seq.current;
    try {
      const res = await fetch("/api/travel" + (admin ? "?admin=1" : ""), {
        cache: "no-store",
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      if (current === seq.current) {
        setState({ data, admin });
        setError(false);
      }
    } catch {
      if (current === seq.current) setError(true);
    }
  }, [admin]);
  useEffect(() => {
    void refresh();
    const reload = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", reload);
    return () => {
      document.removeEventListener("visibilitychange", reload);
    };
  }, [refresh]);
  const ready = state?.admin === admin;
  return (
    <Context.Provider
      value={{ data: ready ? state.data : empty, ready, refresh }}
    >
      {error && (
        <div className="toast-pill" role="alert">
          Không tải được dữ liệu cá nhân.{" "}
          <button onClick={refresh}>Thử lại</button>
        </div>
      )}
      {children}
    </Context.Provider>
  );
}
