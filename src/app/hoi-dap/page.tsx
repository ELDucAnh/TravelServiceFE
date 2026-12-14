"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import RegistrationModal from "@/components/RegistrationModal";

const FAQS = [
  {
    q: "1. Combo trọn gói của Krung Travel bao gồm những dịch vụ nào?",
    a: "Mỗi combo đều bao gồm vé máy bay khứ hồi (kèm hành lý ký gửi), khách sạn 4–5★, xe riêng đưa đón sân bay, bảo hiểm du lịch và hướng dẫn viên tiếng Việt. Các combo đoàn công ty có thêm phòng họp hội nghị và Gala Dinner.",
  },
  {
    q: "2. Tôi có thể đặt vé máy bay lẻ hoặc khách sạn lẻ trên Krung Travel không?",
    a: "Không. Chúng tôi chuyên cung cấp 100% Combo trọn gói tận nơi để đảm bảo giờ bay, giờ nhận phòng và xe đưa đón luôn khớp nhau, với mức giá trọn gói tiết kiệm hơn đặt rời.",
  },
  {
    q: "3. Quy trình lưu combo và đăng ký giữ chỗ hoạt động ra sao?",
    a: "Bạn có thể nhấn biểu tượng trái tim để lưu nhiều combo vào tài khoản (hoặc trình duyệt) để xem lại và so sánh. Khi ưng ý, bạn điền thông tin vào form 2 bước và nhấn Gửi — không cần thanh toán trực tuyến.",
  },
  {
    q: "4. Sau khi gửi form đăng ký, tôi theo dõi tình trạng xử lý ở đâu?",
    a: "Tất cả đơn bạn đã gửi sẽ hiển thị trong mục Tài khoản → Đơn đăng ký của tôi. Khi admin cập nhật trạng thái (Mới tiếp nhận → Đã liên hệ → Đã xác nhận giữ chỗ) và để lại phản hồi, chuông Thông báo sẽ báo ngay cho bạn.",
  },
  {
    q: "5. Krung Travel có hỗ trợ đăng nhập bằng Google không?",
    a: "Có. Ở trang Đăng nhập / Đăng ký, bạn có thể đăng nhập bằng Email + mật khẩu hoặc bấm 'Đăng nhập với Google' để truy cập ngay lập tức.",
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <div className="page-peach-header">
          <div className="detail-breadcrumb" style={{ marginBottom: "12px" }}>
            <Link href="/" className="crumb-link clickable">Trang chủ</Link>
            <span className="crumb-sep">›</span>
            <span className="crumb-current">Hỏi đáp</span>
          </div>
          <h1 className="section-title">Câu Hỏi Thường Gặp (FAQ)</h1>
          <p className="section-sub">
            Giải đáp mọi thắc mắc về combo trọn gói Châu Á, hình thức lưu &amp; gửi đơn đăng ký và chính sách hỗ trợ đoàn.
          </p>
        </div>

        <div className="combo-catalog-wrap" style={{ maxWidth: "900px" }}>
          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger clickable"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .25s ease", flexShrink: 0 }}
                    />
                  </button>
                  {isOpen && <div className="faq-body">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </main>
      <SiteFooter />
      <RegistrationModal />
    </>
  );
}
