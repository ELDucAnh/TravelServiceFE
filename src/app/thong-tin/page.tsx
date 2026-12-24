"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  Check,
  Clock,
  FileCheck2,
  Globe2,
  Luggage,
  Plane,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import BookingDialogs from "@/components/BookingDialogs";
import { useComboCms } from "@/context/ComboCmsContext";
import { HERO_FALLBACK_PHOTO } from "@/data/asiaCombos";
import { useContent } from "@/context/ContentContext";
import { INFO_CATEGORY_META, InfoArticle, InfoCategory } from "@/types/info";

type InfoTab = "hanh-ly" | "visa" | "chinh-sach" | "cam-nang";

const TABS: { key: InfoTab; label: string; icon: typeof Luggage }[] = [
  { key: "hanh-ly", label: "Hành lý & Thủ tục bay", icon: Luggage },
  { key: "visa", label: "Visa & Nhập cảnh Châu Á", icon: Globe2 },
  { key: "chinh-sach", label: "Chính sách & Bảo hiểm", icon: ShieldCheck },
  { key: "cam-nang", label: "Cẩm nang Du lịch", icon: BookOpen },
];

const CHECKIN_TIMELINE = [
  { time: "Trước 24–48 giờ", title: "Online Check-in", desc: "Làm thủ tục trực tuyến qua website/app hãng bay để chọn ghế đẹp và nhận thẻ lên máy bay điện tử." },
  { time: "Trước 3 giờ", title: "Có mặt tại Nhà ga T2", desc: "Hoàn tất gửi hành lý tại quầy Baggage Drop, kiểm tra hộ chiếu còn hạn > 6 tháng & tờ khai nhập cảnh." },
  { time: "Trước 60–50 phút", title: "Đóng quầy làm thủ tục", desc: "Quầy quốc tế đóng đúng giờ. Vui lòng hoàn tất thủ tục xuất cảnh và soi chiếu an ninh sớm." },
  { time: "Trước 35 phút", title: "Có mặt tại cửa khởi hành", desc: "Theo dõi bảng điện tử cổng Gate (có thể thay đổi). Cửa máy bay đóng 15 phút trước giờ cất cánh." },
];

