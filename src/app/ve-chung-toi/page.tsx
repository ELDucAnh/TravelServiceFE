"use client";

import React from "react";
import Link from "next/link";
import { Award, Building2, Compass, Headphones, Plane, ShieldCheck } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import RegistrationModal from "@/components/RegistrationModal";
import FlightBookingModal from "@/components/FlightBookingModal";

const STATS = [
  { num: "18.500+", label: "Lượt khách bay & đi Combo Châu Á" },
  { num: "8 hãng bay", label: "Đối tác hàng không 4–5★ Châu Á" },
  { num: "120+", label: "Đoàn doanh nghiệp MICE đã tổ chức" },
  { num: "15 phút", label: "Thời gian phản hồi giữ chỗ PNR & Combo" },
];

const AIRLINE_PARTNERS = [
  { code: "VN", name: "Vietnam Airlines", note: "Đối tác chiến lược tuyến VN ↔ Châu Á", color: "#0c4a6e" },
  { code: "NH", name: "ANA Japan", note: "Hãng 5★ tuyến Tokyo Narita / Haneda", color: "#1d4ed8" },
  { code: "SQ", name: "Singapore Airlines", note: "Đường bay Singapore & nối chuyến Bali", color: "#b45309" },
  { code: "KE", name: "Korean Air", note: "Nhà ga Incheon T2 chuẩn quốc tế", color: "#0284c7" },
  { code: "TG", name: "Thai Airways", note: "Tuyến Bangkok di sản & Phuket", color: "#581c87" },
  { code: "JL", name: "Japan Airlines", note: "Bay đêm Hà Nội ↔ Tokyo tối ưu lịch", color: "#991b1b" },
  { code: "BR", name: "EVA Air", note: "Hãng 5★ Đài Loan tặng 2x23kg ký gửi", color: "#15803d" },
  { code: "VJ", name: "Vietjet Air", note: "Bay thẳng Bali & Phuket tiết kiệm", color: "#b91c1c" },
];

const COMMITMENTS = [
  {
    icon: Plane,
    title: "Giữ chỗ minh bạch — Chưa cần thanh toán trước",
    desc: "Khách hàng tự do so sánh chuyến bay & Combo, gửi yêu cầu giữ chỗ không rủi ro. Chuyên viên xác nhận hạng ghế và báo giá trọn gói đã gồm thuế phí.",
  },
  {
    icon: ShieldCheck,
    title: "Bảo vệ lịch trình & Hỗ trợ Visa tận tâm",
    desc: "Cung cấp xác nhận đặt chỗ chuẩn Lãnh sự quán, hỗ trợ thẩm định hồ sơ Nhật Bản, Hàn Quốc, Đài Loan và bảo hiểm du lịch quốc tế lên đến 1 tỷ VNĐ.",
  },
  {
    icon: Building2,
    title: "Khảo sát thực tế khách sạn & đối tác bản địa",
    desc: "Trực tiếp làm việc cùng mạng lưới khách sạn 4–5★ trung tâm tại Bangkok, Tokyo, Kyoto, Seoul, Singapore, Đài Bắc và Bali.",
  },
  {
    icon: Headphones,
    title: "Đồng hành 24/7 suốt chặng bay & hành trình",
    desc: "Đội ngũ điều hành tại TP.HCM và Bangkok luôn túc trực hỗ trợ đổi chuyến, check-in online, đón tiễn sân bay và xử lý phát sinh ngay tức thì.",
  },
];

