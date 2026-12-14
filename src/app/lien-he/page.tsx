"use client";

import React, { useState } from "react";
import Link from "next/link";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import RegistrationModal from "@/components/RegistrationModal";
import { useComboCms } from "@/context/ComboCmsContext";

export default function ContactPage() {
  const { publishedCombos, openRegModal } = useComboCms();
  const [sent, setSent] = useState(false);

  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <div className="page-peach-header">
          <div className="detail-breadcrumb" style={{ marginBottom: "12px" }}>
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <span className="crumb-current">Liên hệ</span>
          </div>
          <h1 className="section-title">Liên Hệ Tư Vấn Combo Châu Á</h1>
          <p className="section-sub">
            Đội ngũ tư vấn viên Krung Travel làm việc từ 8:00 – 22:00 mỗi ngày để hỗ trợ khách cá nhân, gia đình và đoàn doanh nghiệp.
          </p>
        </div>

        <div className="combo-catalog-wrap" style={{ maxWidth: "960px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }} className="detail-layout">
            <div className="admin-card">
              <h2 className="detail-subhead" style={{ marginTop: 0 }}>Thông Tin Văn Phòng</h2>
              <p style={{ fontSize: "14px", color: "var(--muted)", lineHeight: 1.7 }}>
                <strong>TP. Hồ Chí Minh:</strong> Tầng 8, Tòa nhà Saigon Centre, Quận 1<br />
                <strong>Bangkok:</strong> 128 Charoen Krung Rd, Khlong San<br />
                <strong>Hotline:</strong> 1900 6888<br />
                <strong>Email:</strong> hello@krungtravel.vn
              </p>
              {publishedCombos[0] && (
                <button
                  type="button"
                  className="btn-primary clickable"
                  style={{ marginTop: "20px" }}
                  onClick={() => openRegModal(publishedCombos[0])}
                >
                  Mở Form Đăng Ký Combo Nhanh
                </button>
              )}
            </div>

            <div className="admin-card">
              <h2 className="detail-subhead" style={{ marginTop: 0 }}>Gửi Tin Nhắn Nhanh</h2>
              {sent ? (
                <div style={{ padding: "16px", borderRadius: "12px", background: "rgba(35,155,102,0.12)", color: "#197a4f", fontWeight: 600 }}>
                  Đã tiếp nhận lời nhắn của bạn! Chúng tôi sẽ phản hồi sớm nhất.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                >
                  <div className="form-group">
                    <label className="form-label" htmlFor="c-name">Họ tên</label>
                    <input id="c-name" required className="form-input clickable" placeholder="Nguyễn Minh Anh" />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="c-phone">Số điện thoại / Email</label>
                    <input id="c-phone" required className="form-input clickable" placeholder="0908 886 246" />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="c-msg">Nội dung cần tư vấn</label>
                    <textarea id="c-msg" rows={3} className="form-input clickable" placeholder="Tôi muốn tư vấn combo gia đình hoặc đoàn..." />
                  </div>
                  <button type="submit" className="btn-dark clickable">Gửi Tin Nhắn</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
      <RegistrationModal />
    </>
  );
}
