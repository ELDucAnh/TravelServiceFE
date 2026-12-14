"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import ComboCard from "@/components/ComboCard";
import { useComboCms } from "@/context/ComboCmsContext";

export default function SavedCombosPage() {
  const { combos, savedComboIds } = useComboCms();

  const savedCombos = useMemo(
    () => combos.filter((c) => savedComboIds.includes(c.id)),
    [combos, savedComboIds]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div className="admin-card">
        <h1 className="section-title" style={{ fontSize: "30px" }}>
          Combo Đã Lưu ({savedCombos.length})
        </h1>
        <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "6px" }}>
          Danh sách các combo trọn gói bạn đã lưu để xem lại và so sánh. Nhấn vào từng combo để xem chi tiết lịch trình hoặc gửi form đăng ký.
        </p>
      </div>

      {savedCombos.length === 0 ? (
        <div className="dat-cho-empty">
          <p style={{ fontSize: "15px", color: "var(--muted)", marginBottom: "16px" }}>
            Bạn chưa lưu combo nào. Nhấn biểu tượng trái tim trên bất kỳ thẻ combo nào để lưu lại!
          </p>
          <Link
            href="/combo"
            className="btn-primary clickable"
            style={{ display: "inline-flex", alignItems: "center", width: "auto", padding: "0 24px" }}
          >
            Khám phá Combo Châu Á
          </Link>
        </div>
      ) : (
        <div className="stays-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>
          {savedCombos.map((combo) => (
            <ComboCard key={combo.id} combo={combo} />
          ))}
        </div>
      )}
    </div>
  );
}
