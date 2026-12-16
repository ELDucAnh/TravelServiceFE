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

const EXTRA_BAGGAGE_OPTIONS = [
  "Tiêu chuẩn hãng (0₫)",
  "Mua thêm +15kg / khách (+450.000₫)",
  "Mua thêm +20kg / khách (+650.000₫)",
  "Mua thêm +30kg / khách (+950.000₫)",
];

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
  const [passportNumber, setPassportNumber] = useState("");
  const [extraBaggage, setExtraBaggage] = useState(EXTRA_BAGGAGE_OPTIONS[0]);
  const [seatPreference, setSeatPreference] = useState(SEAT_OPTIONS[0]);
  const [mealPreference, setMealPreference] = useState(MEAL_OPTIONS[0]);
  const [note, setNote] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<FlightBooking | null>(null);

  useEffect(() => {
    if (!flightModalItem) return;
    const initDepart =
      flightModalOptions.departDate || flightModalItem.departureDates[0] || "2026-12-24";
    const defaultRetDate = (() => {
      if (flightModalOptions.returnDate) return flightModalOptions.returnDate;
      const d = new Date(`${initDepart}T00:00:00`);
      if (Number.isNaN(d.getTime())) return "2026-12-28";
      d.setDate(d.getDate() + 4);
      return d.toISOString().slice(0, 10);
    })();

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
    setPassportNumber("");
    setExtraBaggage(EXTRA_BAGGAGE_OPTIONS[0]);
    setSeatPreference(SEAT_OPTIONS[0]);
    setMealPreference(MEAL_OPTIONS[0]);
    setNote("");
    setAgreed(true);
  }, [flightModalItem, flightModalOptions, currentUser]);

  const estimatedTotal = useMemo(() => {
    if (!flightModalItem) return 0;
    const baseAdult = flightModalItem.cabinPrices[cabinClass] || flightModalItem.cabinPrices.ECONOMY;
    const baseChild = Math.round(baseAdult * 0.75);
    const baseInfant = Math.round(baseAdult * 0.1);
    const bagFee = extraBaggage.includes("+15kg")
      ? 450000
      : extraBaggage.includes("+20kg")
        ? 650000
        : extraBaggage.includes("+30kg")
          ? 950000
          : 0;
    return (
      adults * baseAdult +
      children * baseChild +
      infants * baseInfant +
      bagFee * (adults + children)
    );
  }, [flightModalItem, cabinClass, adults, children, infants, extraBaggage]);

  if (!flightModalItem) return null;

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setError("Vui lòng nhập đầy đủ họ tên, số điện thoại và email liên hệ.");
      return;
    }
    if (!departDate) {
      setError("Vui lòng chọn ngày khởi hành.");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError("Vui lòng đồng ý với chính sách giữ chỗ chuyến bay của Krung Travel.");
      return;
    }
    setError(null);
    const created = submitFlightBooking({
      flight: flightModalItem,
      cabinClass,
      departDate,
      returnDate: flightModalItem.tripType === "ROUND_TRIP" ? returnDate : undefined,
      fullName,
      phone,
      email,
      passportNumber,
      adults,
      children,
      infants,
      extraBaggage,
      seatPreference,
      mealPreference,
      note,
    });
    setSubmitted(created);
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
              Tạo Mã Giữ Chỗ Thành Công!
            </h2>
            <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "8px", lineHeight: 1.6 }}>
              Mã giữ chỗ (PNR) của bạn là{" "}
              <strong style={{ color: "var(--orange)", fontSize: "17px" }}>{submitted.pnr}</strong>.
              Chuyên viên xuất vé sẽ gọi tới số <strong>{submitted.phone}</strong> trong 15 phút để
              xác nhận hạng ghế &amp; xuất vé điện tử (chưa thu phí online).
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
              {currentUser ? (
                <Link
                  href="/tai-khoan/chuyen-bay"
                  className="btn-primary clickable"
                  onClick={closeFlightModal}
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flex: 1 }}
                >
                  Xem chuyến bay của tôi
                </Link>
              ) : (
                <Link
                  href={`/dang-ky?email=${encodeURIComponent(submitted.email)}&name=${encodeURIComponent(submitted.fullName)}&phone=${encodeURIComponent(submitted.phone)}`}
                  className="btn-primary clickable"
                  onClick={closeFlightModal}
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flex: 1 }}
                >
                  Tạo tài khoản theo dõi PNR
                </Link>
              )}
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
                        onClick={() => setCabinClass(cab)}
                      >
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--ink)" }}>
                          {CABIN_CLASS_META[cab].shortLabel}
                        </div>
                        <div style={{ fontSize: "13.5px", fontWeight: 800, color: "var(--orange)", marginTop: "3px" }}>
                          {formatMoney(flightModalItem.cabinPrices[cab])}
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
                    <input
                      id="fl-depart"
                      type="date"
                      className="form-input clickable"
                      value={departDate}
                      onChange={(e) => setDepartDate(e.target.value)}
                    />
                  </div>
                  {flightModalItem.tripType === "ROUND_TRIP" && (
                    <div className="form-group">
                      <label className="form-label" htmlFor="fl-return">Ngày về dự kiến</label>
                      <input
                        id="fl-return"
                        type="date"
                        className="form-input clickable"
                        value={returnDate}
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
                  type="submit"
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
                    <label className="form-label" htmlFor="fl-passport">Số hộ chiếu (không bắt buộc)</label>
                    <input
                      id="fl-passport"
                      type="text"
                      className="form-input clickable"
                      placeholder="C1234567 (có thể bổ sung sau)"
                      value={passportNumber}
                      onChange={(e) => setPassportNumber(e.target.value)}
                    />
                  </div>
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
                    Tôi đồng ý để Krung Travel giữ chỗ PNR &amp; liên hệ xác nhận xuất vé (chưa thu tiền online).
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
                  <button type="submit" className="btn-primary clickable" style={{ flex: 1 }}>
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
