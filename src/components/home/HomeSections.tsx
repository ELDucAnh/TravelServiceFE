"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Bus,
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
import { COMBO_TYPE_META, ComboType } from "@/types/combo";

const INCLUDED_ITEMS = [
  { icon: Plane, title: "Vé khứ hồi đồng bộ", desc: "Bao gồm 20kg hành lý" },
  { icon: Building2, title: "Khách sạn 4–5★", desc: "Vị trí trung tâm, ăn sáng" },
  { icon: Bus, title: "Xe đưa đón sân bay", desc: "Tận nơi theo giờ hạ cánh" },
  { icon: UserCheck, title: "HDV tiếng Việt", desc: "Đồng hành suốt hành trình" },
  { icon: ShieldCheck, title: "Bảo hiểm du lịch", desc: "Mức bảo vệ lên đến 1 tỷ" },
];

const STYLE_CARDS: { type: ComboType; href: string; icon: typeof Users; cta: string }[] = [
  { type: "CA_NHAN", href: "/combo?type=CA_NHAN", icon: Sparkles, cta: "Xem combo cá nhân" },
  { type: "GIA_DINH", href: "/combo?type=GIA_DINH", icon: Users, cta: "Xem combo gia đình" },
  { type: "DOAN", href: "/doan", icon: Building2, cta: "Tìm hiểu gói Theo đoàn" },
  { type: "HONEYMOON", href: "/combo?type=HONEYMOON", icon: Heart, cta: "Xem combo trăng mật" },
];

