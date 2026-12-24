"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useKrung } from "@/context/KrungContext";

export default function ConsultationModal() {
  const {
    consultModalOpen,
    consultation,
    consultSubject,
    closeConsultModal,
    submitInquiry,
  } = useKrung();

  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [travelPeriod, setTravelPeriod] = useState("");
  const [groupSize, setGroupSize] = useState(2);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (consultModalOpen) {
      setNote("");
      setTravelPeriod(consultation.period ?? "");
      setGroupSize(consultation.people ?? 2);
      setFormError(null);
      setSubmitting(false);
    }
  }, [consultModalOpen, consultation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorPhone.trim()) {
      setFormError("Vui lòng nhập họ tên và số điện thoại để biên tập viên liên hệ lại.");
      return;
    }

    if (!/^\+?\d{8,15}$/.test(visitorPhone.replace(/[\s().-]/g, ""))) {
      setFormError("Số điện thoại cần có từ 8 đến 15 chữ số.");
      return;
    }
    if (submitting) return;
    if (!navigator.onLine) {
      setFormError("Chưa thể gửi khi mất mạng. Hãy giữ cửa sổ này và gửi lại khi có kết nối.");
      return;
    }
    setSubmitting(true);
    setFormError(null);

    const isPartner = consultation.type === "partner";
    const created = await submitInquiry({
      type: consultation.type,
      title: consultSubject,
      subtitle: isPartner
        ? "Đề xuất hợp tác quảng bá điểm đến / thương hiệu"
        : "Yêu cầu gợi ý lịch trình & thông tin du lịch Bangkok",
      visitorName: visitorName.trim(),
      visitorPhone: visitorPhone.trim(),
      visitorEmail: visitorEmail.trim(),
      travelPeriod: travelPeriod.trim() || "Linh hoạt",
      groupSize,
      note: [consultation.plan, note.trim()].filter(Boolean).join("\n\n"),
    });

    setSubmitting(false);
    if (!created) setFormError("Chưa gửi được yêu cầu. Vui lòng kiểm tra thông tin và thử lại.");
    if (created) {
      setVisitorName("");
      setVisitorPhone("");
      setVisitorEmail("");
      closeConsultModal();
    }
  };

  return (
    <>
      {consultModalOpen && (
        <div
          className="modal-backdrop consult-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consult-modal-title"
          onClick={closeConsultModal}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close clickable"
              aria-label="Đóng cửa sổ liên hệ"
              onClick={closeConsultModal}
            >
              <X size={17} />
            </button>

            <div style={{ marginBottom: "18px", paddingRight: "28px" }}>
              <span
                style={{
                  fontSize: "11.5px",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--orange)",
                }}
              >
                Kết Nối Biên Tập Viên Bản Địa
              </span>
              <h2
                id="consult-modal-title"
                className="section-title"
                style={{ fontSize: "28px", marginTop: "4px" }}
              >
                {consultSubject}
              </h2>
              <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "6px" }}>
                Để lại thông tin, đội ngũ Krung Travel sẽ gửi gợi ý lịch trình cá nhân hóa hoặc phản
                hồi hợp tác quảng bá qua email/điện thoại.
              </p>
            </div>

            {consultation.plan && (
              <details className="attachment">
                <summary>Lịch trình gửi kèm</summary>
                <p>{consultation.plan}</p>
              </details>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="consult-name">
                  Họ và tên *
                </label>
                <input
                  id="consult-name"
                  autoComplete="name"
                  maxLength={100}
                  required
                  type="text"
                  className="form-input clickable"
                  placeholder="Nguyễn Minh Anh"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <div className="form-group">
                  <label className="form-label" htmlFor="consult-phone">
                    Số điện thoại *
                  </label>
                  <input
                    id="consult-phone"
                    autoComplete="tel"
                    maxLength={25}
                    required
                    type="tel"
                    className="form-input clickable"
                    placeholder="0909 123 456"
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="consult-email">
                    Email
                  </label>
                  <input
                    id="consult-email"
                    autoComplete="email"
                    maxLength={254}
                    type="email"
                    className="form-input clickable"
                    placeholder="minhanh@example.com"
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                  />
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: "12px",
                  alignItems: "center",
                  marginBottom: "14px",
                }}
              >
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="consult-period">
                    Thời gian dự kiến
                  </label>
                  <input
                    id="consult-period"
                    readOnly={!!consultation.period}
                    maxLength={100}
                    type="text"
                    className="form-input clickable"
                    placeholder="Ngày đi hoặc để trống"
                    value={travelPeriod}
                    onChange={(e) => setTravelPeriod(e.target.value)}
                  />
                </div>

                <div>
                  <div className="form-label" style={{ marginBottom: "6px" }}>
                    Số người
                  </div>
                  <div className="stepper">
                    <button
                      type="button"
                      className="stepper-btn clickable"
                      aria-label="Giảm số người"
                      disabled={!!consultation.people || groupSize <= 1}
                      onClick={() => setGroupSize((g) => Math.max(1, g - 1))}
                    >
                      −
                    </button>
                    <span className="stepper-val">{groupSize}</span>
                    <button
                      type="button"
                      className="stepper-btn clickable"
                      aria-label="Tăng số người"
                      disabled={!!consultation.people || groupSize >= 20}
                      onClick={() => setGroupSize((g) => Math.min(20, g + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {consultation.people && (
                <p className="fine">
                  Đổi ngày hoặc số người trong Hành trình để cập nhật cả dự chi.
                </p>
              )}
              <div className="form-group">
                <label className="form-label" htmlFor="consult-note">
                  Nội dung / Sở thích khám phá
                </label>
                <textarea
                  id="consult-note"
                  maxLength={1200}
                  rows={3}
                  className="form-input clickable"
                  placeholder="Ví dụ: Thích kiến trúc cổ, phố café yên tĩnh, ẩm thực đêm và không thích nơi quá đông đúc..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  style={{ resize: "vertical" }}
                />
              </div>

              {formError && (
                <p role="alert"
                  style={{
                    color: "#c93b47",
                    fontSize: "12.5px",
                    marginBottom: "12px",
                    fontWeight: 500,
                  }}
                >
                  {formError}
                </p>
              )}

              <p className="fine">
                Krung Travel dùng thông tin này để liên hệ tư vấn. Xem trạng thái trong mục Hành trình.
                Nếu chưa đăng nhập, hãy dùng lại trình duyệt đã gửi yêu cầu.
              </p>
              <button type="submit" className="btn-primary clickable" disabled={submitting}>
                {submitting ? "Đang gửi..." : "Gửi Yêu Cầu Tư Vấn"}
              </button>
            </form>
          </div>
        </div>
      )}

    </>
  );
}
