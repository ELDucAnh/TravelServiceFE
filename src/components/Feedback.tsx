"use client";

import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck, Info, WifiOff, X } from "lucide-react";

export type NoticeKind = "success" | "error" | "info";
export type Notice = { message: string; kind: NoticeKind };
const icons = { success: CircleCheck, error: CircleAlert, info: Info };

export function Feedback({
  notice,
  dismiss,
  announce,
}: {
  notice: Notice | null;
  dismiss: () => void;
  announce: (message: string, kind?: NoticeKind) => void;
}) {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const disconnect = () => setOffline(true);
    const reconnect = () => {
      setOffline(false);
      announce("Đã kết nối lại.");
    };
    setOffline(!navigator.onLine);
    window.addEventListener("offline", disconnect);
    window.addEventListener("online", reconnect);
    return () => {
      window.removeEventListener("offline", disconnect);
      window.removeEventListener("online", reconnect);
    };
  }, [announce]);

  const Icon = icons[notice?.kind ?? "info"];
  return (
    <div className="feedback-stack">
      {offline && (
        <div className="feedback offline" role="status">
          <WifiOff size={18} />
          Mất kết nối. Một số tính năng tạm gián đoạn.
        </div>
      )}
      {notice && (
        <div
          className={"feedback " + notice.kind}
          role={notice.kind === "error" ? "alert" : "status"}
        >
          <Icon size={19} />
          <span>{notice.message}</span>
          <button type="button" onClick={dismiss} aria-label="Đóng thông báo">
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
