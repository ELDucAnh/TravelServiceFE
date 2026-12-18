"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, FileText, Heart, LayoutDashboard, LogOut, Plane, User } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import RegistrationModal from "@/components/RegistrationModal";
import FlightBookingModal from "@/components/FlightBookingModal";
import { useComboCms } from "@/context/ComboCmsContext";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    hydrated,
    currentUser,
    savedComboIds,
    savedFlightIds,
    myRegistrations,
    myFlightBookings,
    unreadCount,
    logout,
    loginWithGoogle,
  } = useComboCms();

  const navLinks = [
    { href: "/tai-khoan", label: "Tổng quan", icon: LayoutDashboard },
    { href: "/tai-khoan/da-luu", label: "Combo đã lưu", icon: Heart, badge: savedComboIds.length },
    { href: "/tai-khoan/dang-ky", label: "Đơn đăng ký Combo", icon: FileText, badge: myRegistrations.length },
    {
      href: "/tai-khoan/chuyen-bay",
      label: "Chuyến bay của tôi",
      icon: Plane,
      badge: myFlightBookings.length + savedFlightIds.length,
    },
    { href: "/tai-khoan/thong-bao", label: "Thông báo", icon: Bell, badge: unreadCount },
    { href: "/tai-khoan/ho-so", label: "Hồ sơ cá nhân", icon: User },
  ];

  return (
    <>
      <CustomCursor />
      <Navbar />

      {!hydrated ? (
        <div className="page-peach-header">Đang tải thông tin tài khoản...</div>
      ) : !currentUser && pathname !== "/tai-khoan/da-luu" && pathname !== "/tai-khoan/chuyen-bay" ? (
        <main className="page-peach-header" style={{ minHeight: "74vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="admin-card" style={{ maxWidth: "480px", width: "100%", textAlign: "center", padding: "32px" }}>
            <h1 className="section-title" style={{ fontSize: "28px" }}>Đăng Nhập Để Xem Tài Khoản</h1>
            <p style={{ fontSize: "14px", color: "var(--muted)", marginTop: "8px", lineHeight: 1.6 }}>
              Vui lòng đăng nhập bằng Email hoặc Google để xem lại các combo đã lưu và chi tiết đơn đăng ký của bạn.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "20px" }}>
              <Link href={`/dang-nhap?next=${encodeURIComponent(pathname)}`} className="btn-primary clickable" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                Đến trang Đăng nhập
              </Link>
              <button type="button" className="btn-dark clickable" onClick={() => loginWithGoogle("CUSTOMER")}>
                Đăng nhập nhanh với Google
              </button>
            </div>
          </div>
        </main>
      ) : (
        <div className="account-shell">
          {/* In-page fixed Left Sidebar (NOT a slide-over drawer) */}
          <aside className="account-sidebar" aria-label="Menu tài khoản">
            {currentUser ? (
              <div style={{ paddingBottom: "16px", marginBottom: "14px", borderBottom: "1px solid rgba(29,26,28,0.08)", display: "flex", alignItems: "center", gap: "12px" }}>
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  style={{ width: "44px", height: "44px", borderRadius: "50%", objectFit: "cover" }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "15px", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {currentUser.name}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--light-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {currentUser.email}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ paddingBottom: "14px", marginBottom: "12px", borderBottom: "1px solid rgba(29,26,28,0.08)" }}>
                <div style={{ fontSize: "14.5px", fontWeight: 700 }}>Khách tham quan</div>
                <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "2px" }}>
                  Đăng nhập để đồng bộ dài hạn
                </div>
                <Link href="/dang-nhap" className="btn-primary clickable" style={{ marginTop: "10px", height: "38px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px" }}>
                  Đăng nhập
                </Link>
              </div>
            )}

            <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {navLinks.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/tai-khoan"
                    ? pathname === "/tai-khoan"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`account-nav-link clickable${active ? " is-active" : ""}`}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "9px" }}>
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span
                        className="nav-drop-badge"
                        style={active ? { background: "var(--orange)", color: "#fff" } : undefined}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}

              {currentUser && (
                <button
                  type="button"
                  className="account-nav-link clickable"
                  onClick={logout}
                  style={{ color: "#c93b47", marginTop: "8px" }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "9px" }}>
                    <LogOut size={16} />
                    <span>Đăng xuất</span>
                  </span>
                </button>
              )}
            </nav>
          </aside>

          <main className="account-content">{children}</main>
        </div>
      )}

      <SiteFooter />
      <RegistrationModal />
      <FlightBookingModal />
    </>
  );
}
