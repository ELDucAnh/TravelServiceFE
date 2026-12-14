"use client";
import { ViewState } from "@/components/ViewState";
import { TravelPhoto } from "@/components/TravelPhoto";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useKrung } from "@/context/KrungContext";

export default function TravelJournalSection() {
  const {
    articles,
    destinations,
    activeArticle,
    openArticleModal,
    closeArticleModal,
    openConsultModal,
    openDetail,
  } = useKrung();

  const sectionRef = useRef<HTMLElement | null>(null);
  const linkedDestBtnRef = useRef<HTMLButtonElement | null>(null);
  const [visibleCards, setVisibleCards] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal-id]"));
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idAttr = entry.target.getAttribute("data-reveal-id");
            if (idAttr) {
              const idNum = Number(idAttr);
              setVisibleCards((prev) => (prev[idNum] ? prev : { ...prev, [idNum]: true }));
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [articles]);

  const linkedDest = useMemo(() => {
    if (!activeArticle || !activeArticle.relatedDestinationId) return null;
    return destinations.find((d) => d.id === activeArticle.relatedDestinationId) ?? null;
  }, [activeArticle, destinations]);

  const handleJumpToDestination = () => {
    if (!linkedDest) return;
    const rectSource = linkedDestBtnRef.current?.getBoundingClientRect();
    const rect = rectSource
      ? {
          left: rectSource.left,
          top: rectSource.top,
          width: rectSource.width,
          height: rectSource.height,
        }
      : {
          left: window.innerWidth / 2 - 140,
          top: window.innerHeight / 2 - 100,
          width: 280,
          height: 200,
        };

    closeArticleModal();
    openDetail(linkedDest, rect);
  };

  return (
    <section id="journal" ref={sectionRef} className="editorial-section">
      <div className="stays-header">
        <div>
          <h2 className="section-title">Cẩm Nang &amp; Câu Chuyện Bangkok</h2>
          <p className="section-sub">
            Những bài viết biên tập chuyên sâu về văn hóa ven sông, bản đồ ẩm thực đêm và lịch trình
            sống chậm giúp bạn cảm nhận trọn vẹn nhịp sống Bangkok.
          </p>
        </div>
        <button
          type="button"
          className="see-all-btn clickable"
          onClick={() => openConsultModal("Gợi ý lịch trình Bangkok theo sở thích")}
        >
          Gợi Ý Lịch Trình Riêng
        </button>
      </div>

      {!articles.length && (
          <ViewState icon="explore" title="Chưa có bài viết nào">
            Hãy ghé lại sau để xem các gợi ý mới từ Krung Travel.
          </ViewState>
        )}
        <div className="journal-grid">
        {articles.map((article, idx) => {
          const isVisible = Boolean(visibleCards[article.id]);
          return (
            <button
              key={article.id}
              type="button"
              data-reveal-id={article.id}
              onClick={() => openArticleModal(article)}
              className={`post-card reveal-block clickable${isVisible ? " is-inview" : ""}`}
              style={{ "--rd": `${idx * 100}ms` } as React.CSSProperties}
            >
              <div className="post-cover">
                <TravelPhoto src={article.coverUrl} alt={article.title} loading="lazy" />
                <span className="post-badge">{article.badge}</span>
                <span className="post-duration">{article.readTime}</span>
              </div>

              <div className="post-body">
                <h3 className="post-title">{article.title}</h3>
                <p className="post-desc">{article.subtitle}</p>

                <div className="post-footer">
                  <span className="post-price" style={{ fontSize: "12.5px" }}>
                    {article.seasonTag}
                  </span>
                  <span className="post-cta">
                    Đọc cẩm nang
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {activeArticle && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          onClick={closeArticleModal}
        >
          <div className="modal-card modal-card--wide" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close clickable"
              aria-label="Đóng bài viết"
              onClick={closeArticleModal}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>

            {/* Left Column: Editorial Cover, Content Preview & Timeline */}
            <div className="modal-wide-left">
              <div
                style={{
                  position: "relative",
                  borderRadius: "16px",
                  overflow: "hidden",
                  aspectRatio: "16 / 9",
                  marginBottom: "18px",
                }}
              >
                <TravelPhoto
                  src={activeArticle.coverUrl}
                  alt={activeArticle.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <span className="post-badge">{activeArticle.badge}</span>
                <span className="post-duration">{activeArticle.readTime}</span>
              </div>

              <h3
                style={{
                  fontFamily: "var(--font-serif), Georgia, serif",
                  fontSize: "clamp(24px, 2.2vw, 30px)",
                  fontWeight: 600,
                  lineHeight: 1.2,
                  color: "var(--ink)",
                }}
              >
                {activeArticle.title}
              </h3>

              <p
                style={{
                  fontSize: "14px",
                  lineHeight: 1.6,
                  color: "var(--muted)",
                  marginTop: "8px",
                }}
              >
                {activeArticle.subtitle}
              </p>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginTop: "16px",
                  paddingBottom: "16px",
                  borderBottom: "1px solid rgba(29, 26, 28, .08)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <TravelPhoto
                    src={activeArticle.authorAvatar}
                    alt={activeArticle.author}
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--ink)" }}>
                      {activeArticle.author}
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                      {activeArticle.seasonTag}
                    </div>
                  </div>
                </div>

                <Link
                  href={`/bai-viet/${activeArticle.slug}`}
                  className="see-all-btn clickable"
                  onClick={closeArticleModal}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "7px 14px",
                    fontSize: "12.5px",
                  }}
                >
                  <span>Đọc bài đầy đủ</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              {activeArticle.highlights.length > 0 && (
                <div style={{ marginTop: "18px" }}>
                  <div
                    style={{
                      fontSize: "12.5px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: ".05em",
                      color: "var(--orange)",
                      marginBottom: "10px",
                    }}
                  >
                    Điểm Nhấn Trong Bài
                  </div>
                  <ul
                    style={{
                      listStyle: "none",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    {activeArticle.highlights.map((item) => (
                      <li
                        key={item}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "8px",
                          fontSize: "13.5px",
                          lineHeight: 1.5,
                          color: "var(--ink)",
                        }}
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="var(--orange)"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ flexShrink: 0, marginTop: "3px" }}
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeArticle.itinerary.length > 0 && (
                <div style={{ marginTop: "22px" }}>
                  <div
                    style={{
                      fontSize: "12.5px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: ".05em",
                      color: "var(--ink)",
                      marginBottom: "12px",
                    }}
                  >
                    Lịch Trình Gợi Ý
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "14px",
                      borderLeft: "2px solid rgba(243, 148, 25, .28)",
                      paddingLeft: "16px",
                      marginLeft: "6px",
                    }}
                  >
                    {activeArticle.itinerary.map((step) => (
                      <div key={step.day} style={{ position: "relative" }}>
                        <span
                          style={{
                            position: "absolute",
                            left: "-22px",
                            top: "4px",
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            background: "var(--orange)",
                            border: "2px solid #fffaf6",
                          }}
                        />
                        <div
                          style={{ fontSize: "11.5px", fontWeight: 700, color: "var(--orange)" }}
                        >
                          {step.day}
                        </div>
                        <div
                          style={{
                            fontSize: "14px",
                            fontWeight: 600,
                            color: "var(--ink)",
                            marginTop: "2px",
                          }}
                        >
                          {step.title}
                        </div>
                        <p
                          style={{
                            fontSize: "13px",
                            lineHeight: 1.55,
                            color: "var(--muted)",
                            marginTop: "3px",
                          }}
                        >
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {linkedDest && (
                <div
                  style={{
                    marginTop: "22px",
                    padding: "14px",
                    borderRadius: "14px",
                    background: "#fff",
                    border: "1px solid rgba(29, 26, 28, .08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                    <TravelPhoto
                      src={linkedDest.photo700}
                      alt={linkedDest.name}
                      style={{
                        width: "52px",
                        height: "52px",
                        borderRadius: "10px",
                        objectFit: "cover",
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "11px", fontWeight: 600, color: "var(--orange)" }}>
                        Điểm đến nổi bật trong bài
                      </div>
                      <div
                        style={{
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "var(--ink)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {linkedDest.name}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                        {linkedDest.area}
                      </div>
                    </div>
                  </div>
                  <button
                    ref={linkedDestBtnRef}
                    type="button"
                    onClick={handleJumpToDestination}
                    className="see-all-btn clickable"
                    style={{ flexShrink: 0, padding: "8px 14px", fontSize: "12.5px" }}
                  >
                    Xem điểm đến
                  </button>
                </div>
              )}
            </div>

            {/* Right Column: Editorial Consultation Form */}
            <div className="modal-wide-right">
              <h3 className="section-title">Lịch trình cho riêng bạn</h3>
              <p className="section-sub">
                Chọn điểm dừng và giờ ghé hoặc nhờ Krung Travel gợi ý dựa trên bài viết này.
              </p>
              <div className="row" style={{ marginTop: 20 }}>
                <Link className="primary" onClick={closeArticleModal} href="/hanh-trinh">
                  Lên lịch trình
                </Link>
                <button
                  className="pill"
                  onClick={() => {
                    closeArticleModal();
                    openConsultModal(activeArticle.title, { type: "itinerary" });
                  }}
                >
                  Nhận tư vấn
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
