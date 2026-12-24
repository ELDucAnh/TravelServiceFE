"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Building2, FileCheck2, PlaneTakeoff, Sparkles } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ComboCard from "@/components/ComboCard";
import BookingDialogs from "@/components/BookingDialogs";
import { useComboCms } from "@/context/ComboCmsContext";

const MICE_PILLARS = [
  {
    icon: PlaneTakeoff,
    title: "Vé đoàn đồng bộ trên cùng chuyến bay",
    desc: "Khối vé khứ hồi giữ chỗ tập trung cho 10 – 150+ nhân sự, đồng bộ hành lý ký gửi và làm thủ tục làn đoàn tại T2.",
  },
  {
    icon: Building2,
    title: "Khách sạn & Phòng hội nghị 4–5★",
    desc: "Sắp xếp phòng cùng tầng cho ban lãnh đạo & nhân viên, kèm phòng họp MICE trang bị màn LED, âm thanh tiêu chuẩn.",
  },
  {
    icon: Sparkles,
    title: "Gala Dinner & Team Building trọn gói",
    desc: "Thiết kế kịch bản chủ đề, MC song ngữ, backdrop doanh nghiệp và hoạt động gắn kết đội ngũ tại điểm đến.",
  },
  {
    icon: FileCheck2,
    title: "Hợp đồng rõ ràng & Hóa đơn VAT",
    desc: "Báo giá minh bạch từng hạng mục combo trọn gói (không tách bán vé lẻ), hỗ trợ thanh toán doanh nghiệp & xuất VAT đầy đủ.",
  },
];

const MICE_STEPS = [
  { step: "01", title: "Gửi quy mô & điểm đến", desc: "Chọn gói đoàn phù hợp hoặc gửi yêu cầu số lượng khách, ngân sách dự kiến." },
  { step: "02", title: "Nhận 2 phương án trong 24h", desc: "Chuyên viên MICE gửi 2 kịch bản lịch trình + khách sạn + hãng bay tối ưu." },
  { step: "03", title: "Giữ suất vé đoàn & phòng", desc: "Khóa quỹ vé khứ hồi đồng bộ, phòng khách sạn và danh sách thị thực đoàn." },
  { step: "04", title: "Vận hành & quyết toán VAT", desc: "Điều phối trưởng đoàn đi cùng suốt tuyến và bàn giao hồ sơ quyết toán sau tour." },
];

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
            Thiết kế Combo trọn gói dành riêng cho công ty từ 10 – 150+ khách: vé máy bay đoàn khứ hồi đồng bộ trong gói, khách sạn hội nghị 4–5★, gala dinner, team building và hóa đơn VAT doanh nghiệp.
          </p>
          <div style={{ marginTop: "20px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {groupCombos[0] && (
              <button
                type="button"
                className="btn-primary clickable"
                style={{ width: "auto", padding: "0 24px" }}
                onClick={() => openRegModal(groupCombos[0])}
              >
                Gửi Yêu Cầu Báo Giá Đoàn Ngay
              </button>
            )}
            <Link
              href="/lien-he"
              className="see-all-btn see-all-btn--white clickable"
              style={{ display: "inline-flex", alignItems: "center" }}
            >
              Liên hệ phòng MICE doanh nghiệp
            </Link>
          </div>
        </div>

        <div className="combo-catalog-wrap" style={{ display: "flex", flexDirection: "column", gap: "42px" }}>
          <section aria-label="Quyền lợi Combo đoàn doanh nghiệp">
            <h2 className="section-title" style={{ fontSize: "26px", marginBottom: "18px" }}>
              Đặc Quyền Gói Combo Doanh Nghiệp &amp; MICE
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "18px" }}>
              {MICE_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <article key={item.title} className="admin-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <span
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "12px",
                        background: "rgba(243,148,25,.14)",
                        color: "var(--orange)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon size={20} />
                    </span>
                    <h3 style={{ fontSize: "16px", fontWeight: 700, color: "var(--ink)" }}>{item.title}</h3>
                    <p style={{ fontSize: "13.5px", color: "var(--muted)", lineHeight: 1.6 }}>{item.desc}</p>
                  </article>
                );
              })}
            </div>
          </section>

          <section aria-label="Danh sách Combo đoàn nổi bật">
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "14px", flexWrap: "wrap", marginBottom: "20px" }}>
              <div>
                <h2 className="section-title" style={{ fontSize: "28px" }}>
                  Gói Combo Đoàn &amp; MICE Nổi Bật
                </h2>
                <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "4px" }}>
                  Tất cả gói đã bao gồm vé bay khứ hồi trong combo, lưu trú 4–5★, xe riêng &amp; trưởng đoàn hỗ trợ 24/7.
                </p>
              </div>
              <Link href="/combo" className="see-all-btn see-all-btn--white clickable">
                Xem tất cả Combo →
              </Link>
            </div>
            <div className="stays-grid">
              {groupCombos.map((c) => (
                <ComboCard key={c.id} combo={c} />
              ))}
            </div>
          </section>

          <section className="admin-card" aria-label="Quy trình tổ chức đoàn MICE">
            <h2 className="section-title" style={{ fontSize: "24px", marginBottom: "18px" }}>
              Quy Trình Tư Vấn &amp; Triển Khai Cho Doanh Nghiệp
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "16px" }}>
              {MICE_STEPS.map((s) => (
                <div
                  key={s.step}
                  style={{
                    padding: "16px",
                    borderRadius: "14px",
                    background: "#fdf6f0",
                    border: "1px solid rgba(29,26,28,0.06)",
                  }}
                >
                  <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--orange)" }}>BƯỚC {s.step}</span>
                  <div style={{ fontSize: "15.5px", fontWeight: 700, marginTop: "4px" }}>{s.title}</div>
                  <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "6px", lineHeight: 1.55 }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
      <BookingDialogs />
    </>
  );
}
