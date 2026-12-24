"use client";
import { useKrung } from "@/context/KrungContext";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { accountAction, sessionChanged } from "@/lib/account";
import {
  BookOpen,
  Compass,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  Sliders,
  X,
} from "lucide-react";
import DestinationsTab from "@/components/admin/DestinationsTab";
import ArticlesTab from "@/components/admin/ArticlesTab";
import HeroAndExperiencesTab from "@/components/admin/HeroAndExperiencesTab";
import SettingsAndInquiriesTab from "@/components/admin/SettingsAndInquiriesTab";
import {
  AdminSessionUser,
  Destination,
  ExperienceItem,
  HeroSlide,
  SiteSettings,
  TravelArticle,
  TravelInquiry,
} from "@/types/krung";

type AdminTabKey = "overview" | "destinations" | "articles" | "hero" | "settings";

export default function AdminDashboardClient({
  admin,
  initialDestinations,
  initialArticles,
  initialHeroSlides,
  initialExperiences,
  initialSettings,
  initialInquiries,
}: {
  admin: AdminSessionUser;
  initialDestinations: Destination[];
  initialArticles: TravelArticle[];
  initialHeroSlides: HeroSlide[];
  initialExperiences: ExperienceItem[];
  initialSettings: SiteSettings;
  initialInquiries: TravelInquiry[];
}) {

  const [activeTab, setActiveTab] = useState<AdminTabKey>("overview");
  const [destinations, setDestinations] = useState(initialDestinations);
  const [articles, setArticles] = useState(initialArticles);
  const [heroSlides, setHeroSlides] = useState(initialHeroSlides);
  const [experiences, setExperiences] = useState(initialExperiences);
  const [settings, setSettings] = useState(initialSettings);
  const [inquiries, setInquiries] = useState(initialInquiries);
  const { showToast } = useKrung();

  // Change password modal
  const [pwModalOpen, setPwModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwStatus, setPwStatus] = useState<string | null>(null);

  const notify = showToast;

  const stats = useMemo(() => {
    const publishedDest = destinations.filter((d) => d.isPublished).length;
    const totalLikes = destinations.reduce((acc, d) => acc + d.likesCount, 0);
    const publishedArticles = articles.filter((a) => a.isPublished).length;
    const newInquiries = inquiries.filter((i) => i.status === "Mới tiếp nhận").length;
    return { publishedDest, totalLikes, publishedArticles, newInquiries };
  }, [destinations, articles, inquiries]);

  const handleLogout = async () => {
    const { error } = await accountAction("logout");
    if (error) return notify(error);
    sessionChanged("/dang-nhap");
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwStatus(null);
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
    if (!res.ok) {
      setPwStatus(data.error || "Không thể đổi mật khẩu.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setPwModalOpen(false);
    notify(data.message || "Đã đổi mật khẩu thành công.");
  };

  return (
    <div className="admin-shell">
      {/* Top Bar */}
      <header className="admin-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Link href="/" style={{ fontFamily: "var(--font-serif), Georgia, serif", fontSize: "24px", fontWeight: 700 }}>
            {settings.brandName}
          </Link>
          <span className="admin-badge admin-badge--orange">Quản Trị Nội Dung</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "13px", color: "var(--muted)" }}>
            Xin chào, <strong>{admin.displayName}</strong>
          </span>
          <Link href="/" target="_blank" className="see-all-btn" style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "7px 14px" }}>
            <span>Xem Trang Web</span>
            <ExternalLink size={13} />
          </Link>
          <button type="button" className="see-all-btn" style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "7px 14px" }} onClick={() => setPwModalOpen(true)}>
            <KeyRound size={13} />
            <span>Đổi mật khẩu</span>
          </button>
          <button type="button" className="see-all-btn" style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "7px 14px", color: "#c93b47" }} onClick={() => void handleLogout()}>
            <LogOut size={13} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </header>

      <main className="admin-container">
        {/* Tabs */}
        <nav className="admin-tabs" aria-label="Menu quản trị">
          <button type="button" className={`admin-tab ${activeTab === "overview" ? "is-active" : ""}`} onClick={() => setActiveTab("overview")}>
            <LayoutDashboard size={15} />
            <span>Tổng quan</span>
          </button>
          <button type="button" className={`admin-tab ${activeTab === "destinations" ? "is-active" : ""}`} onClick={() => setActiveTab("destinations")}>
            <MapPin size={15} />
            <span>Điểm đến ({destinations.length})</span>
          </button>
          <button type="button" className={`admin-tab ${activeTab === "articles" ? "is-active" : ""}`} onClick={() => setActiveTab("articles")}>
            <BookOpen size={15} />
            <span>Cẩm nang ({articles.length})</span>
          </button>
          <button type="button" className={`admin-tab ${activeTab === "hero" ? "is-active" : ""}`} onClick={() => setActiveTab("hero")}>
            <Compass size={15} />
            <span>Hero &amp; Trải nghiệm</span>
          </button>
          <button type="button" className={`admin-tab ${activeTab === "settings" ? "is-active" : ""}`} onClick={() => setActiveTab("settings")}>
            <Sliders size={15} />
            <span>Nội dung &amp; Liên hệ ({stats.newInquiries} mới)</span>
          </button>
        </nav>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div className="admin-stats-grid">
              <div className="admin-card">
                <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>Điểm đến đang hiển thị</div>
                <div style={{ fontSize: "32px", fontWeight: 800, marginTop: "6px" }}>{stats.publishedDest}</div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "4px" }}>Tổng {destinations.length} điểm đến đã tạo</div>
              </div>
              <div className="admin-card">
                <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>Bài viết cẩm nang</div>
                <div style={{ fontSize: "32px", fontWeight: 800, marginTop: "6px" }}>{stats.publishedArticles}</div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "4px" }}>Đang hiển thị trên chuyên mục Cẩm nang</div>
              </div>
              <div className="admin-card">
                <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>Tổng lượt lưu yêu thích</div>
                <div style={{ fontSize: "32px", fontWeight: 800, color: "var(--orange)", marginTop: "6px" }}>{stats.totalLikes}</div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "4px" }}>Lượt độc giả nhấn lưu trên trang</div>
              </div>
              <div className="admin-card">
                <div style={{ fontSize: "12.5px", color: "var(--muted)" }}>Yêu cầu tư vấn mới</div>
                <div style={{ fontSize: "32px", fontWeight: 800, color: "#1e8557", marginTop: "6px" }}>{stats.newInquiries}</div>
                <div style={{ fontSize: "12px", color: "var(--light-muted)", marginTop: "4px" }}>Tổng {inquiries.length} phản hồi</div>
              </div>
            </div>

            <div className="admin-card">
              <h2 className="admin-h2">Thao Tác Nhanh</h2>
              <p className="admin-sub" style={{ marginBottom: "16px" }}>
                Mọi chỉnh sửa tại đây sẽ được lưu và cập nhật ngay lên trang công khai.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                <button type="button" className="see-all-btn" onClick={() => setActiveTab("destinations")}>
                  Quản lý Điểm đến
                </button>
                <button type="button" className="see-all-btn" onClick={() => setActiveTab("articles")}>
                  Soạn &amp; Sửa Cẩm nang
                </button>
                <button type="button" className="see-all-btn" onClick={() => setActiveTab("hero")}>
                  Đổi Banner Hero Trang chủ
                </button>
                <button type="button" className="see-all-btn" onClick={() => setActiveTab("settings")}>
                  <MessageSquare size={14} style={{ display: "inline", marginRight: "6px", verticalAlign: "-2px" }} />
                  Xem Yêu cầu Liên hệ
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "destinations" && (
          <DestinationsTab items={destinations} onChange={setDestinations} notify={notify} />
        )}

        {activeTab === "articles" && (
          <ArticlesTab items={articles} destinations={destinations} onChange={setArticles} notify={notify} />
        )}

        {activeTab === "hero" && (
          <HeroAndExperiencesTab
            heroSlides={heroSlides}
            experiences={experiences}
            onHeroChange={setHeroSlides}
            onExperiencesChange={setExperiences}
            notify={notify}
          />
        )}

        {activeTab === "settings" && (
          <SettingsAndInquiriesTab
            settings={settings}
            inquiries={inquiries}
            onSettingsChange={setSettings}
            onInquiriesChange={setInquiries}
            notify={notify}
          />
        )}
      </main>

      {pwModalOpen && (
        <div className="modal-backdrop" onClick={() => setPwModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setPwModalOpen(false)}>
              <X size={16} />
            </button>
            <h3 className="admin-h2" style={{ marginBottom: "14px" }}>Đổi Mật Khẩu Quản Trị</h3>
            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label className="form-label">Mật khẩu hiện tại</label>
                <input type="password" className="form-input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Mật khẩu mới (tối thiểu 6 ký tự)</label>
                <input type="password" className="form-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} required />
              </div>
              {pwStatus && <p style={{ color: "#c93b47", fontSize: "13px", marginBottom: "10px" }}>{pwStatus}</p>}
              <button type="submit" className="btn-primary">Cập Nhật Mật Khẩu</button>
            </form>
          </div>
        </div>
      )}


    </div>
  );
}
