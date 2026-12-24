"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Plane, X } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import {
  CABIN_CLASS_META,
  CabinClass,
  FlightBooking,
  TRIP_TYPE_META,
} from "@/types/flight";
import { baggageFees, flightTotal } from "@/lib/booking";

const EXTRA_BAGGAGE_OPTIONS = Object.keys(baggageFees);

const SEAT_OPTIONS = [
  "Ngẫu nhiên miễn phí",
  "Ghế cạnh cửa sổ",
  "Ghế gần lối đi",
  "Hàng ghế đầu rộng chân",
  "Xếp cả nhóm ngồi cạnh nhau",
];

const MEAL_OPTIONS = [
  "Suất ăn tiêu chuẩn",
  "Suất ăn chay (VGML)",
  "Suất ăn hải sản",
  "Suất ăn trẻ em",
  "Không ăn thịt heo (Halal / MOML)",
];

export default function FlightBookingModal() {
  const {
    flightModalItem,
    flightModalOptions,
    closeFlightModal,
    currentUser,
    formatMoney,
    submitFlightBooking,
  } = useComboCms();

  const [step, setStep] = useState<1 | 2>(1);
  const [cabinClass, setCabinClass] = useState<CabinClass>("ECONOMY");
  const [departDate, setDepartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [extraBaggage, setExtraBaggage] = useState(EXTRA_BAGGAGE_OPTIONS[0]);
  const [seatPreference, setSeatPreference] = useState(SEAT_OPTIONS[0]);
  const [mealPreference, setMealPreference] = useState(MEAL_OPTIONS[0]);
  const [note, setNote] = useState("");
  const [agreed, setAgreed] = useState(false);
  const requestId = React.useRef("");
  const [sending,setSending]=useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<FlightBooking | null>(null);

  useEffect(() => {
    if (!flightModalItem) return;
    const initDepart =
      flightModalItem.departureDates.find(date => date === flightModalOptions.departDate) || flightModalItem.departureDates[0] || "";
    const defaultRetDate = (() => {
      if (flightModalOptions.returnDate && flightModalOptions.returnDate >= initDepart) return flightModalOptions.returnDate;
      const d = new Date(`${initDepart}T00:00:00Z`);
      if (Number.isNaN(d.getTime())) return "";
      d.setUTCDate(d.getUTCDate() + 4);
      return d.toISOString().slice(0, 10);
    })();

    requestId.current = crypto.randomUUID();
    setStep(1);
    setSubmitted(null);
    setError(null);
    setCabinClass(flightModalOptions.cabinClass || "ECONOMY");
    setDepartDate(initDepart);
    setReturnDate(defaultRetDate);
    setAdults(flightModalOptions.adults || 1);
    setChildren(flightModalOptions.children || 0);
    setInfants(0);
    setFullName(currentUser?.name || "");
    setPhone(currentUser?.phone || "");
    setEmail(currentUser?.email || "");
    setExtraBaggage(EXTRA_BAGGAGE_OPTIONS[0]);
    setSeatPreference(SEAT_OPTIONS[0]);
    setMealPreference(MEAL_OPTIONS[0]);
    setNote("");
    setAgreed(false);
  }, [flightModalItem, flightModalOptions, currentUser]);

  const estimatedTotal = useMemo(() => {
    if (!flightModalItem) return 0;
    const baseAdult = (flightModalItem.schedules?.find((s)=>s.date===departDate)?.cabinPrices ?? flightModalItem.cabinPrices)[cabinClass];
    return flightTotal(baseAdult, adults, children, infants, extraBaggage);
  }, [flightModalItem, departDate, cabinClass, adults, children, infants, extraBaggage]);

  if (!flightModalItem) return null;

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setError("Vui lòng nhập đầy đủ họ tên, số điện thoại và email liên hệ.");
      return;
    }
    const day=flightModalItem.schedules?.find((d)=>d.date===departDate);
    if (!day || !day.cabinPrices[cabinClass] || day.seatsLeft<adults+children) {
      setError("Lịch bay hoặc hạng vé không còn đủ chỗ. Hãy chọn lại.");
      return;
    }
    if (infants>adults || flightModalItem.tripType==="ROUND_TRIP" && (!returnDate || returnDate<departDate)) {
      setError("Kiểm tra ngày về và số em bé. Mỗi em bé cần một người lớn đi cùng.");return;
    }
    if (!departDate) {
      setError("Vui lòng chọn ngày khởi hành.");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (infants>adults) {setError("Mỗi em bé cần một người lớn đi cùng.");return;}
    if (!agreed) {
      setError("Vui lòng đồng ý với chính sách giữ chỗ chuyến bay của Krung Travel.");
      return;
    }
    setError(null);
    if (sending) return;
    setSending(true);
    try {
    const created = await submitFlightBooking({
      flight: flightModalItem,
      cabinClass,
      departDate,
      returnDate: flightModalItem.tripType === "ROUND_TRIP" ? returnDate : undefined,
      requestId:requestId.current,
      quotedTotal:estimatedTotal,
      fullName,
      phone,
      email,
      adults,
      children,
      infants,
      extraBaggage,
      seatPreference,
      mealPreference,
      note,
    });
    setSubmitted(created);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa gửi được yêu cầu.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Đặt giữ chỗ chuyến bay ${flightModalItem.code}`}
      onClick={closeFlightModal}
    >
      <div
        className="modal-card"
        style={{ width: "min(650px, 100%)", padding: "28px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close clickable"
          aria-label="Đóng biểu mẫu đặt chuyến bay"
          onClick={closeFlightModal}
        >
          <X size={17} />
        </button>

        {submitted ? (
          <div style={{ textAlign: "center", padding: "12px 6px" }}>
            <div
              style={{
                width: "58px",
                height: "58px",
                borderRadius: "50%",
                background: "rgba(35, 155, 102, 0.14)",
                color: "#1e8557",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "14px",
              }}
            >
              <CheckCircle2 size={30} />
            </div>
            <h2 className="section-title" style={{ fontSize: "29px" }}>
              Đã nhận yêu cầu đặt chỗ
            </h2>
            <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "8px", lineHeight: 1.6 }}>
              Mã đơn Krung Travel của bạn là{" "}
              <strong style={{ color: "var(--orange)", fontSize: "17px" }}>{submitted.code}</strong>.
              Nhân viên sẽ liên hệ qua <strong>{submitted.phone}</strong> để xác nhận.
              Mã PNR sẽ hiển thị trong chi tiết đơn khi hãng cấp.
            </p>

            <div
              style={{
                marginTop: "18px",
                padding: "16px",
                borderRadius: "16px",
                background: "#fdf6f0",
                textAlign: "left",
                fontSize: "13.5px",
                lineHeight: 1.7,
              }}
            >
              <div>
                <strong>Hành trình:</strong> {submitted.airline} ({submitted.flightCode}) · {submitted.routeLabel}
              </div>
              <div>
                <strong>Ngày bay:</strong> {submitted.departDate}
                {submitted.returnDate ? ` → Về: ${submitted.returnDate}` : " (Một chiều)"}
              </div>
              <div>
                <strong>Hạng vé &amp; Hành khách:</strong> {CABIN_CLASS_META[submitted.cabinClass].shortLabel} · {submitted.adults} người lớn
                {submitted.children > 0 ? `, ${submitted.children} trẻ em` : ""}
                {submitted.infants > 0 ? `, ${submitted.infants} em bé` : ""}
              </div>
              <div>
                <strong>Tổng ước tính:</strong>{" "}
                <strong style={{ color: "var(--ink)" }}>{formatMoney(submitted.estimatedTotal)}</strong>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "22px", flexWrap: "wrap" }}>
                              <Link
                  href="/tai-khoan/chuyen-bay"
                  className="btn-primary clickable"
                  onClick={closeFlightModal}
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flex: 1 }}
                >
                  Xem chuyến bay của tôi
                </Link>
                  {!currentUser && <p style={{flexBasis:"100%",fontSize:13}}>Dùng lại trình duyệt này để xem đơn khách và gửi yêu cầu hủy.</p>}
              <button
                type="button"
                className="btn-dark clickable"
                style={{ flex: 1 }}
                onClick={closeFlightModal}
              >
                Tiếp tục tìm chuyến bay
              </button>
            </div>
          </div>
        ) : (
          <>
            <div style={{ paddingRight: "32px", marginBottom: "16px" }}>
              <span
                style={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--orange)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Plane size={13} /> Bước {step}/2 · {TRIP_TYPE_META[flightModalItem.tripType].label} · {flightModalItem.airline}
              </span>
              <h2 className="section-title" style={{ fontSize: "26px", marginTop: "4px" }}>
                Giữ Chỗ Chuyến Bay {flightModalItem.outbound.departAirport}{" "}
                {flightModalItem.tripType === "ROUND_TRIP" ? "⇄" : "→"}{" "}
                {flightModalItem.outbound.arriveAirport}
              </h2>
              <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "3px" }}>
                {flightModalItem.code} · {flightModalItem.outbound.departTime} – {flightModalItem.outbound.arriveTime} · {flightModalItem.baggageChecked}
              </p>
            </div>

            {/* Progress Bar */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "18px" }}>
              <div style={{ height: "4px", borderRadius: "999px", background: "var(--orange)" }} />
              <div
                style={{
                  height: "4px",
                  borderRadius: "999px",
                  background: step === 2 ? "var(--orange)" : "rgba(29,26,28,0.12)",
                }}
              />
            </div>

            {step === 1 ? (
              <form onSubmit={handleNext}>
                <div className="form-group">
                  <label className="form-label">Chọn hạng ghế</label>
                  <div className="cabin-option-grid">
                    {(["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS"] as CabinClass[]).map((cab) => (
                      <button
                        key={cab}
                        type="button"
                        className={`cabin-option-btn clickable${cabinClass === cab ? " is-active" : ""}`}
                        disabled={!flightModalItem.schedules?.find(s=>s.date===departDate)?.cabinPrices[cab]}
                        onClick={() => setCabinClass(cab)}
                      >
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--ink)" }}>
                          {CABIN_CLASS_META[cab].shortLabel}
                        </div>
                        <div style={{ fontSize: "13.5px", fontWeight: 800, color: "var(--orange)", marginTop: "3px" }}>
                          {flightModalItem.schedules?.find(s=>s.date===departDate)?.cabinPrices[cab] ? formatMoney((flightModalItem.schedules?.find((s)=>s.date===departDate)?.cabinPrices ?? flightModalItem.cabinPrices)[cab]) : "Không mở bán"}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: flightModalItem.tripType === "ROUND_TRIP" ? "1fr 1fr" : "1fr",
                    gap: "12px",
                  }}
                >
                  <div className="form-group">
                    <label className="form-label" htmlFor="fl-depart">Ngày khởi hành *</label>
                    <select id="fl-depart" required className="form-input clickable" value={departDate}
                      onChange={(e)=>setDepartDate(e.target.value)}>
                      <option value="">Chọn ngày bay</option>
                      {flightModalItem.departureDates.map((date)=><option key={date} value={date}>{date} · {flightModalItem.schedules?.find((s)=>s.date===date)?.seatsLeft} chỗ</option>)}
                    </select>
                  </div>
                  {flightModalItem.tripType === "ROUND_TRIP" && (
                    <div className="form-group">
                      <label className="form-label" htmlFor="fl-return">Ngày về dự kiến</label>
                      <input
                        id="fl-return"
                        type="date"
                        className="form-input clickable"
                        required min={departDate} value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fl-adults">Người lớn (≥12t)</label>
                    <input
                      id="fl-adults"
                      type="number"
                      min={1}
                      max={30}
                      className="form-input clickable"
                      value={adults}
                      onChange={(e) => setAdults(Math.max(1, Number(e.target.value) || 1))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fl-children">Trẻ em (2–11t)</label>
                    <input
                      id="fl-children"
                      type="number"
                      min={0}
                      max={20}
                      className="form-input clickable"
                      value={children}
                      onChange={(e) => setChildren(Math.max(0, Number(e.target.value) || 0))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fl-infants">Em bé (&lt;2t)</label>
                    <input
                      id="fl-infants"
                      type="number"
                      min={0}
                      max={10}
                      className="form-input clickable"
                      value={infants}
                      onChange={(e) => setInfants(Math.max(0, Number(e.target.value) || 0))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="fl-name">Họ tên hành khách đại diện (như hộ chiếu) *</label>
                  <input
                    id="fl-name"
                    type="text"
                    className="form-input clickable"
                    placeholder="Ví dụ: NGUYEN MINH ANH"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fl-phone">Số điện thoại *</label>
                    <input
                      id="fl-phone"
                      type="tel"
                      className="form-input clickable"
                      placeholder="0908 886 246"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fl-email">Email nhận vé điện tử *</label>
                    <input
                      id="fl-email"
                      type="email"
                      className="form-input clickable"
                      placeholder="email@domain.vn"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                {error && (
                  <p style={{ color: "#c93b47", fontSize: "12.5px", marginBottom: "12px", fontWeight: 500 }}>
                    {error}
                  </p>
                )}

                <button
                  disabled={sending} type="submit"
                  className="btn-primary clickable"
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                >
                  <span>Tiếp tục dịch vụ chuyến bay</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirm}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>

                  <div className="form-group">
                    <label className="form-label" htmlFor="fl-bag">Hành lý ký gửi thêm</label>
                    <select
                      id="fl-bag"
                      className="form-input clickable"
                      value={extraBaggage}
                      onChange={(e) => setExtraBaggage(e.target.value)}
                    >
                      {EXTRA_BAGGAGE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fl-seat">Ưu tiên vị trí ghế</label>
                    <select
                      id="fl-seat"
                      className="form-input clickable"
                      value={seatPreference}
                      onChange={(e) => setSeatPreference(e.target.value)}
                    >
                      {SEAT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fl-meal">Suất ăn trên máy bay</label>
                    <select
                      id="fl-meal"
                      className="form-input clickable"
                      value={mealPreference}
                      onChange={(e) => setMealPreference(e.target.value)}
                    >
                      {MEAL_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="fl-note">Ghi chú thêm (xe đón sân bay, xuất hóa đơn VAT, hồ sơ visa...)</label>
                  <textarea
                    id="fl-note"
                    rows={2}
                    className="form-input clickable"
                    placeholder="Ví dụ: Cần bản xác nhận giữ chỗ để nộp hồ sơ visa Nhật..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "12.5px",
                    color: "var(--muted)",
                    marginBottom: "14px",
                  }}
                >
                  <input
                    type="checkbox"
                    className="clickable"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                  />
                  <span>
                    Tôi đồng ý để Krung Travel tiếp nhận yêu cầu và liên hệ xác nhận đặt chỗ (chưa thu tiền online).
                  </span>
                </label>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "13px 16px",
                    borderRadius: "14px",
                    background: "#fdfaf8",
                    marginBottom: "14px",
                    border: "1px solid rgba(29,26,28,0.08)",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>
                      Ước tính ({adults} NL{children > 0 ? `, ${children} TE` : ""}{infants > 0 ? `, ${infants} EB` : ""}):
                    </div>
                    <div style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>
                      Đã bao gồm thuế phí sân bay &amp; hành lý tiêu chuẩn
                    </div>
                  </div>
                  <strong style={{ fontSize: "20px", color: "var(--ink)" }}>
                    {formatMoney(estimatedTotal)}
                  </strong>
                </div>

                {error && (
                  <p style={{ color: "#c93b47", fontSize: "12.5px", marginBottom: "12px", fontWeight: 500 }}>
                    {error}
                  </p>
                )}

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="button"
                    className="see-all-btn clickable"
                    onClick={() => setStep(1)}
                    style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                  >
                    <ArrowLeft size={14} />
                    <span>Quay lại</span>
                  </button>
                  <button disabled={sending} type="submit" className="btn-primary clickable" style={{ flex: 1 }}>
                    Xác Nhận Giữ Chỗ Chuyến Bay
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
