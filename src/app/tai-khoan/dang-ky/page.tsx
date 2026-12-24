"use client";

import React from "react";
import Link from "next/link";
import { useComboCms } from "@/context/ComboCmsContext";
import { formatComboTitle } from "@/data/asiaCombos";
import { COMBO_TYPE_META, REGISTRATION_STATUS_META } from "@/types/combo";

export default function MyRegistrationsPage() {
  const { myRegistrations, formatMoney } = useComboCms();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div className="admin-card">
        <h1 className="section-title" style={{ fontSize: "30px" }}>
          Đơn Đăng Ký Của Tôi ({myRegistrations.length})
        </h1>
        <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "6px" }}>
          Xem lại toàn bộ thông tin form bạn đã gửi và trạng thái tư vấn từ Krung Travel.
        </p>
      </div>

      {myRegistrations.length === 0 ? (
        <div className="dat-cho-empty">
          <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
            Bạn chưa gửi form đăng ký combo nào.
          </p>
          <Link href="/combo" className="btn-primary clickable" style={{ display: "inline-flex", alignItems: "center", width: "auto", padding: "0 24px" }}>
            Chọn Combo Trọn Gói
          </Link>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Combo</th>
                <th>Khởi hành</th>
                <th>Số khách</th>
                <th>Tạm tính</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {myRegistrations.map((reg) => {
                const st = REGISTRATION_STATUS_META[reg.status];
                return (
                  <tr key={reg.id}>
                    <td style={{ fontWeight: 700 }}>{reg.code}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{formatComboTitle(reg.comboTitle)}</div>
                      <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                        {COMBO_TYPE_META[reg.comboType].shortLabel}
                      </div>
                    </td>
                    <td>{reg.departureDate}</td>
                    <td>{reg.adults + reg.children} khách</td>
                    <td style={{ fontWeight: 700 }}>{formatMoney(reg.estimatedTotal)}</td>
                    <td>
                      <span style={{ fontSize: "12px", fontWeight: 700, padding: "4px 10px", borderRadius: "999px", background: st.bg, color: st.color, whiteSpace: "nowrap" }}>
                        {reg.cancelRequestedAt?"Chờ duyệt hủy":st.label}
                      </span>
                    </td>
                    <td>
                      <Link href={`/tai-khoan/dang-ky/${reg.code}`} className="clickable" style={{ color: "var(--orange)", fontWeight: 700 }}>
                        Xem form →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
