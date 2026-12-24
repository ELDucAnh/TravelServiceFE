"use client";
import BookingEditor from "@/components/admin/BookingEditor";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { formatComboTitle } from "@/data/asiaCombos";
import {
  COMBO_TYPE_META,
  REGISTRATION_STATUS_META,
} from "@/types/combo";


export default function AdminRegistrationDetailPage() {
  const params = useParams<{ code: string }>();
  const code = params?.code ? decodeURIComponent(params.code) : "";
  const { registrations, combos, formatMoney } = useComboCms();

  const reg = useMemo(
    () => registrations.find((r) => r.code.toLowerCase() === code.toLowerCase()),
    [registrations, code]
  );

  const combo = useMemo(
    () => (reg ? combos.find((c) => c.id === reg.comboId || c.slug === reg.comboSlug) : undefined),
    [combos, reg]
  );

  const [savedBanner, setSavedBanner] = useState(false);



  if (!reg) {
    return (
      <div className="admin-card" style={{ padding: "36px", textAlign: "center" }}>
        <h1 className="section-title" style={{ fontSize: "26px" }}>Không tìm thấy đơn {code}</h1>
        <p style={{ color: "var(--muted)", marginTop: "8px", marginBottom: "18px" }}>
          Hãy kiểm tra mã đơn hoặc tải lại trang.
        </p>
        <Link href="/admin/dang-ky" className="btn-primary" style={{ width: "auto", padding: "0 20px", display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <ArrowLeft size={15} /> Quay lại danh sách đơn
        </Link>
      </div>
    );
  }

  const stMeta = REGISTRATION_STATUS_META[reg.status];
  const typeMeta = COMBO_TYPE_META[reg.comboType];

  function saved(){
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
            href={`mailto:${reg.email}?subject=${encodeURIComponent(`[Krung Travel] Tư vấn đơn ${reg.code} - ${formatComboTitle(reg.comboTitle)}`)}`}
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
          Đã cập nhật đơn. Khách có thể xem phản hồi trong chi tiết đơn.
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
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
                  alt={formatComboTitle(reg.comboTitle)}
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
                <div style={{ fontWeight: 700, fontSize: "16px", marginTop: "4px" }}>{formatComboTitle(reg.comboTitle)}</div>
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

        <section className="admin-card">
          <h2 style={{fontSize:18}}>Xử lý đơn</h2>
          <BookingEditor key={reg.updatedAt} order={reg} onSaved={saved}/>
        </section>
      </div>
    </div>
  );
}
