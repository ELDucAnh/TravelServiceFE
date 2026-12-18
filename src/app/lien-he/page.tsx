"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Plane } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import RegistrationModal from "@/components/RegistrationModal";
import FlightBookingModal from "@/components/FlightBookingModal";
import { useComboCms } from "@/context/ComboCmsContext";
import { ContactInquiry } from "@/types/info";

const CONTACT_TOPICS = [
  "Tư vấn đặt vé / giữ chỗ Chuyến bay Châu Á",
  "Đặt vé máy bay đoàn / Doanh nghiệp (MICE)",
  "Hỗ trợ Visa & Nhập cảnh (Nhật, Hàn, Đài Loan...)",
  "Hỏi về Hành lý, Đổi ngày bay, Hoàn vé",
  "Tư vấn Combo du lịch trọn gói",
  "Góp ý & Hỗ trợ đơn đã đặt",
];

export default function ContactPage() {
  const { currentUser, publishedCombos, openRegModal, submitContactInquiry } = useComboCms();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(CONTACT_TOPICS[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<ContactInquiry | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setFullName((prev) => prev || currentUser.name);
    setPhone((prev) => prev || currentUser.phone);
    setEmail((prev) => prev || currentUser.email);
  }, [currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim() || !message.trim()) {
      setError("Vui lòng điền đầy đủ họ tên, số điện thoại, email và nội dung cần tư vấn.");
      return;
    }
    setError(null);
    const created = submitContactInquiry({
      fullName,
      phone,
      email,
      topic,
      message,
    });
    setSubmitted(created);
    setMessage("");
  };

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
            <span className="crumb-current">Liên hệ</span>
          </div>
          <h1 className="section-title">Liên Hệ Tư Vấn Chuyến Bay &amp; Combo</h1>
          <p className="section-sub">
            Đội ngũ chuyên viên Krung Travel làm việc từ 8:00 – 22:00 mỗi ngày. Mọi tin nhắn gửi tại đây được chuyển thẳng tới bộ phận điều hành &amp; quản trị CMS.
          </p>
        </div>

        <div className="combo-catalog-wrap" style={{ maxWidth: "1040px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.15fr", gap: "26px" }} className="detail-layout">
            {/* Left Info Column */}
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div className="admin-card">
                <h2 className="detail-subhead" style={{ marginTop: 0 }}>Thông Tin Văn Phòng &amp; Hotline</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "14px", fontSize: "14px", color: "var(--muted)", lineHeight: 1.65 }}>
                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <div className="included-icon"><MapPin size={18} /></div>
                    <div>
                      <strong style={{ color: "var(--ink)" }}>Văn phòng TP. Hồ Chí Minh</strong>
                      <div>Tầng 8, Tòa nhà Saigon Centre, 65 Lê Lợi, Quận 1</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <div className="included-icon"><MapPin size={18} /></div>
                    <div>
                      <strong style={{ color: "var(--ink)" }}>Văn phòng Bangkok</strong>
                      <div>128 Charoen Krung Rd, Khlong San, Bangkok 10600</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <div className="included-icon"><Phone size={18} /></div>
                    <div>
                      <strong style={{ color: "var(--ink)" }}>Hotline đặt vé &amp; hỗ trợ khẩn cấp</strong>
                      <div><a href="tel:19006888" className="clickable" style={{ color: "var(--orange)", fontWeight: 700 }}>1900 6888</a> (Nhánh 1: Vé máy bay · Nhánh 2: Combo)</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <div className="included-icon"><Mail size={18} /></div>
                    <div>
                      <strong style={{ color: "var(--ink)" }}>Email hỗ trợ</strong>
                      <div><a href="mailto:hello@krungtravel.vn" className="clickable">hello@krungtravel.vn</a></div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                    <div className="included-icon"><Clock size={18} /></div>
                    <div>
                      <strong style={{ color: "var(--ink)" }}>Giờ làm việc</strong>
                      <div>8:00 – 22:00 tất cả các ngày trong tuần (kể cả Lễ, Tết)</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="admin-card" style={{ background: "linear-gradient(145deg, #fff 0%, #fdf2ea 100%)" }}>
                <div style={{ fontSize: "12px", fontWeight: 700, textTransform: "uppercase", color: "var(--orange)" }}>
                  Thao tác nhanh
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" }}>
                  <Link
                    href="/chuyen-bay"
                    className="btn-primary clickable"
                    style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "7px" }}
                  >
                    <Plane size={15} /> Tra cứu &amp; Giữ chỗ Chuyến bay
                  </Link>
                  {publishedCombos[0] && (
                    <button
                      type="button"
                      className="btn-dark clickable"
                      onClick={() => openRegModal(publishedCombos[0])}
                    >
                      Mở Form Đăng Ký Combo Nhanh
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Contact Form Connected to ComboCmsContext */}
            <div className="admin-card" style={{ padding: "28px" }}>
              <h2 className="detail-subhead" style={{ marginTop: 0 }}>Gửi Yêu Cầu Tư Vấn Trực Tuyến</h2>
              <p style={{ fontSize: "13.5px", color: "var(--muted)", marginBottom: "18px" }}>
                Yêu cầu của bạn sẽ nhận mã theo dõi và được phản hồi qua điện thoại, email cũng như mục Thông báo tài khoản.
              </p>

              {submitted ? (
                <div style={{ padding: "22px", borderRadius: "16px", background: "#f4fbf7", border: "1px solid rgba(35,155,102,0.25)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#197a4f", fontWeight: 700, fontSize: "17px" }}>
                    <CheckCircle2 size={22} /> Đã tiếp nhận yêu cầu {submitted.code}!
                  </div>
                  <p style={{ fontSize: "13.5px", color: "var(--muted)", marginTop: "8px", lineHeight: 1.6 }}>
                    Cảm ơn <strong>{submitted.fullName}</strong>. Tư vấn viên Krung Travel đã nhận được yêu cầu về chủ đề{" "}
                    <strong>&ldquo;{submitted.topic}&rdquo;</strong> và sẽ liên hệ qua số <strong>{submitted.phone}</strong> trong vòng 15–30 phút.
                  </p>
                  <div style={{ display: "flex", gap: "10px", marginTop: "16px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="btn-dark clickable"
                      style={{ width: "auto", padding: "0 20px" }}
                      onClick={() => setSubmitted(null)}
                    >
                      Gửi yêu cầu khác
                    </button>
                    {currentUser && (
                      <Link
                        href="/tai-khoan/thong-bao"
                        className="see-all-btn clickable"
                        style={{ background: "#fff" }}
                      >
                        Xem thông báo tài khoản
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="c-topic">Chủ đề cần hỗ trợ</label>
                    <select
                      id="c-topic"
                      className="form-input clickable"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                    >
                      {CONTACT_TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="c-name">Họ và tên *</label>
                    <input
                      id="c-name"
                      required
                      className="form-input clickable"
                      placeholder="Nguyễn Minh Anh"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="c-phone">Số điện thoại *</label>
                      <input
                        id="c-phone"
                        required
                        type="tel"
                        className="form-input clickable"
                        placeholder="0908 886 246"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="c-email">Email nhận phản hồi *</label>
                      <input
                        id="c-email"
                        required
                        type="email"
                        className="form-input clickable"
                        placeholder="email@domain.vn"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="c-msg">Nội dung cần tư vấn *</label>
                    <textarea
                      id="c-msg"
                      required
                      rows={4}
                      className="form-input clickable"
                      placeholder="Nhập chặng bay, ngày dự kiến, số khách hoặc câu hỏi về Visa/hành lý..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>

                  {error && (
                    <p style={{ color: "#c93b47", fontSize: "12.5px", marginBottom: "12px", fontWeight: 500 }}>
                      {error}
                    </p>
                  )}

                  <button type="submit" className="btn-primary clickable">
                    Gửi Yêu Cầu Tư Vấn
                  </button>
                </form>
              )}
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
