"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useKrung } from "@/context/KrungContext";

export default function SiteFooter() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currency,
    toggleCurrency,
    requestSlide,
    openAuthModal,
    openConsultModal,
    setPlannerOpen,
    user,
  } = useKrung();

  const scrollToSection = (id: string, slideIndex?: number) => {
    if (pathname !== "/") {
      router.push(id === "hero" ? "/" : `/#${id}`);
      return;
    }
    if (typeof slideIndex === "number") {
      requestSlide(slideIndex, true);
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (id === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        {/* Column 1: Brand & Concierge CTA */}
        <div>
          <div className="footer-brand">Krung Travel</div>
          <p className="footer-tagline">
            Nền tảng đặt vé máy bay, khách sạn Bangkok và Combo Tiết Kiệm đồng bộ chỉ trong một giao dịch — minh bạch giá và hỗ trợ 24/7.
          </p>
          <button
            type="button"
            className="see-all-btn clickable"
            style={{ marginTop: "18px", background: "var(--ink)", color: "#fff" }}
            onClick={() => openConsultModal("Nhận báo giá Vé máy bay & Combo Bangkok")}
          >
            Nhận Báo Giá Combo
          </button>
        </div>

        {/* Column 2: Explore */}
        <div>
          <h4 className="footer-col-title">Sản Phẩm</h4>
          <div className="footer-links">
            <button
              type="button"
              className="clickable"
              onClick={() => scrollToSection("hero", 0)}
            >
              Đặt vé &amp; phòng Bangkok
            </button>
            <button
              type="button"
              className="clickable"
              onClick={() => scrollToSection("stays")}
            >
              Khách sạn Bangkok
            </button>
            <button
              type="button"
              className="clickable"
              onClick={() => scrollToSection("journal")}
            >
              Combo Bay + Khách sạn
            </button>
            <button
              type="button"
              className="clickable"
              onClick={() => scrollToSection("experiences")}
            >
              Vé máy bay giá tốt
            </button>
          </div>
        </div>

        {/* Column 3: Account & Services */}
        <div>
          <h4 className="footer-col-title">Tài Khoản &amp; Dịch Vụ</h4>
          <div className="footer-links">
            <button
              type="button"
              className="clickable"
              onClick={() => openAuthModal("login")}
            >
              {user ? `Tài khoản: ${user.name}` : "Đăng nhập / Đăng ký"}
            </button>
            <button
              type="button"
              className="clickable"
              onClick={() => setPlannerOpen(true)}
            >
              Đặt chỗ &amp; Vé của tôi
            </button>
            <button
              type="button"
              className="clickable"
              onClick={() => openConsultModal("Đăng ký Đối tác Khách sạn Krung Travel")}
            >
              Hợp tác Khách sạn
            </button>
            <button
              type="button"
              className="clickable"
              onClick={toggleCurrency}
            >
              Tiền tệ hiển thị: {currency === "USD" ? "USD ($)" : "VNĐ (₫)"}
            </button>
          </div>
        </div>

        {/* Column 4: Offices & Concierge Details */}
        <div>
          <h4 className="footer-col-title">Văn Phòng Bangkok &amp; TP.HCM</h4>
          <div className="footer-links">
            <span>Charoen Krung Rd, Bang Rak, Bangkok</span>
            <span>Quận 1, TP. Hồ Chí Minh</span>
            <a href="mailto:hello@krungtravel.vn" className="clickable">
              Email: hello@krungtravel.vn
            </a>
            <a href="tel:+842838226888" className="clickable">
              Hotline 24/7: +84 28 3822 6888
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Krung Travel. Bảo lưu mọi quyền.</span>
        <span>Hỗ trợ Concierge tiếng Việt 24/7 · Bangkok, Thailand</span>
      </div>
    </footer>
  );
}
