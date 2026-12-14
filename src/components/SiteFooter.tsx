"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useKrung } from "@/context/KrungContext";

export default function SiteFooter() {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, openConsultModal } = useKrung();

  const scrollToSection = (id: string) => {
    if (pathname !== "/") {
      router.push(id === "hero" ? "/" : `/#${id}`);
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    } else if (id === "hero") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        {/* Column 1: Brand & Editorial CTA */}
        <div>
          <div className="footer-brand">{settings.brandName}</div>
          <p className="footer-tagline">{settings.brandTagline}</p>
          <button
            type="button"
            className="see-all-btn clickable"
            style={{ marginTop: "18px", background: "var(--ink)", color: "#fff" }}
            onClick={() => openConsultModal("Tư vấn & gợi ý hành trình Bangkok")}
          >
            Nhận Gợi Ý Lịch Trình
          </button>
        </div>

        {/* Column 2: Explore */}
        <div>
          <h4 className="footer-col-title">Khám Phá</h4>
          <div className="footer-links">
            <button
              type="button"
              className="clickable"
              onClick={() => scrollToSection("hero")}
            >
              Trang chủ Bangkok
            </button>
            <Link href="/ban-do">Bản đồ Bangkok</Link>
            <button
              type="button"
              className="clickable"
              onClick={() => scrollToSection("destinations")}
            >
              Điểm đến nổi bật
            </button>
            <button
              type="button"
              className="clickable"
              onClick={() => scrollToSection("journal")}
            >
              Cẩm nang &amp; Bài viết
            </button>
            <button
              type="button"
              className="clickable"
              onClick={() => scrollToSection("experiences")}
            >
              Trải nghiệm bản địa
            </button>
          </div>
        </div>

        {/* Column 3: Itinerary & Cooperation */}
        <div>
          <h4 className="footer-col-title">Hành Trình &amp; Hợp Tác</h4>
          <div className="footer-links">
            <Link href="/hanh-trinh" className="clickable">
              Lập lịch trình
            </Link>
            <button
              type="button"
              className="clickable"
              onClick={() => openConsultModal("Tư vấn & gợi ý hành trình Bangkok")}
            >
              Tư vấn lịch trình
            </button>
            <button
              type="button"
              className="clickable"
              onClick={() => openConsultModal("Liên hệ hợp tác quảng bá điểm đến")}
            >
              Hợp tác quảng bá
            </button>
          </div>
        </div>

        {/* Column 4: Contact */}
        <div>
          <h4 className="footer-col-title">Liên Hệ</h4>
          <div className="footer-links">
            <span>{settings.officeAddress}</span>
            <a href={"mailto:"+settings.contactEmail}>{settings.contactEmail}</a>
            <a href={"tel:"+settings.contactPhone.replace(/\s/g,"")}>{settings.contactPhone}</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 {settings.brandName}. Cẩm nang &amp; quảng bá du lịch Bangkok.</span>
        <span>Khám phá Bangkok theo cách của riêng bạn</span>
      </div>
    </footer>
  );
}
