"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Images,
  GalleryHorizontalEnd,
  Settings,
  BookOpen,
  Compass,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Package,
  Plane,
  Ticket,
  Users,
} from "lucide-react";
import { useContent } from "@/context/ContentContext";
import { useComboCms } from "@/context/ComboCmsContext";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { unavailable } = useContent();
  const pathname = usePathname();
  const {
    hydrated,
    currentUser,
    logout,
    notifications,
    adminUnreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    registrations,
    flightBookings,
    contactInquiries,
    toastMsg,
  } = useComboCms();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.body.classList.add("is-admin");
    return () => {
      document.body.classList.remove("is-admin");
    };
  }, []);

  useEffect(() => {
    const onOutside = (e: PointerEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, []);

  const adminNotifs = notifications.filter((n) => n.userId === "admin");
  const pendingRegsCount = registrations.filter((r) => r.status === "MOI").length;
  const pendingFlightsCount = flightBookings.filter((b) => b.status === "MOI").length;
  const pendingInquiriesCount = contactInquiries.filter((c) => c.status === "MOI").length;

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/thu-vien-anh", label: "Thư viện ảnh", icon: GalleryHorizontalEnd },
    { href: "/admin/banner", label: "Banner trang chủ", icon: Images },
    ...(currentUser?.role === "ADMIN" ? [
      { href: "/admin/danh-muc", label: "Danh mục nội dung", icon: FileText },
      { href: "/admin/cau-hinh", label: "Liên hệ & FAQ", icon: Settings }] : []),
    { href: "/admin/combo", label: "Quản lý Combo", icon: Package },
    { href: "/admin/diem-den", label: "Điểm đến Châu Á", icon: MapPin },
    { href: "/admin/dang-ky", label: "Đơn đăng ký Combo", icon: FileText, badge: pendingRegsCount },
    { href: "/admin/chuyen-bay", label: "Quản lý Chuyến bay", icon: Plane },
    { href: "/admin/don-chuyen-bay", label: "Đơn chuyến bay", icon: Ticket, badge: pendingFlightsCount },
    { href: "/admin/thong-tin", label: "Cẩm nang & Thông tin", icon: BookOpen },
    { href: "/admin/lien-he", label: "Liên hệ khách", icon: Mail, badge: pendingInquiriesCount },
    { href: "/admin/khach-hang", label: "Khách hàng", icon: Users },
  ];

  if (!hydrated || !currentUser || currentUser.role === "CUSTOMER") {
    return <div role="status" className="page-peach-header">Đang tải trang quản trị...</div>;
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div style={{ padding: "6px 12px 18px", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: "8px" }}>
          <div style={{ fontSize: "20px", fontWeight: 300 }}>Krung Travel</div>
          <div style={{ fontSize: "11.5px", color: "rgba(255,255,255,0.6)", marginTop: "2px" }}>
            Quản trị nội dung
          </div>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-item${active ? " is-active" : ""}`}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <Icon size={16} />
                <span>{item.label}</span>
              </span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 7px", borderRadius: "999px", background: "rgba(255,255,255,0.2)" }}>
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div style={{ marginTop: "auto", paddingTop: "14px", borderTop: "1px solid rgba(255,255,255,0.12)", display: "flex", flexDirection: "column", gap: "6px" }}>
          <Link href="/" className="admin-nav-item">
            <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
              <Home size={16} /> Về trang khách
            </span>
          </Link>
          <Link href="/combo" className="admin-nav-item">
            <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
              <Compass size={16} /> Xem danh sách Combo
            </span>
          </Link>
          <button type="button" className="admin-nav-item" onClick={logout} style={{ color: "#ff8a95" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
              <LogOut size={16} /> Đăng xuất
            </span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ fontWeight: 700, fontSize: "15px" }}>
            Quản trị Krung Travel · {currentUser.role === "ADMIN" ? "Quản trị viên" : "Nhân viên"}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            {/* Admin Notification Bell */}
            <div className="notif-wrap" ref={notifRef}>
              <button
                type="button"
                className="notif-btn"
                aria-label="Thông báo Admin"
                onClick={() => setNotifOpen((o) => !o)}
                style={{ background: "#f7ebe3" }}
              >
                <Bell size={17} />
                {adminUnreadCount > 0 && <span className="notif-badge">{adminUnreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="notif-dropdown">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ fontSize: "14px" }}>Thông báo Admin</strong>
                    {adminUnreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllNotificationsRead("admin")}
                        style={{ fontSize: "12px", color: "var(--orange)", fontWeight: 600 }}
                      >
                        Đọc hết
                      </button>
                    )}
                  </div>
                  <div className="notif-list">
                    {adminNotifs.length === 0 ? (
                      <div style={{ fontSize: "13px", color: "var(--muted)", padding: "12px" }}>Chưa có thông báo mới.</div>
                    ) : (
                      adminNotifs.slice(0, 8).map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          className={`notif-item${!n.read ? " is-unread" : ""}`}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                          }}
                        >
                          <div style={{ fontSize: "13px", fontWeight: 600 }}>{n.title}</div>
                          <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "2px" }}>{n.message}</div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <img src={currentUser.avatar} alt={currentUser.name} style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover" }} />
              <span style={{ fontSize: "13.5px", fontWeight: 600 }}>{currentUser.name}</span>
            </div>
          </div>
        </header>

        <div className="admin-body">
          {unavailable && <p className="admin-card" role="alert">Chưa tải đủ nội dung từ Supabase. Hãy tải lại trang trước khi chỉnh sửa.</p>}
          {children}
        </div>
      </div>

      {toastMsg && (
        <div className="toast-pill" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
