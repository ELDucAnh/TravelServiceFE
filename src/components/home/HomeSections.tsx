"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Bus,
  ChevronDown,
  Heart,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from "lucide-react";
import ComboCard from "@/components/ComboCard";
import { useContent } from "@/context/ContentContext";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";
import { formatDuration } from "@/data/flightsData";
import { COMBO_TYPE_META, ComboType } from "@/types/combo";

const INCLUDED_ITEMS = [
  { icon: Plane, title: "Vé máy bay khứ hồi", desc: "Bao gồm 20kg hành lý" },
  { icon: Building2, title: "Khách sạn 4–5★", desc: "Vị trí trung tâm, ăn sáng" },
  { icon: Bus, title: "Xe đưa đón sân bay", desc: "Tận nơi theo giờ hạ cánh" },
  { icon: UserCheck, title: "HDV tiếng Việt", desc: "Đồng hành suốt hành trình" },
  { icon: ShieldCheck, title: "Bảo hiểm du lịch", desc: "Mức bảo vệ lên đến 1 tỷ" },
];

const STYLE_CARDS: { type: ComboType; icon: typeof Users; cta: string }[] = [
  { type: "CA_NHAN", icon: Sparkles, cta: "Xem combo cá nhân" },
  { type: "GIA_DINH", icon: Users, cta: "Xem combo gia đình" },
  { type: "DOAN", icon: Building2, cta: "Xem combo theo đoàn" },
  { type: "HONEYMOON", icon: Heart, cta: "Xem combo trăng mật" },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Chọn Combo phù hợp",
    desc: "Khám phá combo trọn gói theo điểm đến, thời lượng hoặc hình thức cá nhân, gia đình, đoàn công ty.",
  },
  {
    num: "02",
    title: "Lưu & Gửi form đăng ký",
    desc: "Lưu combo yêu thích vào tài khoản để so sánh, hoặc điền form giữ chỗ 2 bước không cần thanh toán trước.",
  },
  {
    num: "03",
    title: "Tư vấn viên xác nhận",
    desc: "Nhân viên Krung Travel liên hệ trong 15 phút để chốt lịch bay, hạng phòng và cập nhật trạng thái đơn.",
  },
  {
    num: "04",
    title: "Khởi hành trọn gói",
    desc: "Nhận bộ hồ sơ bay, voucher khách sạn điện tử và tận hưởng chuyến đi có xe đón & HDV tận nơi.",
  },
];



