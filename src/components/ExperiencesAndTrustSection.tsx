"use client";

import React, { useEffect, useRef, useState } from "react";
import { useKrung } from "@/context/KrungContext";
import { EXPERIENCES, TESTIMONIALS } from "@/data/krungData";
import { ExperienceItem } from "@/types/krung";

function formatDateLabel(date: Date | null): string {
  if (!date) return "Linh hoạt";
  return `${date.getDate()} Th${date.getMonth() + 1}, ${date.getFullYear()}`;
}

function FiveYellowStars() {
  return (
    <span className="stars-yellow" aria-label="5 trên 5 sao">
      {[0, 1, 2, 3, 4].map((idx) => (
        <svg key={idx} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z" />
        </svg>
      ))}
    </span>
  );
}

export default function ExperiencesAndTrustSection() {
  const {
    formatPrice,
    user,
    submitBooking,
    openConsultModal,
    checkInDate,
    checkOutDate,
    adultsCount,
    childrenCount,
  } = useKrung();

  const expSectionRef = useRef<HTMLElement | null>(null);
  const trustSectionRef = useRef<HTMLElement | null>(null);
  const [visibleMap, setVisibleMap] = useState<Record<string, boolean>>({});
  const [bookedExpIds, setBookedExpIds] = useState<string[]>([]);

  useEffect(() => {
    const targets: HTMLElement[] = [];
    if (expSectionRef.current) {
      targets.push(...Array.from(expSectionRef.current.querySelectorAll<HTMLElement>("[data-reveal-id]")));
    }
    if (trustSectionRef.current) {
      targets.push(...Array.from(trustSectionRef.current.querySelectorAll<HTMLElement>("[data-reveal-id]")));
    }
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-reveal-id");
            if (id) {
              setVisibleMap((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleBookExperience = (exp: ExperienceItem) => {
    if (!user) {
      openConsultModal(exp.title);
      return;
    }

    const totalGuests = adultsCount + childrenCount;
    submitBooking({
      type: "experience",
      title: exp.title,
      subtitle: `${exp.area} · ${exp.duration} · ${formatPrice(exp.priceUsd)}`,
      customerName: user.name,
      customerPhone: user.phone,
      customerEmail: user.email,
      checkIn: formatDateLabel(checkInDate),
      checkOut: formatDateLabel(checkOutDate),
      guests: totalGuests > 0 ? totalGuests : 2,
      note: `Đặt gói vé / combo: ${exp.title}`,
    });

    setBookedExpIds((prev) => (prev.includes(exp.id) ? prev : [...prev, exp.id]));
  };

  return (
    <>
      <section id="experiences" ref={expSectionRef} className="editorial-section">
        <div>
          <h2 className="section-title">Chặng Bay &amp; Combo Giá Tốt Đi Bangkok</h2>
          <p className="section-sub">
            Đặt vé máy bay thẳng từ TP.HCM / Hà Nội đi Bangkok hoặc chọn nhanh Combo Vé + Khách sạn đồng bộ giờ nhận phòng, giá minh bạch không phí ẩn.
          </p>
        </div>

        <div className="exp-grid">
          {EXPERIENCES.map((exp, idx) => {
            const isVisible = Boolean(visibleMap[exp.id]);
            const isBooked = bookedExpIds.includes(exp.id);
            return (
              <article
                key={exp.id}
                data-reveal-id={exp.id}
                className={`exp-card reveal-block${isVisible ? " is-inview" : ""}`}
                style={{ "--rd": `${idx * 90}ms` } as React.CSSProperties}
              >
                <div className="exp-img">
                  <img src={exp.imageUrl} alt={exp.title} loading="lazy" />
                </div>
                <span className="exp-area">{exp.area}</span>
                <h3 className="exp-title">{exp.title}</h3>
                <div className="exp-meta">{exp.duration}</div>
                <p className="exp-desc">{exp.description}</p>

                <div className="exp-bottom">
                  <div>
                    <div style={{ fontSize: "15.5px", fontWeight: 700, color: "var(--ink)" }}>
                      {formatPrice(exp.priceUsd)}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--light-muted)" }}>/ khách</div>
                  </div>
                  <button
                    type="button"
                    className="exp-btn clickable"
                    onClick={() => handleBookExperience(exp)}
                  >
                    {isBooked ? "Đã Giữ Chỗ ✓" : "Đặt Vé / Combo"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="trust" ref={trustSectionRef} className="editorial-section">
        <div
          data-reveal-id="trust-banner"
          className={`trust-banner reveal-block${visibleMap["trust-banner"] ? " is-inview" : ""}`}
          style={{ "--rd": "0ms" } as React.CSSProperties}
        >
          <div>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: ".06em",
                color: "var(--orange)",
                marginBottom: "8px",
              }}
            >
              Đặc Quyền Đặt Vé &amp; Phòng
            </div>
            <h2 className="section-title">Vì Sao Đặt Cùng Krung Travel</h2>
            <p className="section-sub" style={{ maxWidth: "none" }}>
              Đặt vé máy bay và khách sạn Bangkok đồng bộ chỉ trên một nền tảng. Hưởng ưu đãi Combo Tiết Kiệm đến 15%, giá hiển thị cuối cùng minh bạch, thanh toán an toàn đa phương thức cùng đội ngũ hỗ trợ tiếng Việt 24/7 khi cần đổi lịch bay hoặc giờ nhận phòng.
            </p>
          </div>

          <div className="trust-stats">
            <div className="trust-stat-card">
              <div className="trust-num">15%</div>
              <div className="trust-label">Tiết kiệm khi đặt Combo Bay + Phòng</div>
            </div>
            <div className="trust-stat-card">
              <div className="trust-num">50+</div>
              <div className="trust-label">Hãng bay &amp; Khách sạn đối tác Bangkok</div>
            </div>
            <div className="trust-stat-card">
              <div className="trust-num">24/7</div>
              <div className="trust-label">Hỗ trợ đổi vé &amp; đặt phòng tiếng Việt</div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: "56px" }}>
          <h3 className="section-title">Đánh Giá Từ Khách Hàng Đặt Vé &amp; Phòng</h3>
          <p className="section-sub">
            Trải nghiệm thực tế từ khách hàng Việt đã đặt vé máy bay, khách sạn và Combo Tiết Kiệm đi Bangkok cùng Krung Travel.
          </p>

          <div className="testi-grid">
            {TESTIMONIALS.map((item, idx) => {
              const revealKey = `testi-${idx}`;
              const isVisible = Boolean(visibleMap[revealKey]);
              return (
                <article
                  key={item.name}
                  data-reveal-id={revealKey}
                  className={`testi-card reveal-block${isVisible ? " is-inview" : ""}`}
                  style={{ "--rd": `${idx * 100}ms` } as React.CSSProperties}
                >
                  <div style={{ marginBottom: "12px" }}>
                    <FiveYellowStars />
                  </div>
                  <p className="testi-quote">&ldquo;{item.quote}&rdquo;</p>
                  <div className="testi-author">
                    <img src={item.avatar} alt={item.name} loading="lazy" />
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--ink)" }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                        {item.trip}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
