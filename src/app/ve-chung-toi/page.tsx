"use client";

import React from "react";
import Link from "next/link";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import RegistrationModal from "@/components/RegistrationModal";

export default function AboutPage() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <div className="page-peach-header">
          <div className="detail-breadcrumb" style={{ marginBottom: "12px" }}>
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <span className="crumb-current">Về Krung Travel</span>
          </div>
          <h1 className="section-title">Về Krung Travel</h1>
          <p className="section-sub">
            Chuyên gia thiết kế Combo Du Lịch Châu Á Trọn Gói Tận Nơi — từ cá nhân, cặp đôi, gia đình đa thế hệ đến đoàn doanh nghiệp MICE.
          </p>
        </div>

        <div className="combo-catalog-wrap" style={{ maxWidth: "960px" }}>
          <div className="admin-card" style={{ padding: "32px", lineHeight: 1.75, fontSize: "15px", color: "var(--muted)" }}>
            <h2 className="detail-subhead" style={{ marginTop: 0 }}>Triết Lý Combo Trọn Gói Tận Nơi</h2>
            <p>
              Krung Travel ra đời với mong muốn xóa bỏ sự mệt mỏi khi tự ghép nối vé máy bay, tìm khách sạn và lo xe cộ tại nước ngoài. Chúng tôi trực tiếp khảo sát từng khách sạn đối tác tại Bangkok, Phuket, Tokyo, Kyoto, Seoul, Singapore, Đài Bắc và Bali để đóng gói thành các Combo trọn gói đồng bộ nhất.
            </p>
            <p style={{ marginTop: "14px" }}>
              Khách hàng có thể tự do lưu các combo yêu thích vào tài khoản cá nhân để bàn bạc cùng gia đình hoặc đồng nghiệp, sau đó gửi form đăng ký giữ chỗ trực tiếp mà chưa cần thanh toán trước.
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
      <RegistrationModal />
    </>
  );
}
