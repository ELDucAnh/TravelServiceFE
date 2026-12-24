"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Users, X } from "lucide-react";
import CustomSelect, { CustomSelectOption } from "@/components/CustomSelect";
import NumericStepper from "@/components/NumericStepper";
import { useComboCms } from "@/context/ComboCmsContext";
import { formatComboTitle } from "@/data/asiaCombos";
import { COMBO_TYPE_META, ComboRegistration } from "@/types/combo";

const ROOM_OPTIONS: CustomSelectOption[] = [
  { value: "Phòng đôi giường lớn (King)", label: "Phòng đôi giường lớn (King)" },
  { value: "Phòng 2 giường đơn (Twin)", label: "Phòng 2 giường đơn (Twin)" },
  { value: "Phòng thông nhau gia đình", label: "Phòng thông nhau gia đình" },
  { value: "Ghép phòng cùng đoàn", label: "Ghép phòng cùng đoàn" },
];

export default function RegistrationModal() {
  const {
    regModalCombo,
    regModalDate, regGuests,
    closeRegModal,
    currentUser,
    formatMoney,
    submitRegistration,
    toastMsg,
  } = useComboCms();

  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pickupCity, setPickupCity] = useState("TP. Hồ Chí Minh");
  const [departureDate, setDepartureDate] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [roomPref, setRoomPref] = useState("Phòng đôi giường lớn (King)");
  const [dietaryNote, setDietaryNote] = useState("");
  const [note, setNote] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [budgetPerPax, setBudgetPerPax] = useState("");
  const [miceNeeds, setMiceNeeds] = useState("");
  const [agreed, setAgreed] = useState(false);
  const requestId = React.useRef("");
  const [sending,setSending]=useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedReg, setSubmittedReg] = useState<ComboRegistration | null>(null);

  useEffect(() => {
    if (!regModalCombo) return;
    requestId.current = crypto.randomUUID();
    setStep(1);
    setSubmittedReg(null);
    setError(null);
    setFullName(currentUser?.name || "");
    setPhone(currentUser?.phone || "");
    setEmail(currentUser?.email || "");
    setPickupCity(regModalCombo.departureCities[0] || "TP. Hồ Chí Minh");
    setDepartureDate(regModalDate || regModalCombo.departures[0]?.startDate || "");
    setAdults(regGuests?.adults ?? Math.min(regModalCombo.maxPax, regModalCombo.departures.find(d=>d.startDate===regModalDate)?.seatsLeft ?? 2, Math.max(regModalCombo.minPax, 2)));
    setChildren(regGuests?.children ?? 0);
    setInfants(regGuests?.infants ?? 0);
    setRoomPref("Phòng đôi giường lớn (King)");
    setDietaryNote("");
    setNote("");
    setOrganizationName("");
    setBudgetPerPax("");
    setMiceNeeds("");
    setAgreed(false);
  }, [regModalCombo, regModalDate, regGuests, currentUser]);

  const activeSchedule = regModalCombo?.departures.find((d) => d.startDate === departureDate);
  const totalMainPax = adults + children;
  const maxSeatsForSelected = regModalCombo
    ? activeSchedule
      ? Math.min(regModalCombo.maxPax, activeSchedule.seatsLeft)
      : regModalCombo.maxPax
    : 50;
  const isPaxInvalid = Boolean(
    regModalCombo &&
      (!activeSchedule ||
        totalMainPax > activeSchedule.seatsLeft ||
        totalMainPax < regModalCombo.minPax ||
        totalMainPax > regModalCombo.maxPax ||
        infants > adults)
  );
  const estimatedVnd = useMemo(() => {
    if (!regModalCombo) return 0;
    const dep = regModalCombo.departures.find((d) => d.startDate === departureDate);
    const aPrice = dep ? dep.priceAdult : regModalCombo.priceFrom;
    const cPrice = dep ? dep.priceChild : Math.round(regModalCombo.priceFrom * 0.8);
    return adults * aPrice + children * cPrice;
  }, [regModalCombo, departureDate, adults, children]);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setError("Vui lòng nhập đầy đủ họ tên, số điện thoại và email liên hệ.");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regModalCombo) return;
    const schedule=regModalCombo.departures.find((d)=>d.startDate===departureDate);
    if (!schedule || adults+children>schedule.seatsLeft || adults+children<regModalCombo.minPax || adults+children>regModalCombo.maxPax) {
      setError("Hãy kiểm tra lịch và số khách từ "+regModalCombo.minPax+" đến "+Math.min(schedule?.seatsLeft??0,regModalCombo.maxPax)+" người (không tính em bé).");
      return;
    }
    if (infants>adults) {setError("Mỗi em bé cần một người lớn đi cùng.");return;}
    if (!agreed) {
      setError("Vui lòng đồng ý với chính sách tư vấn & giữ chỗ của Krung Travel.");
      return;
    }
    setError(null);
    if (sending) return;
    setSending(true);
    try {
    const created = await submitRegistration({
      combo: regModalCombo,
      requestId:requestId.current,
      quotedTotal:estimatedVnd,
      fullName,
      phone,
      email,
      pickupCity,
      departureDate,
      adults,
      children,
      infants,
      roomPref,
      dietaryNote,
      note,
      organizationName: regModalCombo.type === "DOAN" ? organizationName : undefined,
      budgetPerPax: regModalCombo.type === "DOAN" ? budgetPerPax : undefined,
      miceNeeds: regModalCombo.type === "DOAN" ? miceNeeds : undefined,
    });
    setSubmittedReg(created);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa gửi được yêu cầu.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {regModalCombo && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Đăng ký ${regModalCombo.title}`}
          onClick={closeRegModal}
        >
          <div
            className="modal-card"
            style={{ width: "min(620px, 100%)", padding: "28px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close clickable"
              aria-label="Đóng biểu mẫu đăng ký"
              onClick={closeRegModal}
            >
              <X size={17} />
            </button>

            {submittedReg ? (
              <div style={{ textAlign: "center", padding: "12px 6px" }}>
                <div
                  style={{
                    width: "56px",
                    height: "56px",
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
                <h2 className="section-title" style={{ fontSize: "30px" }}>
                  Đã nhận yêu cầu đăng ký
                </h2>
                <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "8px", lineHeight: 1.6 }}>
                  Mã đăng ký của bạn là{" "}
                  <strong style={{ color: "var(--ink)", fontSize: "16px" }}>
                    {submittedReg.code}
                  </strong>
                  . Đội ngũ tư vấn sẽ liên hệ qua số <strong>{submittedReg.phone}</strong> để xác nhận. Đơn đang chờ xử lý và chưa trừ chỗ.
                </p>

                <div
                  style={{
                    marginTop: "18px",
                    padding: "16px",
                    borderRadius: "16px",
                    background: "#fdf6f0",
                    textAlign: "left",
                    fontSize: "13.5px",
                    lineHeight: 1.65,
                  }}
                >
                  <div><strong>Combo:</strong> {formatComboTitle(submittedReg.comboTitle)}</div>
                  <div><strong>Ngày khởi hành:</strong> {submittedReg.departureDate} · {submittedReg.pickupCity}</div>
                  <div>
                    <strong>Số khách:</strong> {submittedReg.adults} người lớn
                    {submittedReg.children > 0 ? `, ${submittedReg.children} trẻ em` : ""}
                  </div>
                  <div><strong>Tạm tính trọn gói:</strong> {formatMoney(submittedReg.estimatedTotal)}</div>
                </div>

                <div style={{ display: "flex", gap: "10px", marginTop: "22px", flexWrap: "wrap" }}>
                                      <Link
                      href={`/tai-khoan/dang-ky/${submittedReg.code}`}
                      className="btn-primary clickable"
                      onClick={closeRegModal}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flex: 1,
                      }}
                    >
                      Xem đơn của tôi
                    </Link>
                  {!currentUser && <p style={{flexBasis:"100%",fontSize:13}}>Dùng lại trình duyệt này để xem đơn khách và gửi yêu cầu hủy.</p>}
                  <button
                    type="button"
                    className="btn-dark clickable"
                    style={{ flex: 1 }}
                    onClick={closeRegModal}
                  >
                    Tiếp tục khám phá
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ paddingRight: "32px", marginBottom: "18px" }}>
                  <span
                    style={{
                      fontSize: "11.5px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: "var(--orange)",
                    }}
                  >
                    Bước {step}/2 · {COMBO_TYPE_META[regModalCombo.type].label}
                  </span>
                  <h2 className="section-title" style={{ fontSize: "26px", marginTop: "4px" }}>
                    Đăng Ký Combo Trọn Gói
                  </h2>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "13px", color: "var(--muted)" }}>
                      {formatComboTitle(regModalCombo.title)}
                    </span>
                    <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "#f3e6dd", color: "var(--ink)" }}>
                      {regModalCombo.days} Ngày {regModalCombo.nights} Đêm
                    </span>
                  </div>
                </div>

                {/* Progress Indicator */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "8px",
                    marginBottom: "18px",
                  }}
                >
                  <div
                    style={{
                      height: "4px",
                      borderRadius: "999px",
                      background: "var(--orange)",
                    }}
                  />
                  <div
                    style={{
                      height: "4px",
                      borderRadius: "999px",
                      background: step === 2 ? "var(--orange)" : "rgba(29,26,28,0.12)",
                    }}
                  />
                </div>

                {step === 1 ? (
                  <form onSubmit={handleNextStep}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-fullname">
                        Họ và tên người đại diện *
                      </label>
                      <input
                        id="reg-fullname"
                        type="text"
                        className="form-input clickable"
                        placeholder="Ví dụ: Nguyễn Minh Anh"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div className="form-group">
                        <label className="form-label" htmlFor="reg-phone">
                          Số điện thoại *
                        </label>
                        <input
                          id="reg-phone"
                          type="tel"
                          className="form-input clickable"
                          placeholder="0908 886 246"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="reg-email">
                          Email nhận xác nhận *
                        </label>
                        <input
                          id="reg-email"
                          type="email"
                          className="form-input clickable"
                          placeholder="email@domain.vn"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-city">
                        Thành phố khởi hành
                      </label>
                      <CustomSelect
                        id="reg-city"
                        ariaLabel="Thành phố khởi hành"
                        value={pickupCity}
                        options={regModalCombo.departureCities.map((c) => ({ value: c, label: c }))}
                        onChange={setPickupCity}
                      />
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
                      <span>Tiếp tục chi tiết hành trình</span>
                      <ArrowRight size={16} />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleFinalSubmit}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div className="form-group">
                        <label className="form-label" htmlFor="reg-date">
                          Ngày khởi hành dự kiến
                        </label>
                        <CustomSelect
                          id="reg-date"
                          ariaLabel="Ngày khởi hành dự kiến"
                          value={departureDate}
                          options={regModalCombo.departures.map((d) => ({
                            value: d.startDate,
                            label: d.startDate,
                          }))}
                          onChange={setDepartureDate}
                        />
                        {activeSchedule && (
                          <div
                            style={{
                              marginTop: "6px",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                              fontSize: "12px",
                              fontWeight: 600,
                              color: activeSchedule.seatsLeft <= 4 ? "#c72d3d" : "#197a4f",
                            }}
                          >
                            <Users size={12} />
                            <span>Còn {activeSchedule.seatsLeft} chỗ trống (Tối đa {maxSeatsForSelected} khách)</span>
                          </div>
                        )}
                      </div>

                      <div className="form-group">
                        <label className="form-label" htmlFor="reg-room">
                          Ưu tiên loại phòng
                        </label>
                        <CustomSelect
                          id="reg-room"
                          ariaLabel="Ưu tiên loại phòng"
                          value={roomPref}
                          options={ROOM_OPTIONS}
                          onChange={setRoomPref}
                        />
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "14px" }}>
                      <div>
                        <label className="form-label" htmlFor="reg-adults" style={{ display: "block", marginBottom: "6px" }}>Người lớn</label>
                        <NumericStepper
                          id="reg-adults"
                          ariaLabel="Số người lớn"
                          value={adults}
                          min={1}
                          max={200}
                          incDisabled={totalMainPax >= maxSeatsForSelected}
                          onChange={setAdults}
                        />
                      </div>
                      <div>
                        <label className="form-label" htmlFor="reg-children" style={{ display: "block", marginBottom: "6px" }}>Trẻ em (2–11t)</label>
                        <NumericStepper
                          id="reg-children"
                          ariaLabel="Số trẻ em"
                          value={children}
                          min={0}
                          max={100}
                          incDisabled={totalMainPax >= maxSeatsForSelected}
                          onChange={setChildren}
                        />
                      </div>
                      <div>
                        <label className="form-label" htmlFor="reg-infants" style={{ display: "block", marginBottom: "6px" }}>Em bé (&lt;2t)</label>
                        <NumericStepper
                          id="reg-infants"
                          ariaLabel="Số em bé"
                          value={infants}
                          min={0}
                          max={50}
                          incDisabled={infants >= adults}
                          onChange={setInfants}
                        />
                      </div>
                    </div>

                    {regModalCombo.type === "DOAN" && (
                      <div
                        style={{
                          padding: "12px 14px",
                          borderRadius: "14px",
                          background: "#fdf6f0",
                          border: "1px solid rgba(243,148,25,0.22)",
                          marginBottom: "14px",
                        }}
                      >
                        <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--orange)", marginBottom: "8px" }}>
                          Thông tin Đoàn &amp; Doanh nghiệp (MICE)
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                          <input
                            type="text"
                            className="form-input clickable"
                            placeholder="Tên công ty / tổ chức"
                            value={organizationName}
                            onChange={(e) => setOrganizationName(e.target.value)}
                          />
                          <input
                            type="text"
                            className="form-input clickable"
                            placeholder="Ngân sách dự kiến / khách"
                            value={budgetPerPax}
                            onChange={(e) => setBudgetPerPax(e.target.value)}
                          />
                        </div>
                        <input
                          type="text"
                          className="form-input clickable"
                          style={{ marginTop: "8px" }}
                          placeholder="Nhu cầu MICE: Hội thảo, Gala Dinner, Team Building..."
                          value={miceNeeds}
                          onChange={(e) => setMiceNeeds(e.target.value)}
                        />
                      </div>
                    )}

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-dietary">
                        Yêu cầu ăn uống / Ghi chú thêm
                      </label>
                      <input
                        id="reg-dietary"
                        type="text"
                        className="form-input clickable"
                        placeholder="Ăn chay, dị ứng hải sản, phòng gần thang máy..."
                        value={dietaryNote}
                        onChange={(e) => setDietaryNote(e.target.value)}
                        style={{ marginBottom: "8px" }}
                      />
                      <textarea
                        rows={2}
                        className="form-input clickable"
                        placeholder="Ghi chú thêm cho tư vấn viên Krung Travel..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </div>

                    {isPaxInvalid && activeSchedule && (
                      <div
                        role="alert"
                        style={{
                          padding: "9px 12px",
                          borderRadius: "10px",
                          background: "rgba(255, 77, 94, 0.1)",
                          color: "#c72d3d",
                          fontSize: "12px",
                          fontWeight: 600,
                          marginBottom: "12px",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <AlertCircle size={14} />
                        <span>
                          Số khách ({totalMainPax} người) cần nằm trong mức {regModalCombo.minPax}–{maxSeatsForSelected} chỗ trống; mỗi em bé cần 1 người lớn đi kèm.
                        </span>
                      </div>
                    )}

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
                        Tôi đồng ý để Krung Travel liên hệ tư vấn giữ chỗ (chưa phát sinh thanh toán).
                      </span>
                    </label>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px 14px",
                        borderRadius: "12px",
                        background: "#fdfaf8",
                        marginBottom: "14px",
                        border: "1px solid rgba(29,26,28,0.08)",
                      }}
                    >
                      <span style={{ fontSize: "13px", color: "var(--muted)" }}>Ước tính trọn gói:</span>
                      <strong style={{ fontSize: "18px", color: "var(--ink)" }}>
                        {formatMoney(estimatedVnd)}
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
                      <button
                        disabled={sending || isPaxInvalid}
                        type="submit"
                        className="btn-primary clickable"
                        style={{ flex: 1, opacity: sending || isPaxInvalid ? 0.55 : 1 }}
                      >
                        Xác Nhận Gửi Đăng Ký
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="toast-pill" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </>
  );
}
