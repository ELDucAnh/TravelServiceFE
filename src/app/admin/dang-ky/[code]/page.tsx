"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Save,
  Users,
} from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import {
  COMBO_TYPE_META,
  REGISTRATION_STATUS_META,
  RegistrationStatus,
} from "@/types/combo";

const STATUS_OPTIONS: { value: RegistrationStatus; label: string }[] = [
  { value: "MOI", label: "Mới tiếp nhận" },
  { value: "DA_LIEN_HE", label: "Đã liên hệ tư vấn" },
  { value: "DA_XAC_NHAN", label: "Đã xác nhận giữ chỗ" },
  { value: "HUY", label: "Đã huỷ" },
];

export default function AdminRegistrationDetailPage() {
  const params = useParams<{ code: string }>();
  const code = params?.code ? decodeURIComponent(params.code) : "";
  const { registrations, combos, formatMoney, updateRegistrationStatus } = useComboCms();

  const reg = useMemo(
    () => registrations.find((r) => r.code.toLowerCase() === code.toLowerCase()),
    [registrations, code]
  );

  const combo = useMemo(
    () => (reg ? combos.find((c) => c.id === reg.comboId || c.slug === reg.comboSlug) : undefined),
    [combos, reg]
  );

  const [status, setStatus] = useState<RegistrationStatus>("MOI");
  const [adminNote, setAdminNote] = useState("");
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (reg) {
      setStatus(reg.status);
      setAdminNote(reg.adminNote || "");
    }
  }, [reg]);

  if (!reg) {
    return (
      <div className="admin-card" style={{ padding: "36px", textAlign: "center" }}>
        <h1 className="section-title" style={{ fontSize: "26px" }}>Không tìm thấy đơn {code}</h1>
        <p style={{ color: "var(--muted)", marginTop: "8px", marginBottom: "18px" }}>
          Mã đơn không tồn tại hoặc dữ liệu mẫu đã được đặt lại.
        </p>
        <Link href="/admin/dang-ky" className="btn-primary" style={{ width: "auto", padding: "0 20px", display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <ArrowLeft size={15} /> Quay lại danh sách đơn
        </Link>
      </div>
    );
  }

  const stMeta = REGISTRATION_STATUS_META[reg.status];
  const typeMeta = COMBO_TYPE_META[reg.comboType];

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!reg) return;
    updateRegistrationStatus(reg.id, status, adminNote.trim());
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3200);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Top bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <Link href="/admin/dang-ky" className="see-all-btn" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <ArrowLeft size={14} /> Danh sách đơn
          </Link>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <h1 className="section-title" style={{ fontSize: "26px" }}>
                Đơn #{reg.code}
              </h1>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  padding: "4px 12px",
                  borderRadius: "999px",
                  background: stMeta.bg,
                  color: stMeta.color,
                }}
              >
                {stMeta.label}
              </span>
            </div>
            <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "2px" }}>
              Gửi lúc {new Date(reg.createdAt).toLocaleString("vi-VN")} · Cập nhật{" "}
              {new Date(reg.updatedAt).toLocaleString("vi-VN")}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <a
            href={`tel:${reg.phone}`}
            className="see-all-btn"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <Phone size={14} /> Gọi {reg.phone}
          </a>
          <a
            href={`mailto:${reg.email}?subject=${encodeURIComponent(`[Krung Travel] Tư vấn đơn ${reg.code} - ${reg.comboTitle}`)}`}
            className="see-all-btn"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <Mail size={14} /> Gửi Email
          </a>
        </div>
      </div>

      {savedBanner && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 16px",
            borderRadius: "12px",
            background: "rgba(35, 155, 102, 0.14)",
            color: "#197a4f",
            fontWeight: 600,
            fontSize: "14px",
          }}
        >
          <CheckCircle2 size={18} />
          Đã lưu trạng thái &amp; ghi chú tư vấn. Hệ thống đã tự động gửi thông báo tới khách hàng.
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "20px",
          alignItems: "start",
        }}
      >
        {/* Left: Submitted Customer Data */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div className="admin-card">
            <h2 className="section-title" style={{ fontSize: "20px", marginBottom: "14px" }}>
              Thông tin khách hàng &amp; đoàn
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", fontSize: "14px" }}>
              <div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Họ và tên</div>
                <div style={{ fontWeight: 700, marginTop: "2px" }}>{reg.fullName}</div>
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Số điện thoại</div>
                <div style={{ fontWeight: 700, marginTop: "2px" }}>{reg.phone}</div>
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Email</div>
                <div style={{ fontWeight: 600, marginTop: "2px", wordBreak: "break-word" }}>{reg.email}</div>
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Tài khoản gắn kết</div>
                <div style={{ fontWeight: 600, marginTop: "2px" }}>{reg.userId ? reg.userId : "Khách vãng lai"}</div>
              </div>
            </div>

            {reg.comboType === "DOAN" && (reg.organizationName || reg.budgetPerPax || reg.miceNeeds) && (
              <div
                style={{
                  marginTop: "16px",
                  padding: "14px",
                  borderRadius: "12px",
                  background: "rgba(35, 155, 102, 0.08)",
                  border: "1px solid rgba(35, 155, 102, 0.2)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  fontSize: "13.5px",
                }}
              >
                <div style={{ fontWeight: 700, color: "#197a4f", display: "flex", alignItems: "center", gap: "6px" }}>
                  <Building2 size={15} /> Yêu cầu đoàn &amp; MICE
                </div>
                {reg.organizationName && (
                  <div>
                    <strong>Doanh nghiệp / Tổ chức:</strong> {reg.organizationName}
                  </div>
                )}
                {reg.budgetPerPax && (
                  <div>
                    <strong>Ngân sách dự kiến/khách:</strong> {reg.budgetPerPax}
                  </div>
                )}
                {reg.miceNeeds && (
                  <div>
                    <strong>Hạng mục MICE / Gala / Team building:</strong> {reg.miceNeeds}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="admin-card">
            <h2 className="section-title" style={{ fontSize: "20px", marginBottom: "14px" }}>
              Chi tiết gói Combo đã đăng ký
            </h2>
            <div style={{ display: "flex", gap: "14px", alignItems: "center", marginBottom: "16px" }}>
              {combo && (
                <img
                  src={combo.coverImage}
                  alt={reg.comboTitle}
                  style={{ width: "86px", height: "64px", borderRadius: "10px", objectFit: "cover", flexShrink: 0 }}
                />
              )}
              <div>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: "999px",
                    background: typeMeta.badgeBg,
                    color: typeMeta.badgeColor,
                  }}
                >
                  {typeMeta.label}
                </span>
                <div style={{ fontWeight: 700, fontSize: "16px", marginTop: "4px" }}>{reg.comboTitle}</div>
                <Link
                  href={`/combo/${reg.comboSlug}`}
                  target="_blank"
                  style={{ fontSize: "12.5px", color: "var(--orange)", fontWeight: 600 }}
                >
                  Xem trang combo công khai →
                </Link>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", fontSize: "13.5px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Calendar size={15} color="var(--muted)" />
                <span>
                  Khởi hành: <strong>{reg.departureDate}</strong>
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <MapPin size={15} color="var(--muted)" />
                <span>
                  Điểm đón: <strong>{reg.pickupCity}</strong>
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Users size={15} color="var(--muted)" />
                <span>
                  Số khách: <strong>{reg.adults} NL</strong>
                  {reg.children > 0 ? `, ${reg.children} TE` : ""}
                  {reg.infants > 0 ? `, ${reg.infants} EB` : ""}
                </span>
              </div>
              <div>
                Tổng tạm tính: <strong style={{ color: "var(--orange)" }}>{formatMoney(reg.estimatedTotal)}</strong>
              </div>
            </div>

            <div style={{ marginTop: "14px", paddingTop: "14px", borderTop: "1px solid rgba(29,26,28,0.08)", fontSize: "13.5px", display: "flex", flexDirection: "column", gap: "6px" }}>
              <div>
                <strong>Loại phòng ưu tiên:</strong> {reg.roomPref || "Chưa chỉ định"}
              </div>
              <div>
                <strong>Lưu ý ăn uống / dị ứng:</strong> {reg.dietaryNote || "Không có"}
              </div>
              <div>
                <strong>Ghi chú từ khách hàng:</strong> {reg.note || "Không có"}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Admin Status & Note Form */}
        <form onSubmit={handleSave} className="admin-card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Bell size={18} color="var(--orange)" />
            <h2 className="section-title" style={{ fontSize: "20px" }}>
              Xử lý đơn &amp; Phản hồi khách
            </h2>
          </div>
          <p style={{ fontSize: "13px", color: "var(--muted)", lineHeight: 1.55 }}>
            Khi lưu cập nhật, khách hàng sẽ thấy trạng thái mới và ghi chú tư vấn trong mục{" "}
            <strong>Đơn đã gửi</strong>, đồng thời nhận thông báo trên chuông báo.
          </p>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="reg-status">
              Trạng thái xử lý
            </label>
            <select
              id="reg-status"
              className="form-input"
              value={status}
              onChange={(e) => setStatus(e.target.value as RegistrationStatus)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="admin-note">
              Ghi chú từ chuyên viên tư vấn (Hiển thị cho khách xem)
            </label>
            <textarea
              id="admin-note"
              className="form-input"
              rows={5}
              style={{ height: "auto", padding: "12px 14px", lineHeight: 1.55 }}
              placeholder="Ví dụ: Đã gọi xác nhận giữ chỗ 2 khách, gửi báo giá chi tiết chuyến bay Vietnam Airlines qua email..."
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
          >
            <Save size={16} /> Lưu cập nhật &amp; Thông báo cho khách
          </button>
        </form>
      </div>
    </div>
  );
}
