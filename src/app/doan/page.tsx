"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ComboCard from "@/components/ComboCard";
import RegistrationModal from "@/components/RegistrationModal";
import { useComboCms } from "@/context/ComboCmsContext";

export default function GroupMicePage() {
  const { publishedCombos, openRegModal } = useComboCms();

  const groupCombos = useMemo(
    () => publishedCombos.filter((c) => c.type === "DOAN"),
    [publishedCombos]
  );

  return (
    <>
      <CustomCursor />
      <Navbar />

      <main>
        <div className="page-peach-header">
          <div className="detail-breadcrumb" style={{ marginBottom: "12px" }}>
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <span className="crumb-current">Combo Theo Đoàn &amp; Doanh Nghiệp (MICE)</span>
          </div>
          <h1 className="section-title">Combo Theo Đoàn &amp; Doanh Nghiệp Châu Á</h1>
          <p className="section-sub">
            Thiết kế riêng cho công ty từ 10 – 120+ khách: vé máy bay đoàn giá ưu đãi, khách sạn hội nghị 4–5★, gala dinner, team building và xuất hóa đơn VAT.
          </p>
          {groupCombos[0] && (
            <div style={{ marginTop: "18px" }}>
              <button
                type="button"
                className="btn-primary clickable"
                style={{ width: "auto", padding: "0 24px" }}
                onClick={() => openRegModal(groupCombos[0])}
              >
                Gửi Yêu Cầu Báo Giá Đoàn Ngay
              </button>
            </div>
          )}
        </div>

        <div className="combo-catalog-wrap">
          <h2 className="section-title" style={{ marginBottom: "22px" }}>
            Gói Combo Đoàn &amp; MICE Nổi Bật
          </h2>
          <div className="stays-grid">
            {groupCombos.map((c) => (
              <ComboCard key={c.id} combo={c} />
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
      <RegistrationModal />
    </>
  );
}