export default function HomeSections() {
  const { testimonials: TESTIMONIALS } = useContent();
  const { publishedCombos, destinations } = useComboCms();
  const [selectedType, setSelectedType] = useState<"ALL" | ComboType>("ALL");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [signup, setSignup] = useState<"idle" | "pending" | "done" | "error">("idle");

  // Concise preview on homepage: max 4 featured combos with CTA to view all
  const featuredCombos = publishedCombos
    .filter((c) => (selectedType === "ALL" ? true : c.type === selectedType))
    .slice(0, 4);

  const bentoDestinations = destinations.filter((d) => d.featured).slice(0, 5);

  return (
    <>
      {/* 1. Dải "Combo trọn gói đã bao gồm" */}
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

      {/* 2. Combo nổi bật (rút gọn 4 thẻ + lọc nhanh + button Xem tất cả) */}
      <section id="combos" className="combo-section">
        <div className="stays-header">
          <div>
            <h2 className="section-title">Combo Châu Á Nổi Bật</h2>
            <p className="section-sub">
              Hành trình trọn gói đồng bộ vé bay khứ hồi, khách sạn 4–5★, xe đón tiễn và HDV tiếng Việt.
            </p>
          </div>
          <Link href="/combo" className="see-all-btn clickable">
            Xem chi tiết tất cả ({publishedCombos.length}) →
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

      {/* 3. Chọn theo hình thức (4 thẻ gọn) */}
      <section className="combo-section">
        <div className="stays-header">
          <div>
            <h2 className="section-title">Chọn Combo Theo Hình Thức</h2>
            <p className="section-sub">
              Thiết kế riêng cho từng nhóm đồng hành — từ cá nhân, gia đình đến đoàn công ty MICE.
            </p>
          </div>
          <Link href="/combo" className="see-all-btn clickable">
            Xem chi tiết →
          </Link>
        </div>

        <div className="styles-grid-4">
          {STYLE_CARDS.map((card) => {
            const meta = COMBO_TYPE_META[card.type];
            const Icon = card.icon;
            return (
              <Link key={card.type} href={card.href} className="style-card clickable">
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

      {/* 4. Điểm đến Châu Á nổi bật (Bento Grid 1 lớn + 4 nhỏ) */}
      <section id="destinations" className="combo-section">
        <div className="stays-header">
          <div>
            <h2 className="section-title">Điểm Đến Châu Á Nổi Tiếng Nhất</h2>
            <p className="section-sub">
              Chọn điểm đến yêu thích để xem cẩm nang chi tiết, hình ảnh thực tế và các combo tương ứng.
            </p>
          </div>
          <Link href="/combo" className="see-all-btn clickable">
            Xem chi tiết điểm đến →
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
                <TravelPhoto
                  sizes={idx === 0 ? "(max-width: 768px) 100vw, 640px" : "320px"}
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

      {/* 5. Banner Combo Đoàn & Doanh nghiệp (MICE) — rõ ràng rành mạch không dính chuyến bay lẻ */}
      <section className="combo-section">
        <div className="trust-banner">
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: "var(--orange)", marginBottom: "8px" }}>
              Giải Pháp Combo Đoàn &amp; Doanh Nghiệp (MICE)
            </div>
            <h2 className="section-title">Thiết Kế Combo Riêng Cho Công Ty Từ 10+ Khách</h2>
            <p className="section-sub" style={{ maxWidth: "none" }}>
              Đồng bộ vé đoàn, khách sạn hội nghị 4–5★, Gala Dinner, Team Building và xuất hóa đơn VAT trọn gói trong một đầu mối duy nhất.
            </p>
            <div style={{ marginTop: "20px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <Link
                href="/doan"
                className="btn-primary clickable"
                style={{ width: "auto", padding: "0 24px", display: "inline-flex", alignItems: "center" }}
              >
                Xem chi tiết Combo Đoàn
              </Link>
              <Link href="/combo?type=DOAN" className="see-all-btn see-all-btn--white clickable">
                Các gói MICE mẫu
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

      {/* 6. Cảm nhận ngắn & Nhận ưu đãi (KHÔNG để FAQ trên trang chủ) */}
      {TESTIMONIALS.length > 0 && (
        <section className="combo-section">
          <div className="stays-header">
            <div>
              <h2 className="section-title">Cảm Nhận Từ Du Khách</h2>
              <p className="section-sub">
                Chia sẻ thực tế của khách hàng sau các hành trình combo trọn gói Châu Á.
              </p>
            </div>
            <Link href="/ve-chung-toi" className="see-all-btn clickable">
              Về Krung Travel →
            </Link>
          </div>
          <div className="testi-grid">
            {TESTIMONIALS.slice(0, 3).map((item, index) => (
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

      {/* 7. Nhận lịch khởi hành mới & liên kết Hỏi đáp */}
      <section className="combo-section" style={{ paddingTop: "8px" }}>
        <div
          className="admin-card detail-layout"
          style={{
            padding: "30px",
            background: "linear-gradient(155deg, #fff 0%, #fce8da 100%)",
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: "24px",
            alignItems: "center",
          }}
        >
          <div>
            <span style={{ fontSize: "11.5px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)" }}>
              Ưu đãi mùa lễ hội 2026–2027
            </span>
            <h3 style={{ fontFamily: "var(--font-serif), serif", fontSize: "28px", fontWeight: 600, marginTop: "6px" }}>
              Nhận Lịch Khởi Hành &amp; Bảng Giá Combo Mới Nhất
            </h3>
            <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "8px", lineHeight: 1.55 }}>
              Để lại email nhận lịch mở bán combo Châu Á mới, hoặc ghé trang Hỏi đáp để xem giải đáp chi tiết về Visa, hành lý và chính sách giữ chỗ.
            </p>
            <div style={{ marginTop: "14px" }}>
              <Link href="/hoi-dap" className="see-all-btn see-all-btn--white clickable">
                Xem Câu Hỏi Thường Gặp (FAQ) →
              </Link>
            </div>
          </div>

          {signup === "done" ? (
            <div style={{ padding: "16px", borderRadius: "12px", background: "rgba(35,155,102,0.12)", color: "#197a4f", fontWeight: 600, fontSize: "14px" }}>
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
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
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
              {signup === "error" && <span role="alert" style={{ fontSize: "12.5px", color: "#c93b47" }}>Chưa đăng ký được. Kiểm tra email rồi thử lại.</span>}
              <button type="submit" disabled={signup === "pending"} className="btn-primary clickable">
                {signup === "pending" ? "Đang đăng ký…" : "Đăng Ký Nhận Ưu Đãi"}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
