"use client";
import { TravelPhoto } from "@/components/TravelPhoto";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, MapPin } from "lucide-react";
import { useKrung } from "@/context/KrungContext";
import { Destination, TravelArticle } from "@/types/krung";

export default function ArticlePageClient({
  article,
  relatedDestination,
  moreArticles,
}: {
  article: TravelArticle;
  relatedDestination: Destination | null;
  moreArticles: TravelArticle[];
}) {
  const { openConsultModal } = useKrung();
  const [copied, setCopied] = useState(false);

  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <main className="dat-cho-main">
      <nav className="detail-breadcrumb" style={{ marginBottom: "22px" }} aria-label="Điều hướng bài viết">
        <Link href="/" className="crumb-link clickable">
          Trang chủ
        </Link>
        <span className="crumb-sep" aria-hidden="true">
          ›
        </span>
        <Link href="/#journal" className="crumb-link clickable">
          Cẩm nang
        </Link>
        <span className="crumb-sep" aria-hidden="true">
          ›
        </span>
        <span className="crumb-current">{article.title}</span>

        <Link
          href="/#journal"
          className="crumb-link clickable"
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "7px 16px",
            borderRadius: "999px",
            background: "rgba(255,255,255,0.85)",
            border: "1px solid rgba(29,26,28,0.1)",
          }}
        >
          <ArrowLeft size={14} />
          <span>Về cẩm nang</span>
        </Link>
      </nav>

      <article className="editorial-article-shell">
        <div className="editorial-article-header">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: "999px",
                background: "rgba(243, 148, 25, 0.16)",
                color: "#c7740a",
              }}
            >
              {article.badge}
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                fontSize: "12.5px",
                color: "var(--muted)",
              }}
            >
              <Clock size={14} />
              {article.readTime}
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                fontSize: "12.5px",
                color: "var(--muted)",
              }}
            >
              <Calendar size={14} />
              {article.seasonTag}
            </span>
          </div>

          <h1
            className="detail-title"
            style={{ marginTop: "14px", fontSize: "clamp(32px, 3.8vw, 52px)" }}
          >
            {article.title}
          </h1>

          <p
            style={{
              fontSize: "16px",
              lineHeight: 1.65,
              color: "var(--muted)",
              marginTop: "12px",
            }}
          >
            {article.subtitle}
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px",
              marginTop: "18px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <TravelPhoto
                sizes="64px" src={article.authorAvatar}
                alt={article.author}
                style={{ width: "38px", height: "38px", borderRadius: "50%", objectFit: "cover" }}
              />
              <div>
                <div style={{ fontSize: "14px", fontWeight: 600 }}>{article.author}</div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                  Chuyên mục {article.category}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button type="button" className="see-all-btn clickable" onClick={handleCopyLink}>
                {copied ? "Đã sao chép link ✓" : "Chia sẻ bài viết"}
              </button>
              <button
                type="button"
                className="btn-primary clickable"
                style={{ width: "auto", height: "38px", padding: "0 18px", fontSize: "13px" }}
                onClick={() => openConsultModal(`Tư vấn theo bài: ${article.title}`)}
              >
                Tư vấn lịch trình
              </button>
            </div>
          </div>
        </div>

        <div className="editorial-article-cover">
          <TravelPhoto sizes="(max-width: 960px) 100vw, 960px" fetchPriority="high" src={article.coverUrl} alt={article.title} />
        </div>

        <div className="editorial-article-grid">
          <div className="editorial-prose">
            {paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}

            {article.itinerary.length > 0 && (
              <div style={{ marginTop: "32px" }}>
                <h2 className="detail-subhead" style={{ marginTop: 0 }}>
                  Gợi Ý Dòng Thời Gian Tham Quan
                </h2>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                    borderLeft: "2px solid rgba(243, 148, 25, .35)",
                    paddingLeft: "18px",
                    marginLeft: "6px",
                    marginTop: "16px",
                  }}
                >
                  {article.itinerary.map((step) => (
                    <div key={step.day} style={{ position: "relative" }}>
                      <span
                        style={{
                          position: "absolute",
                          left: "-24px",
                          top: "4px",
                          width: "10px",
                          height: "10px",
                          borderRadius: "50%",
                          background: "var(--orange)",
                          border: "2px solid #fff9f5",
                        }}
                      />
                      <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--orange)" }}>
                        {step.day}
                      </div>
                      <div style={{ fontSize: "16px", fontWeight: 700, marginTop: "2px" }}>
                        {step.title}
                      </div>
                      <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "4px" }}>
                        {step.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            {article.highlights.length > 0 && (
              <div className="dat-cho-account-box">
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--orange)",
                    marginBottom: "10px",
                  }}
                >
                  Điểm Nhấn Đáng Chú Ý
                </div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                  {article.highlights.map((item) => (
                    <li key={item} style={{ fontSize: "13.5px", lineHeight: 1.55, color: "var(--ink)" }}>
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedDestination && (
              <div className="dat-cho-account-box">
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--orange)",
                    marginBottom: "10px",
                  }}
                >
                  Điểm Đến Gợi Ý Trong Bài
                </div>
                <TravelPhoto
                  src={relatedDestination.photo700}
                  alt={relatedDestination.name}
                  style={{
                    width: "100%",
                    height: "150px",
                    objectFit: "cover",
                    borderRadius: "14px",
                    marginBottom: "10px",
                  }}
                />
                <div style={{ fontSize: "16px", fontWeight: 700 }}>{relatedDestination.name}</div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "12.5px",
                    color: "var(--muted)",
                    marginTop: "4px",
                  }}
                >
                  <MapPin size={13} />
                  <span>{relatedDestination.area}</span>
                </div>
                <Link
                  href={`/diem-den/${relatedDestination.slug}`}
                  className="btn-dark clickable"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: "12px",
                  }}
                >
                  Khám phá điểm đến
                </Link>
              </div>
            )}
          </aside>
        </div>
      </article>

      {moreArticles.length > 0 && (
        <section className="similar-section">
          <h2 className="section-title">Bài Viết &amp; Cẩm Nang Khác</h2>
          <div className="journal-grid" style={{ marginTop: "20px" }}>
            {moreArticles.map((art) => (
              <Link
                key={art.id}
                href={`/bai-viet/${art.slug}`}
                className="post-card clickable"
              >
                <div className="post-cover">
                  <TravelPhoto src={art.coverUrl} alt={art.title} loading="lazy" />
                  <span className="post-badge">{art.badge}</span>
                  <span className="post-duration">{art.readTime}</span>
                </div>
                <div className="post-body">
                  <h3 className="post-title">{art.title}</h3>
                  <p className="post-desc">{art.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