function InfoCenterContent() {
  const searchParams = useSearchParams();
  const { baggage: AIRLINE_BAGGAGE_RULES, visa: ASIA_VISA_REQUIREMENTS, policies: TRAVEL_POLICIES } = useContent();
  const { publishedInfoArticles } = useComboCms();

  const tabParam = searchParams.get("tab") as InfoTab | null;
  const [activeTab, setActiveTab] = useState<InfoTab>(
    tabParam && ["hanh-ly", "visa", "chinh-sach", "cam-nang"].includes(tabParam)
      ? tabParam
      : "hanh-ly"
  );

  // Sync tab when query param changes via Navbar mega-menu
  useEffect(() => {
    if (tabParam && ["hanh-ly", "visa", "chinh-sach", "cam-nang"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  // Tab 1: Baggage filter
  const [baggageQuery, setBaggageQuery] = useState("");
  const filteredBaggage = useMemo(() => {
    const q = baggageQuery.trim().toLowerCase();
    if (!q) return AIRLINE_BAGGAGE_RULES;
    return AIRLINE_BAGGAGE_RULES.filter(
      (b) =>
        b.airline.toLowerCase().includes(q) ||
        b.airlineCode.toLowerCase().includes(q) ||
        b.specialNotes.toLowerCase().includes(q)
    );
  }, [baggageQuery, AIRLINE_BAGGAGE_RULES]);

  // Tab 2: Visa filter
  const [visaMode, setVisaMode] = useState<"ALL" | "FREE" | "REQUIRED">("ALL");
  const filteredVisas = useMemo(() => {
    return ASIA_VISA_REQUIREMENTS.filter((v) => {
      if (visaMode === "FREE") return !v.visaRequired;
      if (visaMode === "REQUIRED") return v.visaRequired;
      return true;
    });
  }, [visaMode, ASIA_VISA_REQUIREMENTS]);

  // Tab 4: Articles filter & reader modal
  const [articleCat, setArticleCat] = useState<"" | InfoCategory>("");
  const [articleQuery, setArticleQuery] = useState("");
  const [readingArticle, setReadingArticle] = useState<InfoArticle | null>(null);

  const filteredArticles = useMemo(() => {
    return publishedInfoArticles.filter((a) => {
      if (articleCat && a.category !== articleCat) return false;
      if (articleQuery.trim()) {
        const q = articleQuery.trim().toLowerCase();
        const hay = `${a.title} ${a.excerpt} ${a.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publishedInfoArticles, articleCat, articleQuery]);

  return (
    <>
      <CustomCursor />
      <Navbar />

      <main>
        <div className="page-peach-header">
          <nav className="detail-breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: "12px" }}>
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <span className="crumb-current">Thông tin hành khách &amp; Cẩm nang</span>
          </nav>

          <h1 className="section-title">Trung Tâm Thông Tin Bay &amp; Du Lịch Châu Á</h1>
          <p className="section-sub">
            Tra cứu nhanh quy định hành lý 8 hãng bay quốc tế, thủ tục Visa &amp; nhập cảnh Châu Á, chính sách hoàn/đổi bảo hiểm và cẩm nang kinh nghiệm thực tế.
          </p>

          <div className="info-tabs-bar" role="tablist" aria-label="Danh mục thông tin">
            {TABS.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`info-tab-btn clickable${isActive ? " is-active" : ""}`}
                  onClick={() => setActiveTab(t.key)}
                >
                  <Icon size={16} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="combo-catalog-wrap">
          {/* TAB 1: HÀNH LÝ & THỦ TỤC BAY */}
          {activeTab === "hanh-ly" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
              {/* Check-in Timeline */}
              <div>
                <h2 className="section-title" style={{ fontSize: "28px" }}>
                  Mốc Thời Gian Làm Thủ Tục Bay Quốc Tế
                </h2>
                <p className="section-sub">
                  Áp dụng cho hành khách khởi hành từ Tân Sơn Nhất (SGN), Nội Bài (HAN) và Đà Nẵng (DAD).
                </p>
                <div className="process-grid-4">
                  {CHECKIN_TIMELINE.map((step) => (
                    <div key={step.time} className="process-step">
                      <span
                        style={{
                          display: "inline-block",
                          fontSize: "11.5px",
                          fontWeight: 700,
                          padding: "4px 10px",
                          borderRadius: "999px",
                          background: "var(--peach)",
                          color: "var(--ink)",
                          marginBottom: "10px",
                        }}
                      >
                        {step.time}
                      </span>
                      <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "6px" }}>
                        {step.title}
                      </h3>
                      <p style={{ fontSize: "13.5px", color: "var(--muted)", lineHeight: 1.55 }}>
                        {step.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Airline Baggage Comparison Table */}
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "14px", flexWrap: "wrap", marginBottom: "16px" }}>
                  <div>
                    <h2 className="section-title" style={{ fontSize: "28px" }}>
                      Bảng Quy Định Hành Lý Theo Hãng Bay
                    </h2>
                    <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "4px" }}>
                      So sánh tiêu chuẩn hành lý xách tay, ký gửi và giờ đóng quầy của các hãng bay Châu Á phổ biến.
                    </p>
                  </div>
                  <div style={{ position: "relative", minWidth: "250px" }}>
                    <Search
                      size={15}
                      style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--light-muted)" }}
                    />
                    <input
                      type="text"
                      className="form-input clickable"
                      style={{ paddingLeft: "36px" }}
                      placeholder="Tìm hãng bay (VN, ANA, SQ...)"
                      value={baggageQuery}
                      onChange={(e) => setBaggageQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Hãng hàng không</th>
                        <th>Xách tay</th>
                        <th>Ký gửi Phổ thông</th>
                        <th>Ký gửi Thương gia</th>
                        <th>Online Check-in &amp; Đóng quầy</th>
                        <th>Lưu ý đặc biệt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBaggage.map((rule) => (
                        <tr key={rule.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                              <span
                                className="flight-airline-code"
                                style={{ width: "32px", height: "32px", fontSize: "11.5px", background: rule.color }}
                              >
                                {rule.airlineCode}
                              </span>
                              <strong style={{ whiteSpace: "nowrap" }}>{rule.airline}</strong>
                            </div>
                          </td>
                          <td>{rule.carryOn}</td>
                          <td style={{ fontWeight: 600, color: "var(--ink)" }}>{rule.checkedEconomy}</td>
                          <td>{rule.checkedBusiness}</td>
                          <td>
                            <div>{rule.checkInOnline}</div>
                            <div style={{ fontSize: "12px", color: "#b86807", marginTop: "2px" }}>
                              {rule.counterCloseBefore}
                            </div>
                          </td>
                          <td style={{ fontSize: "12.5px", color: "var(--muted)", maxWidth: "240px" }}>
                            {rule.specialNotes}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Prohibited & Special Items Reminder */}
              <div className="admin-card" style={{ background: "linear-gradient(145deg, #fff 0%, #fff4eb 100%)", border: "1px solid rgba(243,148,25,0.25)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                  <AlertTriangle size={20} style={{ color: "var(--orange)" }} />
                  <h3 style={{ fontSize: "17px", fontWeight: 700 }}>Lưu Ý An Ninh Hành Lý Quốc Tế</h3>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "14px", fontSize: "13.5px", color: "var(--muted)", lineHeight: 1.6 }}>
                  <div>
                    <strong style={{ color: "var(--ink)" }}>• Chất lỏng &amp; Mỹ phẩm:</strong> Chai/lọ mang lên cabin không vượt quá 100ml/chai, đựng chung trong 1 túi zip trong suốt tối đa 1 lít.
                  </div>
                  <div>
                    <strong style={{ color: "var(--ink)" }}>• Pin sạc dự phòng:</strong> Bắt buộc để trong hành lý xách tay (dung lượng ≤ 100Wh / 27.000mAh), tuyệt đối không để trong vali ký gửi.
                  </div>
                  <div>
                    <strong style={{ color: "var(--ink)" }}>• Thuốc lá điện tử &amp; Thực phẩm:</strong> Thái Lan và Singapore cấm tuyệt đối thuốc lá điện tử. Nhật Bản, Hàn Quốc cấm mang thịt/chế phẩm từ thịt và trái cây tươi nhập cảnh.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VISA & NHẬP CẢNH CHÂU Á */}
          {activeTab === "visa" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                <div>
                  <h2 className="section-title" style={{ fontSize: "28px" }}>
                    Quy Định Visa &amp; Nhập Cảnh Cho Hộ Chiếu Việt Nam
                  </h2>
                  <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "4px" }}>
                    Cập nhật mới nhất cho 6 điểm đến Châu Á trọng điểm của Krung Travel.
                  </p>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {[
                    { key: "ALL" as const, label: "Tất cả (6)" },
                    { key: "FREE" as const, label: "Miễn Visa (3)" },
                    { key: "REQUIRED" as const, label: "Cần Visa / E-Visa (3)" },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      className={`filter-pill clickable${visaMode === opt.key ? " is-active" : ""}`}
                      onClick={() => setVisaMode(opt.key)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="visa-grid">
                {filteredVisas.map((v) => (
                  <article key={v.id} className="visa-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                      <div>
                        <h3 style={{ fontFamily: "var(--font-serif), serif", fontSize: "26px", fontWeight: 600 }}>
                          {v.country}
                        </h3>
                        <div style={{ fontSize: "12.5px", color: "var(--light-muted)" }}>{v.cities}</div>
                      </div>
                      <span
                        style={{
                          fontSize: "11.5px",
                          fontWeight: 700,
                          padding: "4px 11px",
                          borderRadius: "999px",
                          background: v.visaRequired ? "rgba(243,148,25,0.14)" : "rgba(35,155,102,0.14)",
                          color: v.visaRequired ? "#b86807" : "#197a4f",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {v.visaRequired ? "Cần Visa / E-Visa" : "Miễn Visa"}
                      </span>
                    </div>

                    <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--ink)" }}>
                      {v.visaSummary}
                    </div>

                    <div className="visa-meta-grid">
                      <div>
                        <span style={{ color: "var(--light-muted)" }}>Lưu trú tối đa:</span>
                        <div style={{ fontWeight: 700, marginTop: "2px" }}>{v.maxStay}</div>
                      </div>
                      <div>
                        <span style={{ color: "var(--light-muted)" }}>Thời gian duyệt:</span>
                        <div style={{ fontWeight: 700, marginTop: "2px" }}>{v.processingTime}</div>
                      </div>
                      <div>
                        <span style={{ color: "var(--light-muted)" }}>Hạn hộ chiếu:</span>
                        <div style={{ fontWeight: 700, marginTop: "2px" }}>{v.passportValidity}</div>
                      </div>
                      <div>
                        <span style={{ color: "var(--light-muted)" }}>Chi phí tham khảo:</span>
                        <div style={{ fontWeight: 700, marginTop: "2px" }}>{v.feeEstimate}</div>
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)", marginBottom: "8px" }}>
                        Giấy tờ cần chuẩn bị
                      </div>
                      <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "6px", fontSize: "13px", color: "var(--muted)", lineHeight: 1.55 }}>
                        {v.documents.map((doc) => (
                          <li key={doc} style={{ display: "flex", gap: "7px", alignItems: "flex-start" }}>
                            <Check size={14} style={{ color: "#197a4f", flexShrink: 0, marginTop: "3px" }} />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      style={{
                        marginTop: "auto",
                        padding: "11px 14px",
                        borderRadius: "12px",
                        background: "#fdf4ed",
                        fontSize: "12.5px",
                        color: "var(--muted)",
                        lineHeight: 1.55,
                      }}
                    >
                      <strong style={{ color: "var(--ink)" }}>Mẹo từ Krung Travel:</strong> {v.entryNotes}
                    </div>
                  </article>
                ))}
              </div>

              <div className="admin-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ fontSize: "18px", fontWeight: 700 }}>Cần kiểm tra hồ sơ Visa hoặc xuất booking giữ chỗ nộp Lãnh sự?</h3>
                  <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "4px" }}>
                    Bộ phận thị thực Krung Travel hỗ trợ thẩm định hồ sơ Nhật Bản, Hàn Quốc, Đài Loan miễn phí.
                  </p>
                </div>
                <Link href="/lien-he" className="btn-primary clickable" style={{ width: "auto", padding: "0 24px", display: "inline-flex", alignItems: "center" }}>
                  Gửi câu hỏi Visa ngay
                </Link>
              </div>
            </div>
          )}

          {/* TAB 3: CHÍNH SÁCH & BẢO HIỂM */}
          {activeTab === "chinh-sach" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div>
                <h2 className="section-title" style={{ fontSize: "28px" }}>
                  Chính Sách Giữ Chỗ, Đổi/Hoàn &amp; Bảo Hiểm Du Lịch
                </h2>
                <p className="section-sub">
                  Minh bạch toàn bộ quyền lợi hành khách khi đặt Chuyến bay và Combo Trọn gói tại Krung Travel.
                </p>
              </div>

              <div className="visa-grid">
                {TRAVEL_POLICIES.map((pol) => (
                  <article key={pol.id} className="visa-card">
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span
                        style={{
                          fontSize: "11.5px",
                          fontWeight: 700,
                          padding: "4px 10px",
                          borderRadius: "999px",
                          background: "var(--peach)",
                          color: "var(--ink)",
                        }}
                      >
                        {pol.code}
                      </span>
                      <FileCheck2 size={17} style={{ color: "var(--orange)" }} />
                    </div>

                    <h3 style={{ fontFamily: "var(--font-serif), serif", fontSize: "24px", fontWeight: 600 }}>
                      {pol.title}
                    </h3>
                    <p style={{ fontSize: "13.5px", color: "var(--muted)", lineHeight: 1.6 }}>
                      {pol.summary}
                    </p>

                    <div style={{ padding: "12px 14px", borderRadius: "14px", background: "#fdf8f4", display: "flex", flexDirection: "column", gap: "6px" }}>
                      {pol.highlights.map((h) => (
                        <div key={h} style={{ display: "flex", gap: "8px", fontSize: "13px", fontWeight: 600, color: "var(--ink)" }}>
                          <Check size={15} style={{ color: "#197a4f", flexShrink: 0, marginTop: "2px" }} />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>

                    <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px", color: "var(--muted)", lineHeight: 1.6 }}>
                      {pol.details.map((d) => (
                        <li key={d}>• {d}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: CẨM NANG DU LỊCH & HÀNG KHÔNG */}
          {activeTab === "cam-nang" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "14px", flexWrap: "wrap" }}>
                <div>
                  <h2 className="section-title" style={{ fontSize: "28px" }}>
                    Cẩm Nang Bay &amp; Kinh Nghiệm Châu Á ({filteredArticles.length})
                  </h2>
                  <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "4px" }}>
                    Kiến thức thực tế được biên soạn bởi đội ngũ chuyên viên hàng không và điều hành tour Krung Travel.
                  </p>
                </div>

                <div style={{ position: "relative", minWidth: "260px" }}>
                  <Search
                    size={15}
                    style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--light-muted)" }}
                  />
                  <input
                    type="text"
                    className="form-input clickable"
                    style={{ paddingLeft: "36px" }}
                    placeholder="Tìm bài viết, từ khóa..."
                    value={articleQuery}
                    onChange={(e) => setArticleQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Category Filter Pills */}
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`filter-pill clickable${articleCat === "" ? " is-active" : ""}`}
                  onClick={() => setArticleCat("")}
                >
                  Tất cả bài viết
                </button>
                {(Object.keys(INFO_CATEGORY_META) as InfoCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-pill clickable${articleCat === cat ? " is-active" : ""}`}
                    onClick={() => setArticleCat(cat)}
                  >
                    {INFO_CATEGORY_META[cat].label}
                  </button>
                ))}
              </div>

              {filteredArticles.length === 0 ? (
                <div className="admin-card" style={{ textAlign: "center", padding: "40px 20px" }}>
                  <p style={{ fontSize: "14.5px", color: "var(--muted)" }}>
                    Không tìm thấy bài viết nào phù hợp với từ khóa của bạn.
                  </p>
                </div>
              ) : (
                <div className="articles-grid">
                  {filteredArticles.map((art) => {
                    const catMeta = INFO_CATEGORY_META[art.category];
                    return (
                      <article key={art.id} className="article-card">
                        <div className="article-card-thumb">
                          <TravelPhoto sizes="(max-width: 640px) 100vw, 420px"
                            src={art.coverImage || HERO_FALLBACK_PHOTO}
                            alt={art.title}
                            loading="lazy"
                          />
                        </div>
                        <div className="article-card-body">
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                            <span
                              style={{
                                fontSize: "11px",
                                fontWeight: 700,
                                padding: "3px 9px",
                                borderRadius: "999px",
                                background: catMeta.bg,
                                color: catMeta.color,
                              }}
                            >
                              {catMeta.shortLabel}
                            </span>
                            <span style={{ fontSize: "12px", color: "var(--light-muted)", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                              <Clock size={12} /> {art.readMinutes} phút đọc
                            </span>
                          </div>

                          <h3 style={{ fontSize: "16.5px", fontWeight: 700, lineHeight: 1.4, color: "var(--ink)" }}>
                            {art.title}
                          </h3>
                          <p style={{ fontSize: "13px", color: "var(--muted)", lineHeight: 1.55, flex: 1 }}>
                            {art.excerpt}
                          </p>

                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "10px", borderTop: "1px solid rgba(29,26,28,0.06)", marginTop: "6px" }}>
                            <span style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                              Cập nhật {art.updatedAt}
                            </span>
                            <button
                              type="button"
                              className="clickable"
                              style={{ fontSize: "13px", fontWeight: 700, color: "var(--orange)" }}
                              onClick={() => setReadingArticle(art)}
                            >
                              Đọc chi tiết →
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Article Reader Centered Modal */}
      {readingArticle && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={readingArticle.title}
          onClick={() => setReadingArticle(null)}
        >
          <div
            className="modal-card"
            style={{ width: "min(760px, 100%)", padding: "0", overflow: "hidden" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close clickable"
              aria-label="Đóng bài viết"
              onClick={() => setReadingArticle(null)}
            >
              <X size={17} />
            </button>

            <div style={{ maxHeight: "88vh", overflowY: "auto" }}>
              <div style={{ height: "240px", overflow: "hidden", background: "#ecd0be" }}>
                <TravelPhoto sizes="(max-width: 768px) 100vw, 768px" fetchPriority="high"
                  src={readingArticle.coverImage || HERO_FALLBACK_PHOTO}
                  alt={readingArticle.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <div style={{ padding: "26px 28px 30px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
                  <span
                    style={{
                      fontSize: "11.5px",
                      fontWeight: 700,
                      padding: "4px 10px",
                      borderRadius: "999px",
                      background: INFO_CATEGORY_META[readingArticle.category].bg,
                      color: INFO_CATEGORY_META[readingArticle.category].color,
                    }}
                  >
                    {INFO_CATEGORY_META[readingArticle.category].label}
                  </span>
                  <span style={{ fontSize: "12.5px", color: "var(--light-muted)" }}>
                    {readingArticle.author} · {readingArticle.readMinutes} phút đọc · Cập nhật {readingArticle.updatedAt}
                  </span>
                </div>

                <h2 className="section-title" style={{ fontSize: "30px", lineHeight: 1.25 }}>
                  {readingArticle.title}
                </h2>

                <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "18px", fontSize: "15px", lineHeight: 1.75, color: "var(--muted)" }}>
                  {readingArticle.content.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "20px" }}>
                  {readingArticle.tags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        fontSize: "12px",
                        padding: "4px 10px",
                        borderRadius: "999px",
                        background: "#fdf4ed",
                        color: "var(--muted)",
                        fontWeight: 600,
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "24px", paddingTop: "18px", borderTop: "1px solid rgba(29,26,28,0.08)" }}>
                  <Link
                    href="/combo"
                    className="btn-primary clickable"
                    style={{ width: "auto", padding: "0 22px", display: "inline-flex", alignItems: "center", gap: "7px" }}
                    onClick={() => setReadingArticle(null)}
                  >
                    <Plane size={15} /> Xem Combo Trọn Gói
                  </Link>
                  <Link
                    href="/doan"
                    className="see-all-btn see-all-btn--white clickable"
                    onClick={() => setReadingArticle(null)}
                  >
                    Combo Theo Đoàn &amp; MICE
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
      <BookingDialogs />
    </>
  );
}

export default function InfoCenterPage() {
  return (
    <Suspense fallback={<div style={{ padding: "120px 24px", textAlign: "center" }}>Đang tải trung tâm thông tin...</div>}>
      <InfoCenterContent />
    </Suspense>
  );
}
