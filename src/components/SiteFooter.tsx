"use client";

import React from "react";
import Link from "next/link";
import { useComboCms } from "@/context/ComboCmsContext";

export default function SiteFooter() {
  const { currency, toggleCurrency, currentUser } = useComboCms();

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <div className="footer-brand">Krung Travel</div>
          <p className="footer-tagline">
            Nền tảng combo du lịch Châu Á trọn gói và đặt giữ chỗ chuyến bay quốc tế — đồng bộ vé máy bay, khách sạn 4–5★, xe đưa đón và cẩm nang hành khách tận tâm.
          </p>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "18px" }}>
            <Link
              href="/combo"
              className="see-all-btn clickable"
              style={{
                display: "inline-block",
                background: "var(--ink)",
                color: "#fff",
              }}
            >
              Khám Phá Combo
            </Link>
            <Link
              href="/chuyen-bay"
              className="see-all-btn clickable"
              style={{
                display: "inline-block",
                background: "#fff",
              }}
            >
              Tìm Chuyến Bay
            </Link>
          </div>
        </div>

        <div>
          <h4 className="footer-col-title">Combo &amp; Chuyến Bay</h4>
          <div className="footer-links">
            <Link href="/chuyen-bay" className="clickable">Tra cứu Chuyến bay Châu Á</Link>
            <Link href="/combo?type=CA_NHAN" className="clickable">Combo Cá nhân &amp; Cặp đôi</Link>
            <Link href="/combo?type=GIA_DINH" className="clickable">Combo Gia đình</Link>
            <Link href="/doan" className="clickable">Combo Theo đoàn (MICE)</Link>
            <Link href="/combo?type=HONEYMOON" className="clickable">Combo Trăng mật &amp; Cao cấp</Link>
          </div>
        </div>

        <div>
          <h4 className="footer-col-title">Thông Tin &amp; Tài Khoản</h4>
          <div className="footer-links">
            <Link href="/thong-tin?tab=hanh-ly" className="clickable">Hành lý &amp; Thủ tục bay</Link>
            <Link href="/thong-tin?tab=visa" className="clickable">Visa &amp; Nhập cảnh Châu Á</Link>
            <Link href="/thong-tin?tab=chinh-sach" className="clickable">Chính sách Đổi/Hoàn &amp; Bảo hiểm</Link>
            <Link href="/hoi-dap" className="clickable">Câu hỏi thường gặp (FAQ)</Link>
            <Link href="/ve-chung-toi" className="clickable">Về Krung Travel</Link>
            <Link href={currentUser ? "/tai-khoan" : "/dang-nhap"} className="clickable">
              {currentUser ? `Tài khoản: ${currentUser.name}` : "Đăng nhập / Đăng ký"}
            </Link>
            <Link href="/admin" className="clickable">Quản trị CMS (Admin)</Link>
          </div>
        </div>

        <div>
          <h4 className="footer-col-title">Liên Hệ Tư Vấn</h4>
          <div className="footer-links">
            <span>Khlong San, Bangkok · Quận 1, TP.HCM</span>
            <Link href="/lien-he" className="clickable" style={{ color: "var(--orange)", fontWeight: 600 }}>Gửi yêu cầu tư vấn trực tuyến →</Link>
            <a href="mailto:hello@krungtravel.vn" className="clickable">hello@krungtravel.vn</a>
            <a href="tel:19006888" className="clickable">Hotline: 1900 6888 (8:00 – 22:00)</a>
            <button type="button" className="clickable" onClick={toggleCurrency}>
              Đơn vị hiển thị: {currency}
            </button>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Krung Travel. Nền tảng Combo &amp; Chuyến Bay Châu Á Trọn Gói.</span>
        <span>Giữ chỗ Combo &amp; PNR Chuyến bay — tư vấn xác nhận tận tâm</span>
      </div>
    </footer>
  );
}
