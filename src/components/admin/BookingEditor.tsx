"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookingProgress,
  isFinal,
  type Order,
} from "@/components/BookingProgress";
import { useWorkspace, sendTravel } from "@/context/Workspace";
import { contentChanged } from "@/lib/account";
import {
  FLIGHT_BOOKING_STATUS_META,
  type FlightBookingStatus,
} from "@/types/flight";

const nextStates: Record<FlightBookingStatus, FlightBookingStatus[]> = {
  MOI: ["DA_LIEN_HE", "DA_XAC_NHAN", "DA_XUAT_VE", "HUY"],
  DA_LIEN_HE: ["DA_XAC_NHAN", "DA_XUAT_VE", "HUY"],
  DA_XAC_NHAN: ["DA_XUAT_VE", "HOAN_THANH", "HUY"],
  DA_XUAT_VE: ["HOAN_THANH", "HUY"],
  HOAN_THANH: [],
  HUY: [],
};

export default function BookingEditor({
  order,
  onSaved,
}: {
  order: Order;
  onSaved: () => void;
}) {
  const flight = "flightId" in order;
  const review = !!order.cancelRequestedAt;
  const [status, setStatus] = useState<string>(review ? "" : order.status);
  const [pnr, setPnr] = useState(flight ? order.pnr : "");
  const [note, setNote] = useState(review ? "" : order.adminNote);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const { refresh } = useWorkspace();
  const router = useRouter();
  const decline = review && status === order.status;
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (saving || !status) return;
    if (
      (status === "HUY" || status === "HOAN_THANH") &&
      !window.confirm(
        "Xác nhận " +
          (status === "HUY" ? "hủy" : "hoàn thành") +
          " đơn " +
          order.code +
          "? Không thể đổi lại trạng thái.",
      )
    )
      return;
    setSaving(true);
    setError("");
    try {
      await sendTravel(
        {
          op: "booking",
          id: order.id,
          status,
          version: order.updatedAt,
          pnr: flight && pnr.trim() ? pnr.trim() : undefined,
          note: decline ? "Từ chối hủy đơn. " + note.trim() : note.trim(),
        },
        true,
      );
      await refresh();
      router.refresh();
      contentChanged();
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể lưu thay đổi.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div>
      <BookingProgress order={order} />
      {flight && order.pnr && (
        <p>
          Mã PNR hãng cấp <strong>{order.pnr}</strong>
        </p>
      )}
      {order.adminNote && (
        <p style={{ fontSize: 13, marginBlock: 12, overflowWrap: "anywhere" }}>
          Phản hồi gần nhất · {order.adminNote}
        </p>
      )}
      {isFinal(order) ? (
        <p>Đơn đã kết thúc.</p>
      ) : (
        <form
          onSubmit={save}
          style={{ display: "grid", gap: 14, marginTop: 16 }}
        >
          <label className="form-label">
            {review ? "Xử lý yêu cầu hủy" : "Trạng thái xử lý"}
            <select
              id="reg-status"
              className="form-input"
              required
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {review ? (
                <>
                  <option value="" disabled>
                    Chọn quyết định
                  </option>
                  <option value="HUY">Duyệt hủy đơn</option>
                  <option value={order.status}>
                    Từ chối hủy, giữ nguyên đơn
                  </option>
                </>
              ) : (
                [order.status, ...nextStates[order.status]]
                  .filter((v) => flight || v !== "DA_XUAT_VE")
                  .map((v) => (
                    <option key={v} value={v}>
                      {v === "MOI"
                        ? "Mới tiếp nhận"
                        : FLIGHT_BOOKING_STATUS_META[v].label}
                    </option>
                  ))
              )}
            </select>
          </label>
          {flight && !review && status !== "HUY" && (
            <label className="form-label">
              Mã PNR hãng cấp{" "}
              {status === "DA_XUAT_VE" ? "(bắt buộc)" : "(nếu có)"}
              <input
                className="form-input"
                pattern="[A-Z0-9]{5,10}"
                title="5 đến 10 chữ cái hoặc chữ số"
                maxLength={10}
                required={status === "DA_XUAT_VE" || !!order.pnr}
                value={pnr}
                onChange={(e) => setPnr(e.target.value.toUpperCase())}
                placeholder="Ví dụ 7XK9LM"
              />
            </label>
          )}
          <label className="form-label">
            {decline ? "Lý do từ chối hủy" : "Phản hồi cho khách"}
            <textarea
              className="form-input"
              id="admin-note"
              value={note}
              required={decline}
              maxLength={3900}
              onChange={(e) => setNote(e.target.value)}
              style={{ height: 98, padding: 12 }}
            />
          </label>
          {error && (
            <p role="alert" style={{ color: "#a7253b" }}>
              {error}
            </p>
          )}
          <button
            type="submit"
            className="btn-primary"
            disabled={saving || !status || (decline && !note.trim())}
          >
            {saving ? "Đang lưu…" : "Lưu cập nhật"}
          </button>
        </form>
      )}
    </div>
  );
}