export default function HomeSections() {
  const { testimonials: TESTIMONIALS, faqs } = useContent();
  const { publishedCombos, publishedFlights, destinations, openRegModal, openFlightModal, formatMoney } = useComboCms();
  const [selectedType, setSelectedType] = useState<"ALL" | ComboType>("ALL");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [signup, setSignup] = useState<"idle" | "pending" | "done" | "error">("idle");

  const featuredCombos = publishedCombos
    .filter((c) => (selectedType === "ALL" ? true : c.type === selectedType))
    .slice(0, 8);

  const bentoDestinations = destinations.filter((d) => d.featured).slice(0, 5);

  const upcomingRows = publishedCombos
    .flatMap((c) =>
      c.departures.slice(0, 1).map((dep) => ({
        combo: c,
        dep,
        dest: destinations.find((d) => d.id === c.destinationId),
      }))
    )
    .slice(0, 5);

  return (
    <>
      {/* 3. Dải "Combo đã bao gồm" */}
      <section className="included-strip" aria-label="Combo trọn gói đã bao gồm">
        <div className="included-box">
          {INCLUDED_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="included-item">
                <div className="included-icon">
                  <Icon size={19} strokeWidth={1.8} />
                </div>
                <div>
                  <div style={{ fontSize: "13.5px", fontWeight: 700, color: "var(--ink)" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>{item.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Combo nổi bật + Tab lọc nhanh theo hình thức */}
      <section id="combos" className="combo-section">
        <div className="stays-header">
          <div>
            <h2 className="section-title">Combo Châu Á Nổi Bật</h2>
            <p className="section-sub">
              Hành trình đồng bộ vé máy bay khứ hồi, khách sạn tuyển chọn, xe đưa đón và HDV tiếng Việt. Lưu để so sánh hoặc gửi form đăng ký giữ chỗ.
            </p>
          </div>
          <Link href="/combo" className="see-all-btn clickable">
            Xem tất cả ({publishedCombos.length})
          </Link>
        </div>

        <div className="filter-strip">
          <div className="filter-pills" role="group" aria-label="Lọc combo theo hình thức">
            <button
              type="button"
              className={`filter-pill clickable${selectedType === "ALL" ? " is-active" : ""}`}
              onClick={() => setSelectedType("ALL")}
            >
              Tất cả
            </button>
            {(["CA_NHAN", "GIA_DINH", "DOAN", "HONEYMOON", "CAO_CAP"] as ComboType[]).map((t) => (
              <button
                key={t}
                type="button"
                className={`filter-pill clickable${selectedType === t ? " is-active" : ""}`}
                onClick={() => setSelectedType(t)}
              >
                {COMBO_TYPE_META[t].shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="stays-grid">
          {featuredCombos.map((combo) => (
            <ComboCard key={combo.id} combo={combo} />
          ))}
        </div>
      </section>

      {/* 5. Chọn theo hình thức (4 thẻ lớn) */}
      <section className="combo-section">
        <div>
          <h2 className="section-title">Chọn Combo Theo Hình Thức</h2>
          <p className="section-sub">
            Lịch trình được cân chỉnh theo đúng đối tượng đồng hành — từ cặp đôi, gia đình có trẻ nhỏ đến đoàn doanh nghiệp MICE.
          </p>
        </div>

        <div className="styles-grid-4">
          {STYLE_CARDS.map((card) => {
            const meta = COMBO_TYPE_META[card.type];
            const Icon = card.icon;
            return (
              <Link key={card.type} href={`/combo?type=${card.type}`} className="style-card clickable">
                <div className="included-icon" style={{ width: "44px", height: "44px" }}>
                  <Icon size={21} />
                </div>
                <h3 style={{ fontFamily: "var(--font-serif), serif", fontSize: "24px", fontWeight: 600 }}>
                  {meta.label}
                </h3>
                <p style={{ fontSize: "13.5px", lineHeight: 1.55, color: "var(--muted)", flex: 1 }}>
                  {meta.desc}
                </p>
                <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--orange)", marginTop: "6px" }}>
                  {card.cta} →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 6. Điểm đến Châu Á nổi bật (Bento Grid 1 lớn + 4 nhỏ) */}
      <section id="destinations" className="combo-section">
        <div className="stays-header">
          <div>
            <h2 className="section-title">Điểm Đến Châu Á Nổi Tiếng Nhất</h2>
            <p className="section-sub">
              Khám phá 6 quốc gia &amp; 8 thành phố được du khách Việt yêu thích nhất quanh năm.
            </p>
          </div>
          <Link href="/combo" className="see-all-btn clickable">
            Khám phá theo điểm đến
          </Link>
        </div>

        <div className="dest-bento">
          {bentoDestinations.map((dest, idx) => {
            const count = publishedCombos.filter((c) => c.destinationId === dest.id).length;
            return (
              <Link
                key={dest.id}
                href={`/diem-den/${dest.slug}`}
                className={`dest-bento-card clickable${idx === 0 ? " dest-bento-card--lead" : ""}`}
              >
                <TravelPhoto sizes={idx === 0 ? "(max-width: 768px) 100vw, 640px" : "320px"}
                  src={dest.heroImage || HERO_FALLBACK_PHOTO}
                  alt={`${dest.name}, ${dest.country}`}
                  loading="lazy"
                />
                <div className="dest-bento-overlay">
                  <span style={{ fontSize: "11.5px", fontWeight: 600, opacity: 0.9, textTransform: "uppercase" }}>
                    {dest.country} · {count} combo
                  </span>
                  <h3 style={{ fontFamily: "var(--font-serif), serif", fontSize: idx === 0 ? "32px" : "22px", fontWeight: 600 }}>
                    {dest.name}
                  </h3>
                  {idx === 0 && (
                    <p style={{ fontSize: "13.5px", opacity: 0.9, marginTop: "4px", maxWidth: "360px" }}>
                      {dest.tagline}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 7. Lịch khởi hành sắp tới */}
      <section className="combo-section">
        <div className="stays-header">
          <div>
            <h2 className="section-title">Lịch Khởi Hành Sắp Tới</h2>
            <p className="section-sub">
              Chọn ngày khởi hành gần nhất và điền form giữ chỗ ngay — tư vấn viên sẽ gọi xác nhận trong 15 phút.
            </p>
          </div>
        </div>

        <div className="departures-panel">
          <table className="departures-table">
            <thead>
              <tr>
                <th>Ngày khởi hành</th>
                <th>Combo trọn gói</th>
                <th>Điểm đến</th>
                <th>Số chỗ còn</th>
                <th>Giá từ / khách</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {upcomingRows.map(({ combo, dep, dest }) => (
                <tr key={dep.id}>
                  <td style={{ fontWeight: 700 }}>{dep.startDate}</td>
                  <td>
                    <Link href={`/combo/${combo.slug}`} className="clickable" style={{ fontWeight: 600 }}>
                      {combo.title}
                    </Link>
                    <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                      {combo.days}N{combo.nights}Đ · {COMBO_TYPE_META[combo.type].shortLabel}
                    </div>
                  </td>
                  <td>{dest ? `${dest.name}, ${dest.country}` : "Châu Á"}</td>
                  <td>
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: "999px",
                        fontSize: "12px",
                        fontWeight: 600,
                        background: "rgba(243,148,25,0.14)",
                        color: "#b56506",
                      }}
                    >
                      Còn {dep.seatsLeft} chỗ
                    </span>
                  </td>
                  <td style={{ fontWeight: 700 }}>{formatMoney(dep.priceAdult)}</td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      type="button"
                      className="exp-btn clickable"
                      onClick={() => openRegModal(combo, dep.startDate)}
                    >
                      Đăng ký
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 7.5 Chuyến bay Châu Á nổi bật */}
      <section className="combo-section">
        <div className="stays-header">
          <div>
            <h2 className="section-title">Chuyến Bay Châu Á Giá Tốt</h2>
            <p className="section-sub">
              Bay thẳng từ TP.HCM, Hà Nội, Đà Nẵng đi Bangkok, Tokyo, Seoul, Singapore &amp; Bali — đã gồm hành lý tiêu chuẩn, gửi yêu cầu đặt chỗ miễn phí.
            </p>
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <Link href="/thong-tin?tab=hanh-ly" className="see-all-btn clickable">
              Hành lý &amp; Visa
            </Link>
            <Link href="/chuyen-bay" className="see-all-btn clickable" style={{ background: "var(--ink)", color: "#fff" }}>
              Xem tất cả ({publishedFlights.length}) →
            </Link>
          </div>
        </div>

        <div className="home-flights-grid">
          {publishedFlights.filter((f) => f.featured).slice(0, 3).map((fl) => (
            <article key={fl.id} className="home-flight-mini">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                <div className="flight-airline-badge">
                  <span className="flight-airline-code" style={{ background: fl.airlineColor }}>
                    {fl.airlineCode}
                  </span>
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 700 }}>{fl.airline}</div>
                    <div style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>{fl.code}</div>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    padding: "3px 9px",
                    borderRadius: "999px",
                    background: "rgba(35,155,102,0.12)",
                    color: "#197a4f",
                  }}
                >
                  {fl.stops === 0 ? "Bay thẳng" : "1 điểm dừng"}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  borderRadius: "14px",
                  background: "#fdf9f6",
                  border: "1px solid rgba(29,26,28,0.05)",
                }}
              >
                <div>
                  <div style={{ fontSize: "18px", fontWeight: 800 }}>{fl.outbound.departTime}</div>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>{fl.outbound.departAirport}</div>
                </div>
                <div style={{ textAlign: "center", fontSize: "11.5px", color: "var(--light-muted)" }}>
                  <div>{formatDuration(fl.outbound.durationMinutes)}</div>
                  <div style={{ color: "var(--orange)", fontWeight: 700 }}>
                    {fl.tripType === "ROUND_TRIP" ? "⇄ Khứ hồi" : "→ Một chiều"}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "18px", fontWeight: 800 }}>{fl.outbound.arriveTime}</div>
                  <div style={{ fontSize: "12px", color: "var(--muted)" }}>{fl.outbound.arriveAirport}</div>
                </div>
              </div>

              <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>
                {fl.outbound.departCity} → {fl.outbound.arriveCity} · {fl.baggageChecked}
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: "10px", borderTop: "1px solid rgba(29,26,28,0.06)" }}>
                <div>
                  <div style={{ fontSize: "11.5px", color: "var(--light-muted)" }}>Giá từ / khách</div>
                  <strong style={{ fontSize: "18px", color: "var(--ink)" }}>{formatMoney(fl.cabinPrices.ECONOMY)}</strong>
                </div>
                <button
                  type="button"
                  className="exp-btn clickable"
                  onClick={() => openFlightModal(fl)}
                >
                  Giữ chỗ
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 8. Banner Đoàn & Doanh nghiệp (MICE) */}
      <section className="combo-section">
        <div className="trust-banner">
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: "var(--orange)", marginBottom: "8px" }}>
              Giải Pháp Đoàn &amp; Doanh Nghiệp (MICE)
            </div>
            <h2 className="section-title">Thiết Kế Combo Riêng Cho Công Ty Từ 10+ Khách</h2>
            <p className="section-sub" style={{ maxWidth: "none" }}>
              Tối ưu chi phí vé đoàn, sắp xếp phòng hội nghị, đêm Gala Dinner, Team Building bãi biển và xuất hóa đơn VAT đầy đủ. Gửi thông tin tổ chức để nhận 2 phương án báo giá trong ngày.
            </p>
            <div style={{ marginTop: "20px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Link
                href="/doan"
                className="btn-primary clickable"
                style={{ width: "auto", padding: "0 24px", display: "inline-flex", alignItems: "center" }}
              >
                Nhận báo giá đoàn
              </Link>
              <Link href="/combo?type=DOAN" className="see-all-btn clickable">
                Xem gói MICE mẫu
              </Link>
            </div>
          </div>

          <div className="trust-stats">
            <div className="trust-stat-card">
              <div className="trust-num">120+</div>
              <div className="trust-label">Đoàn doanh nghiệp đã tổ chức</div>
            </div>
            <div className="trust-stat-card">
              <div className="trust-num">4.9/5</div>
              <div className="trust-label">Đánh giá hài lòng sau chuyến đi</div>
            </div>
            <div className="trust-stat-card">
              <div className="trust-num">15 phút</div>
              <div className="trust-label">Phản hồi báo giá theo yêu cầu</div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Quy trình 4 bước */}
      <section className="combo-section">
        <div>
          <h2 className="section-title">Quy Trình Đăng Ký Đơn Giản</h2>
          <p className="section-sub">
            Không thanh toán trực tuyến rủi ro — lưu combo thoải mái và gửi form để chuyên viên đồng hành cùng bạn.
          </p>
        </div>
        <div className="process-grid-4">
          {PROCESS_STEPS.map((s) => (
            <div key={s.num} className="process-step">
              <div className="process-num">{s.num}</div>
              <h3 style={{ fontSize: "16.5px", fontWeight: 700, marginBottom: "6px" }}>{s.title}</h3>
              <p style={{ fontSize: "13.5px", lineHeight: 1.55, color: "var(--muted)" }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {TESTIMONIALS.length > 0 && (
      <section className="combo-section">
        <div>
          <h2 className="section-title">Cảm Nhận Từ Du Khách</h2>
          <p className="section-sub">
            Trải nghiệm thực tế của khách hàng cá nhân, gia đình và doanh nghiệp khi đặt combo trọn gói tại Krung Travel.
          </p>
        </div>
        <div className="testi-grid">
          {TESTIMONIALS.map((item, index) => (
            <article key={index} className="testi-card">
              <div style={{ marginBottom: "12px" }}>
                <span className="stars-yellow">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <Star key={idx} />
                  ))}
                </span>
              </div>
              <p className="testi-quote">&ldquo;{item.quote}&rdquo;</p>
              <div className="testi-author">
                <TravelPhoto sizes="48px" src={item.avatar} alt={item.name} />
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 600 }}>{item.name}</div>
                  <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>{item.trip}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      )}
      {/* 11. FAQ ngắn & CTA nhận ưu đãi */}
      <section className="combo-section">
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "28px", alignItems: "start" }} className="detail-layout">
          <div>
            <h2 className="section-title">Câu Hỏi Thường Gặp</h2>
            <div className="faq-list">
              {faqs.slice(0, 5).map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.question} className="faq-item">
                    <button
                      type="button"
                      className="faq-trigger clickable"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={18}
                        style={{
                          transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform .25s ease",
                          flexShrink: 0,
                        }}
                      />
                    </button>
                    {isOpen && <div className="faq-body">{faq.answer}</div>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="admin-card" style={{ padding: "28px", background: "linear-gradient(155deg, #fff 0%, #fce8da 100%)" }}>
            <span style={{ fontSize: "11.5px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)" }}>
              Ưu đãi mùa lễ hội 2026–2027
            </span>
            <h3 style={{ fontFamily: "var(--font-serif), serif", fontSize: "28px", fontWeight: 600, marginTop: "6px" }}>
              Nhận Lịch Khởi Hành &amp; Bảng Giá Combo Mới Nhất
            </h3>
            <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "8px", lineHeight: 1.55 }}>
              Để lại email để nhận thông báo khi mở bán đợt combo mới tới Nhật Bản, Hàn Quốc, Thái Lan, Singapore, Đài Loan và Bali.
            </p>
            {signup === "done" ? (
              <div style={{ marginTop: "16px", padding: "14px", borderRadius: "12px", background: "rgba(35,155,102,0.12)", color: "#197a4f", fontWeight: 600, fontSize: "13.5px" }}>
                Đã đăng ký nhận bản tin ưu đãi Krung Travel!
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (signup === "pending") return;
                  setSignup("pending");
                  try {
                    const response = await fetch("/api/newsletter", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email: newsletterEmail }),
                    });
                    setSignup(response.ok ? "done" : "error");
                  } catch {
                    setSignup("error");
                  }
                }}
                style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <input
                  type="email"
                  required
                  className="form-input clickable"
                  placeholder="Nhập email của bạn..."
                  maxLength={254}
                  disabled={signup === "pending"}
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                {signup === "error" && <span role="alert">Chưa đăng ký được. Kiểm tra email rồi thử lại.</span>}
                <button type="submit" disabled={signup === "pending"} className="btn-primary clickable">
                  {signup === "pending" ? "Đang đăng ký…" : "Đăng Ký Nhận Ưu Đãi"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
