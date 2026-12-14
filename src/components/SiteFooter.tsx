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
            Nền tảng combo du lịch Châu Á trọn gói tận nơi — đồng bộ vé máy bay, khách sạn 4–5★, xe đưa đón và HDV tiếng Việt. Không bán lẻ vé hay phòng rời.
          </p>
          <Link
            href="/combo"
            className="see-all-btn clickable"
            style={{
              marginTop: "18px",
              display: "inline-block",
              background: "var(--ink)",
              color: "#fff",
            }}
          >
            Khám Phá Tất Cả Combo
          </Link>
        </div>

        <div>
          <h4 className="footer-col-title">Combo &amp; Điểm Đến</h4>
          <div className="footer-links">
            <Link href="/combo?type=CA_NHAN" className="clickable">Combo Cá nhân &amp; Cặp đôi</Link>
            <Link href="/combo?type=GIA_DINH" className="clickable">Combo Gia đình</Link>
            <Link href="/doan" className="clickable">Combo Theo đoàn (MICE)</Link>
            <Link href="/combo?type=HONEYMOON" className="clickable">Combo Trăng mật</Link>
            <Link href="/combo?type=CAO_CAP" className="clickable">Combo Nghỉ dưỡng Cao cấp</Link>
          </div>
        </div>

        <div>
          <h4 className="footer-col-title">Tài Khoản &amp; Hỗ Trợ</h4>
          <div className="footer-links">
            <Link href={currentUser ? "/tai-khoan" : "/dang-nhap"} className="clickable">
              {currentUser ? `Tài khoản: ${currentUser.name}` : "Đăng nhập / Đăng nhập Google"}
            </Link>
            <Link href="/tai-khoan/da-luu" className="clickable">Combo đã lưu</Link>
            <Link href="/tai-khoan/dang-ky" className="clickable">Đơn đăng ký của tôi</Link>
            <Link href="/hoi-dap" className="clickable">Câu hỏi thường gặp</Link>
            <Link href="/ve-chung-toi" className="clickable">Về Krung Travel</Link>
            <Link href="/admin" className="clickable">Quản trị CMS (Admin)</Link>
          </div>
        </div>

        <div>
          <h4 className="footer-col-title">Liên Hệ Tư Vấn</h4>
          <div className="footer-links">
            <span>Khlong San, Bangkok · Quận 1, TP.HCM</span>
            <a href="mailto:hello@krungtravel.vn" className="clickable">hello@krungtravel.vn</a>
            <a href="tel:19006888" className="clickable">Hotline: 1900 6888 (8:00 – 22:00)</a>
            <button type="button" className="clickable" onClick={toggleCurrency}>
              Đơn vị hiển thị: {currency}
            </button>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Krung Travel. Nền tảng Combo Du Lịch Châu Á Trọn Gói.</span>
        <span>Chỉ lưu &amp; gửi form đăng ký — tư vấn xác nhận tận tâm</span>
      </div>
    </footer>
  );
}
