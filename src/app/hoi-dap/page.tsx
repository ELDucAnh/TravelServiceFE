"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import RegistrationModal from "@/components/RegistrationModal";
import FlightBookingModal from "@/components/FlightBookingModal";
import { SEED_FAQS } from "@/data/infoData";
import { FAQ_CATEGORY_META, FaqCategory } from "@/types/info";

const CATEGORIES: ("" | FaqCategory)[] = [
  "",
  "CHUYEN_BAY",
  "HANH_LY",
  "VISA",
  "COMBO",
  "CHINH_SACH",
  "CHUNG",
];

export default function FaqPage() {
  const [selectedCat, setSelectedCat] = useState<"" | FaqCategory>("");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(SEED_FAQS[0]?.id || null);

  const filtered = useMemo(() => {
    return SEED_FAQS.filter((item) => {
      if (selectedCat && item.category !== selectedCat) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (
          !item.question.toLowerCase().includes(q) &&
          !item.answer.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [selectedCat, query]);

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
            <span className="crumb-current">Hỏi đáp</span>
          </div>
          <h1 className="section-title">Câu Hỏi Thường Gặp (FAQ)</h1>
          <p className="section-sub">
            Giải đáp nhanh mọi thắc mắc về đặt giữ chỗ chuyến bay Châu Á, hành lý, Visa nhập cảnh, Combo trọn gói và chính sách hoàn/đổi.
          </p>

          <div style={{ maxWidth: "560px", marginTop: "20px", position: "relative" }}>
            <Search
              size={16}
              style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--light-muted)" }}
            />
            <input
              type="text"
              className="form-input clickable"
              style={{ paddingLeft: "40px", background: "#fff", height: "46px" }}
              placeholder="Tìm câu hỏi về PNR, hành lý, visa Nhật/Hàn, hoàn vé..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="combo-catalog-wrap" style={{ maxWidth: "960px" }}>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "18px" }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat || "all"}
                type="button"
                className={`filter-pill clickable${selectedCat === cat ? " is-active" : ""}`}
                onClick={() => setSelectedCat(cat)}
              >
                {cat === "" ? `Tất cả (${SEED_FAQS.length})` : FAQ_CATEGORY_META[cat].label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="admin-card" style={{ textAlign: "center", padding: "36px 20px" }}>
              <p style={{ fontSize: "14.5px", color: "var(--muted)" }}>
                Không tìm thấy câu hỏi phù hợp. Hãy gửi câu hỏi trực tiếp cho tư vấn viên của chúng tôi!
              </p>
              <Link
                href="/lien-he"
                className="btn-primary clickable"
                style={{ display: "inline-flex", alignItems: "center", width: "auto", padding: "0 22px", marginTop: "14px" }}
              >
                Liên hệ tư vấn viên
              </Link>
            </div>
          ) : (
            <div className="faq-list" style={{ marginTop: 0 }}>
              {filtered.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id} className="faq-item">
                    <button
                      type="button"
                      className="faq-trigger clickable"
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: 700,
                            padding: "2px 8px",
                            borderRadius: "999px",
                            background: "#fdf2ea",
                            color: "var(--orange)",
                          }}
                        >
                          {FAQ_CATEGORY_META[item.category].label}
                        </span>
                        <span>{item.question}</span>
                      </span>
                      <ChevronDown
                        size={18}
                        style={{
                          transform: isOpen ? "rotate(180deg)" : "none",
                          transition: "transform .25s ease",
                          flexShrink: 0,
                        }}
                      />
                    </button>
                    {isOpen && <div className="faq-body">{item.answer}</div>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Support CTA */}
          <div className="admin-card" style={{ marginTop: "28px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap", background: "linear-gradient(145deg, #fff 0%, #fdf2ea 100%)" }}>
            <div>
              <h2 style={{ fontSize: "19px", fontWeight: 700 }}>Chưa tìm thấy câu trả lời bạn cần?</h2>
              <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "4px" }}>
                Xem thêm bảng quy định hành lý, Visa chi tiết hoặc gửi tin nhắn trực tiếp cho Krung Travel.
              </p>
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <Link href="/thong-tin" className="see-all-btn clickable" style={{ background: "#fff" }}>
                Trung tâm Thông tin
              </Link>
              <Link href="/lien-he" className="btn-primary clickable" style={{ width: "auto", padding: "0 22px", display: "inline-flex", alignItems: "center" }}>
                Liên hệ ngay
              </Link>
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
