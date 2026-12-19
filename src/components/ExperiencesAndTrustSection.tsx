"use client";
import { ViewState } from "@/components/ViewState";
import { TravelPhoto } from "@/components/TravelPhoto";

import React, { useEffect, useRef, useState } from "react";
import { useContent } from "@/context/ContentContext";
import { Star } from "lucide-react";
import { useKrung } from "@/context/KrungContext";
export default function ExperiencesAndTrustSection() {
  const { testimonials: TESTIMONIALS } = useContent();
  const { experiences, destinations, settings, openConsultModal } = useKrung();

  const expSectionRef = useRef<HTMLElement | null>(null);
  const trustSectionRef = useRef<HTMLElement | null>(null);
  const [visibleMap, setVisibleMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const targets: HTMLElement[] = [];
    if (expSectionRef.current) {
      targets.push(
        ...Array.from(expSectionRef.current.querySelectorAll<HTMLElement>("[data-reveal-id]")),
      );
    }
    if (trustSectionRef.current) {
      targets.push(
        ...Array.from(trustSectionRef.current.querySelectorAll<HTMLElement>("[data-reveal-id]")),
      );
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
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [experiences]);

  return (
    <>
      <section id="experiences" ref={expSectionRef} className="editorial-section">
        <div>
          <h2 className="section-title">Trải Nghiệm Văn Hóa &amp; Khoảnh Khắc Đáng Nhớ</h2>
          <p className="section-sub">
            Những lát cắt đặc trưng tạo nên sức hút riêng của Bangkok — từ chuyến phà hoàng hôn trên
            Chao Phraya đến văn hóa ẩm thực đêm và không gian sáng tạo đương đại.
          </p>
        </div>

        {!experiences.length && (
          <ViewState icon="explore" title="Chưa có trải nghiệm nào">
            Hãy ghé lại sau để xem các gợi ý mới từ Krung Travel.
          </ViewState>
        )}
        <div className="exp-grid">
          {experiences.map((exp, idx) => {
            const revealId = `exp-${exp.id}`;
            const isVisible = Boolean(visibleMap[revealId]);
            return (
              <article
                key={exp.id}
                data-reveal-id={revealId}
                className={`exp-card reveal-block${isVisible ? " is-inview" : ""}`}
                style={{ "--rd": `${idx * 90}ms` } as React.CSSProperties}
              >
                <div className="exp-img">
                  <TravelPhoto src={exp.imageUrl} alt={exp.title} loading="lazy" />
                </div>
                <span className="exp-area">{exp.area}</span>
                <h3 className="exp-title">{exp.title}</h3>
                <div className="exp-meta">{exp.timing}</div>
                <p className="exp-desc">{exp.description}</p>

                <div className="exp-bottom">
                  <div style={{ fontSize: "12.5px", fontWeight: 600, color: "var(--orange)" }}>
                    {exp.tagLabel}
                  </div>
                  <button
                    type="button"
                    className="exp-btn clickable"
                    onClick={() => openConsultModal(`Gợi ý trải nghiệm: ${exp.title}`)}
                  >
                    Tìm hiểu thêm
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
              {settings.trustEyebrow}
            </div>
            <h2 className="section-title">{settings.trustTitle}</h2>
            <p className="section-sub" style={{ maxWidth: "none" }}>
              {settings.trustDescription}
            </p>
          </div>

          <div className="trust-stats">
            <div className="trust-stat-card">
              <div className="trust-num">
                {settings.stat1Value === "24+" ? destinations.length : settings.stat1Value}
              </div>
              <div className="trust-label">{settings.stat1Label}</div>
            </div>
            <div className="trust-stat-card">
              <div className="trust-num">{settings.stat2Value}</div>
              <div className="trust-label">{settings.stat2Label}</div>
            </div>
            <div className="trust-stat-card">
              <div className="trust-num">{settings.stat3Value}</div>
              <div className="trust-label">{settings.stat3Label}</div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: "56px" }}>
          <h3 className="section-title">Cảm Nhận Từ Độc Giả &amp; Người Yêu Du Lịch</h3>
          <p className="section-sub">Chia sẻ minh họa từ hành trình khám phá Bangkok tự túc.</p>
          <div className="testi-grid">
            {TESTIMONIALS.map((item, idx) => {
              const key = "testi-" + idx;
              return (
                <article
                  key={item.name}
                  data-reveal-id={key}
                  className={"testi-card reveal-block" + (visibleMap[key] ? " is-inview" : "")}
                  style={{ "--rd": idx * 100 + "ms" } as React.CSSProperties}
                >
                  <div style={{ marginBottom: 12 }}>
                    <span className="stars-yellow" aria-hidden>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} />
                      ))}
                    </span>
                  </div>
                  <p className="testi-quote">&ldquo;{item.quote}&rdquo;</p>
                  <div className="testi-author">
                    <TravelPhoto src={item.avatar} alt={item.name} loading="lazy" />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--light-muted)" }}>{item.trip}</div>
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