export default function AboutPage() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <div className="page-peach-header">
          <div className="detail-breadcrumb" style={{ marginBottom: "12px" }}>
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <Link href="/thong-tin" className="crumb-link clickable">Thông tin</Link>
            <span className="crumb-sep">›</span>
            <span className="crumb-current">Về Krung Travel</span>
          </div>
          <h1 className="section-title">Về Krung Travel</h1>
          <p className="section-sub">
            Nền tảng chuyên biệt về Combo Du Lịch Châu Á Trọn Gói và Tra cứu – Giữ chỗ Chuyến Bay Quốc Tế, đồng hành từ lúc lên kế hoạch đến khi hạ cánh an toàn.
          </p>
        </div>

        <div className="combo-catalog-wrap" style={{ display: "flex", flexDirection: "column", gap: "36px" }}>
          {/* KPIs */}
          <div className="about-stats-grid">
            {STATS.map((s) => (
              <div key={s.label} className="admin-card" style={{ textAlign: "center" }}>
                <div className="trust-num" style={{ color: "var(--orange)" }}>{s.num}</div>
                <div className="trust-label">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Brand Story */}
          <div className="admin-card" style={{ padding: "32px", lineHeight: 1.78, fontSize: "15px", color: "var(--muted)" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)", marginBottom: "8px" }}>
              <Compass size={15} /> Câu chuyện thương hiệu
            </div>
            <h2 className="detail-subhead" style={{ marginTop: 0 }}>
              Từ Bangkok Đến 8 Kinh Đô Châu Á — Trải Nghiệm Bay &amp; Nghỉ Dưỡng Đồng Bộ
            </h2>
            <p>
              Krung Travel khởi nguồn từ văn phòng điều hành tại Khlong San (Bangkok) và Quận 1 (TP. Hồ Chí Minh) với mục tiêu xóa bỏ sự rườm rà khi tự ghép nối chuyến bay, thủ tục visa, khách sạn và xe cộ tại nước ngoài.
            </p>
            <p style={{ marginTop: "12px" }}>
              Dù bạn cần một <strong>Combo Trọn Gói</strong> hoàn chỉnh (bay + khách sạn 4–5★ + xe đưa đón + HDV tiếng Việt) hay chỉ cần <strong>tra cứu và giữ chỗ chuyến bay Châu Á</strong> với giờ bay đẹp, hành lý minh bạch và hỗ trợ đổi/hoàn linh hoạt — Krung Travel luôn đứng sau đồng hành 1-1 từ khâu tư vấn cho tới lúc bạn trở về nhà.
            </p>
          </div>

          {/* 4 Commitments */}
          <div>
            <h2 className="section-title">4 Cam Kết Dịch Vụ Của Krung Travel</h2>
            <div className="visa-grid" style={{ marginTop: "20px" }}>
              {COMMITMENTS.map((c) => {
                const Icon = c.icon;
                return (
                  <div key={c.title} className="admin-card" style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
                    <div className="included-icon" style={{ width: "46px", height: "46px" }}>
                      <Icon size={21} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: "16.5px", fontWeight: 700, color: "var(--ink)" }}>{c.title}</h3>
                      <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "6px", lineHeight: 1.6 }}>
                        {c.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Airline Partners */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)", marginBottom: "6px" }}>
              <Award size={15} /> Mạng lưới hàng không đối tác
            </div>
            <h2 className="section-title">Đối Tác Hãng Bay Châu Á Tin Cậy</h2>
            <div className="partner-chips-grid" style={{ marginTop: "20px" }}>
              {AIRLINE_PARTNERS.map((p) => (
                <div key={p.code} className="partner-chip">
                  <span className="flight-airline-code" style={{ background: p.color }}>
                    {p.code}
                  </span>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--ink)" }}>{p.name}</div>
                    <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "2px" }}>{p.note}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="trust-banner">
            <div>
              <h2 className="section-title">Sẵn Sàng Cho Chuyến Đi Châu Á Tiếp Theo?</h2>
              <p className="section-sub" style={{ maxWidth: "none" }}>
                Khám phá danh sách chuyến bay giá tốt hoặc chọn ngay một Combo trọn gói đã được Krung Travel tối ưu lịch trình.
              </p>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "20px" }}>
                <Link href="/chuyen-bay" className="btn-primary clickable" style={{ width: "auto", padding: "0 24px", display: "inline-flex", alignItems: "center" }}>
                  Tìm Chuyến Bay Châu Á
                </Link>
                <Link href="/combo" className="see-all-btn clickable" style={{ background: "#fff" }}>
                  Khám phá Combo Trọn Gói
                </Link>
                <Link href="/lien-he" className="see-all-btn clickable" style={{ background: "#fff" }}>
                  Liên hệ văn phòng
                </Link>
              </div>
            </div>
            <div style={{ fontSize: "13.5px", color: "var(--muted)", lineHeight: 1.75 }}>
              <div><strong style={{ color: "var(--ink)" }}>Văn phòng TP.HCM:</strong> Tầng 8, Saigon Centre, Quận 1</div>
              <div><strong style={{ color: "var(--ink)" }}>Văn phòng Bangkok:</strong> 128 Charoen Krung Rd, Khlong San</div>
              <div><strong style={{ color: "var(--ink)" }}>Hotline 8:00–22:00:</strong> 1900 6888</div>
              <div><strong style={{ color: "var(--ink)" }}>Email:</strong> hello@krungtravel.vn</div>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
      <RegistrationModal />
      <FlightBookingModal />
    </>
  );
}
