"use client";
import { BookingProgress } from "@/components/BookingProgress";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useComboCms } from "@/context/ComboCmsContext";
import { formatComboTitle } from "@/data/asiaCombos";
import { COMBO_TYPE_META, REGISTRATION_STATUS_META } from "@/types/combo";

export default function RegistrationDetailPage() {
  const params = useParams<{ code: string }>();
  const { myRegistrations, formatMoney } = useComboCms();

  const reg = useMemo(
    () => myRegistrations.find((r) => r.code === params.code),
    [myRegistrations, params.code]
  );

  if (!reg) {
    return (
      <div className="admin-card" style={{ textAlign: "center", padding: "36px" }}>
        <h1 className="section-title" style={{ fontSize: "26px" }}>Không tìm thấy đơn {params.code}</h1>
        <Link href="/tai-khoan/dang-ky" className="see-all-btn clickable" style={{ display: "inline-block", marginTop: "16px" }}>
          Quay lại danh sách đơn
        </Link>
      </div>
    );
  }

  const st = REGISTRATION_STATUS_META[reg.status];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div className="admin-card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <Link href="/tai-khoan/dang-ky" className="clickable" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13.5px", fontWeight: 600 }}>
            <ArrowLeft size={15} /> Quay lại Đơn đăng ký của tôi
          </Link>
          <span style={{ fontSize: "12.5px", fontWeight: 700, padding: "5px 12px", borderRadius: "999px", background: st.bg, color: st.color }}>
            {st.label}
          </span>
        </div>

        <h1 className="section-title" style={{ fontSize: "28px", marginTop: "14px" }}>
          Chi tiết đơn {reg.code}
        </h1>
        <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "4px" }}>
          Ngày gửi: {new Date(reg.createdAt).toLocaleString("vi-VN")}
        </p>
      </div>

      <div className="admin-card"><BookingProgress order={reg} customer/></div>
      {reg.adminNote && (
        <div className="admin-card" style={{ background: "#fdf6f0", borderColor: "rgba(243,148,25,0.28)" }}>
          <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)", marginBottom: "6px" }}>
            Phản hồi từ Tư vấn viên Krung Travel
          </div>
          <p style={{ fontSize: "14.5px", color: "var(--ink)", lineHeight: 1.6 }}>{reg.adminNote}</p>
        </div>
      )}

      <div className="admin-card" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Combo đăng ký</div>
          <Link href={`/combo/${reg.comboSlug}`} className="clickable" style={{ fontSize: "15.5px", fontWeight: 700, color: "var(--orange)" }}>
            {formatComboTitle(reg.comboTitle)}
          </Link>
          <div style={{ fontSize: "12.5px", color: "var(--muted)", marginTop: "2px" }}>
            Hình thức: {COMBO_TYPE_META[reg.comboType].label}
          </div>
        </div>

        <div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Ước tính trọn gói</div>
          <div style={{ fontSize: "20px", fontWeight: 700 }}>{formatMoney(reg.estimatedTotal)}</div>
        </div>

        <div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Người đại diện</div>
          <div style={{ fontWeight: 600 }}>{reg.fullName}</div>
        </div>
        <div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Liên hệ</div>
          <div style={{ fontWeight: 600 }}>{reg.phone} · {reg.email}</div>
        </div>

        <div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Khởi hành</div>
          <div style={{ fontWeight: 600 }}>{reg.departureDate} · từ {reg.pickupCity}</div>
        </div>
        <div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Số lượng khách</div>
          <div style={{ fontWeight: 600 }}>
            {reg.adults} người lớn, {reg.children} trẻ em, {reg.infants} em bé
          </div>
        </div>

        <div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Ưu tiên loại phòng</div>
          <div style={{ fontWeight: 600 }}>{reg.roomPref}</div>
        </div>
        <div>
          <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Yêu cầu ăn uống</div>
          <div style={{ fontWeight: 600 }}>{reg.dietaryNote || "Không có"}</div>
        </div>

        {reg.organizationName && (
          <>
            <div>
              <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Tên tổ chức / Công ty</div>
              <div style={{ fontWeight: 600 }}>{reg.organizationName}</div>
            </div>
            <div>
              <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Ngân sách &amp; Nhu cầu MICE</div>
              <div style={{ fontWeight: 600 }}>{reg.budgetPerPax} · {reg.miceNeeds}</div>
            </div>
          </>
        )}

        <div style={{ gridColumn: "1 / -1" }}>
          <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>Ghi chú đã gửi</div>
          <div style={{ marginTop: "4px", padding: "12px", borderRadius: "12px", background: "#fdfaf8", fontSize: "14px", color: "var(--muted)" }}>
            {reg.note || "Không có ghi chú thêm."}
          </div>
        </div>
      </div>
    </div>
  );
}
