"use client";

import { useState } from "react";
import { Clock3 } from "lucide-react";
import { sendTravel, useWorkspace } from "@/context/Workspace";
import type { ComboRegistration } from "@/types/combo";
import type { FlightBooking } from "@/types/flight";

export type Order = ComboRegistration | FlightBooking;
export function isFinal(order: Order) {
  return order.status === "HUY" || order.status === "HOAN_THANH";
}

const labels = {
  PENDING: "Đã nhận yêu cầu",
  CONTACTED: "Đã liên hệ",
  CONFIRMED: "Đã xác nhận giữ chỗ",
  COMPLETED: "Đã hoàn thành",
  CANCELLED: "Đã hủy",
  CANCEL_REQUEST: "Khách yêu cầu hủy",
  CANCEL_DECLINED: "Đã từ chối yêu cầu hủy",
  ISSUED: "Đã xuất vé",
};
const dateFormat = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  dateStyle: "short",
  timeStyle: "short",
});

export function BookingProgress({
  order,
  customer = false,
}: {
  order: Order;
  customer?: boolean;
}) {
  const { refresh } = useWorkspace();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function requestCancel() {
    if (
      pending ||
      !window.confirm(
        "Gửi yêu cầu hủy đơn " +
          order.code +
          "? Đơn vẫn giữ trạng thái hiện tại đến khi nhân viên duyệt.",
      )
    )
      return;
    setPending(true);
    setError("");
    try {
      await sendTravel({
        op: "requestCancel",
        id: order.id,
        version: order.updatedAt,
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa gửi được yêu cầu.");
    } finally {
      setPending(false);
    }
  }
  return (
    <section style={{ fontSize: 13, lineHeight: 1.6, marginBlock: 12 }}>
      <h3
        style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 15 }}
      >
        <Clock3 size={16} />
        Lịch sử đơn
      </h3>
      <ol
        style={{
          listStyle: "none",
          borderLeft: "2px solid #f39419",
          paddingLeft: 12,
          marginBlock: 12,
        }}
      >
        {order.history.map(({ at, status, event }, index) => (
          <li
            key={index}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 8,
              flexWrap: "wrap",
              paddingBlock: 3,
            }}
          >
            <strong>{labels[event === "STATUS" ? status : event]}</strong>
            <time dateTime={at} style={{ color: "var(--muted)" }}>
              {dateFormat.format(new Date(at))}
            </time>
          </li>
        ))}
      </ol>
      {order.cancelRequestedAt ? (
        <p
          role="status"
          style={{
            color: "#8d4500",
            background: "#fff1e0",
            padding: 10,
            borderRadius: 10,
          }}
        >
          Đang chờ duyệt hủy. Chỗ đã xác nhận vẫn được giữ đến khi duyệt.
        </p>
      ) : (
        customer &&
        !isFinal(order) && (
          <button
            type="button"
            className="clickable"
            disabled={pending}
            onClick={requestCancel}
            style={{
              color: "#ad2346",
              fontWeight: 600,
              border: "1px solid #f0cad3",
              padding: "8px 14px",
              borderRadius: 12,
            }}
          >
            {pending ? "Đang gửi…" : "Yêu cầu hủy đơn"}
          </button>
        )
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
