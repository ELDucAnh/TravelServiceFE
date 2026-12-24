"use client";

import { TravelPhoto } from "@/components/TravelPhoto";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Globe,
  Heart,
  LogOut,
  Menu,
  Phone,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useContent } from "@/context/ContentContext";
import { useComboCms } from "@/context/ComboCmsContext";
import { COMBO_TYPE_META, ComboType } from "@/types/combo";

type OpenMenu = "combo" | "dest" | "info" | "notif" | "account" | null;

const COMBO_TYPES_LIST: ComboType[] = ["CA_NHAN", "GIA_DINH", "DOAN", "HONEYMOON", "CAO_CAP"];

export default function Navbar() {
  const { brand } = useContent();
  const pathname = usePathname();
  const router = useRouter();
  const {
    destinations,
    publishedCombos,
    publishedFlights,
    currentUser,
    savedComboIds,
    savedFlightIds,
    myFlightBookings,
    myNotifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    currency,
    toggleCurrency,
    formatMoney,
    logout,
  } = useComboCms();

  const [isScrolled, setIsScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [mobilePopupOpen, setMobilePopupOpen] = useState(false);
  const navRootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > window.innerHeight * 0.25);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e: PointerEvent) => {
      if (navRootRef.current && !navRootRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobilePopupOpen(false);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("keydown", onEsc);
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenMenu(null);
    setMobilePopupOpen(false);
  }, [pathname]);

  const isHome = pathname === "/";
  const isSolid =
    isScrolled || !isHome || openMenu === "combo" || openMenu === "dest" || openMenu === "info";
  const featuredCombo = publishedCombos.find((c) => c.featured) || publishedCombos[0];
  const firstName = currentUser ? currentUser.name.trim().split(/\s+/).slice(-1)[0] : "";

  return (
    <div ref={navRootRef}>
      {/* Thin Utility Topbar on Home before scroll */}
      {isHome && (
        <div className={`utility-topbar${isScrolled ? " is-hidden" : ""}`}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <Phone size={11} /> Hotline {brand?.contactPhone}
            </span>
            <span>Tư vấn miễn phí 8:00 – 22:00 mỗi ngày</span>
          </div>
          <div>Ưu đãi Combo Đoàn &amp; Doanh nghiệp từ 10 khách · Không thu phí giữ chỗ</div>
        </div>
      )}

      <header
        id="navbar"
        className={`nav${isHome ? " has-topbar" : ""}${isSolid ? " is-solid" : ""}`}
      >
        {/* Left: Brand + Hotline */}
        <div className="nav-left">
          <Link href="/" className="nav-logo clickable" aria-label="Krung Travel Trang chủ">
            Krung Travel
          </Link>
          <span className="nav-divider" aria-hidden="true" />
          <Link href="/combo" className="nav-visitors clickable">
            <span>Combo Châu Á</span>
          </Link>
        </div>

        {/* Center: Mega-menu links */}
        <nav className="nav-center" aria-label="Điều hướng chính">
          <button
            type="button"
            className="nav-link nav-trigger-chev clickable"
            aria-expanded={openMenu === "combo"}
            onClick={() => setOpenMenu((m) => (m === "combo" ? null : "combo"))}
          >
            <span>Combo</span>
            <ChevronDown size={13} />
          </button>

          <button
            type="button"
            className="nav-link nav-trigger-chev clickable"
            aria-expanded={openMenu === "dest"}
            onClick={() => setOpenMenu((m) => (m === "dest" ? null : "dest"))}
          >
            <span>Điểm đến</span>
            <ChevronDown size={13} />
          </button>

          <Link href="/chuyen-bay" className="nav-link clickable">
            Chuyến bay
          </Link>

          <Link href="/doan" className="nav-link clickable">
            Theo đoàn
          </Link>

          <button
            type="button"
            className="nav-link nav-trigger-chev clickable"
            aria-expanded={openMenu === "info"}
            onClick={() => setOpenMenu((m) => (m === "info" ? null : "info"))}
          >
            <span>Thông tin</span>
            <ChevronDown size={13} />
          </button>
        </nav>

        {/* Right: Currency, Notification Bell, Saved, Account Pill */}
        <div className="nav-right">
          <button
            type="button"
            className="nav-globe clickable"
            onClick={toggleCurrency}
            aria-label="Chuyển đổi đơn vị tiền tệ"
          >
            <Globe size={14} />
            <span>{currency}</span>
          </button>

          {/* Notification Bell */}
          <div className="notif-wrap">
            <button
              type="button"
              className="notif-btn clickable"
              aria-label="Thông báo"
              aria-expanded={openMenu === "notif"}
              onClick={() => setOpenMenu((m) => (m === "notif" ? null : "notif"))}
            >
              <Bell size={17} />
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>

            {openMenu === "notif" && (
              <div className="notif-dropdown" role="dialog" aria-label="Thông báo của bạn">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <strong style={{ fontSize: "14.5px" }}>Thông báo</strong>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="clickable"
                      onClick={() => markAllNotificationsRead("customer")}
                      style={{ fontSize: "12px", color: "var(--orange)", fontWeight: 600 }}
                    >
                      Đánh dấu đã đọc
                    </button>
                  )}
                </div>

                <div className="notif-list">
                  {myNotifications.slice(0, 5).map((n) => (
                    <Link
                      key={n.id}
                      href={n.href}
                      className={`notif-item clickable${!n.read ? " is-unread" : ""}`}
                      onClick={() => {
                        markNotificationRead(n.id);
                        setOpenMenu(null);
                      }}
                    >
                      <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--ink)" }}>
                        {n.title}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "3px", lineHeight: 1.45 }}>
                        {n.message}
                      </div>
                    </Link>
                  ))}
                </div>

                <Link
                  href="/tai-khoan/thong-bao"
                  className="btn-dark clickable"
                  onClick={() => setOpenMenu(null)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "38px",
                    fontSize: "13px",
                  }}
                >
                  Xem tất cả thông báo
                </Link>
              </div>
            )}
          </div>

          {/* Saved Combos Shortcut */}
          <Link
            prefetch={false} href="/tai-khoan/da-luu"
            className="notif-btn clickable"
            aria-label={`Combo đã lưu (${savedComboIds.length})`}
          >
            <Heart size={17} />
            {savedComboIds.length > 0 && (
              <span className="notif-badge" style={{ background: "var(--orange)" }}>
                {savedComboIds.length}
              </span>
            )}
          </Link>

          {/* Desktop Account Pill / Mobile Menu Trigger */}
          <button
            type="button"
            className="nav-pill clickable"
            aria-label="Menu tài khoản"
            onClick={() => {
              if (typeof window !== "undefined" && window.innerWidth <= 1000) {
                setMobilePopupOpen(true);
              } else {
                setOpenMenu((m) => (m === "account" ? null : "account"));
              }
            }}
          >
            <Menu size={15} />
            {currentUser && <span className="nav-user-badge">{firstName}</span>}
            <span className="nav-avatar" aria-hidden="true">
              <User size={12} />
            </span>
          </button>

          {/* Account Dropdown */}
          {openMenu === "account" && (
            <div className="nav-dropdown" role="menu">
              {currentUser ? (
                <>
                  <div className="nav-drop-header">
                    <div className="nav-drop-name">{currentUser.name}</div>
                    <div className="nav-drop-sub">
                      {currentUser.email} · {currentUser.role === "ADMIN" ? "Quản trị viên" : currentUser.role === "STAFF" ? "Nhân viên" : "Khách hàng"}
                    </div>
                  </div>
                  <Link href="/tai-khoan" className="nav-drop-item clickable" onClick={() => setOpenMenu(null)}>
                    <span>Tổng quan tài khoản</span>
                  </Link>
                  <Link href="/tai-khoan/da-luu" className="nav-drop-item clickable" onClick={() => setOpenMenu(null)}>
                    <span>Combo đã lưu</span>
                    <span className="nav-drop-badge">{savedComboIds.length}</span>
                  </Link>
                  <Link href="/tai-khoan/dang-ky" className="nav-drop-item clickable" onClick={() => setOpenMenu(null)}>
                    <span>Đơn Combo của tôi</span>
                  </Link>
                  <Link href="/tai-khoan/chuyen-bay" className="nav-drop-item clickable" onClick={() => setOpenMenu(null)}>
                    <span>Chuyến bay của tôi</span>
                    {myFlightBookings.length + savedFlightIds.length > 0 && (
                      <span className="nav-drop-badge">{myFlightBookings.length + savedFlightIds.length}</span>
                    )}
                  </Link>
                  {currentUser && currentUser.role !== "CUSTOMER" && (<Link href="/admin" className="nav-drop-item clickable" onClick={() => setOpenMenu(null)}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <ShieldCheck size={14} style={{ color: "var(--orange)" }} />
                      Quản trị CMS
                    </span>
                  </Link>)}
                  <button
                    type="button"
                    className="nav-drop-item nav-drop-item--accent clickable"
                    onClick={() => {
                      logout();
                      setOpenMenu(null);
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <LogOut size={14} /> Đăng xuất
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <div className="nav-drop-header">
                    <div className="nav-drop-name">Tài khoản Krung Travel</div>
                    <div className="nav-drop-sub">Lưu combo &amp; theo dõi đơn đăng ký</div>
                  </div>
                  <Link href="/tai-khoan/dang-ky" className="nav-drop-item clickable" onClick={()=>setOpenMenu(null)}>Đơn đăng ký combo</Link>
                  <Link href="/tai-khoan/chuyen-bay" className="nav-drop-item clickable" onClick={()=>setOpenMenu(null)}>Chuyến bay của tôi</Link>
                  <Link href="/dang-nhap" className="nav-drop-item nav-drop-item--accent clickable" onClick={() => setOpenMenu(null)}>
                    <span>Đăng nhập</span>
                  </Link>
                  <Link href="/dang-ky" className="nav-drop-item clickable" onClick={() => setOpenMenu(null)}>
                    <span>Đăng ký tài khoản mới</span>
                  </Link>
                  <Link href="/tai-khoan/da-luu" className="nav-drop-item clickable" onClick={() => setOpenMenu(null)}>
                    <span>Combo đã lưu tạm</span>
                    <span className="nav-drop-badge">{savedComboIds.length}</span>
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Mega-menu 1: Combo theo hình thức */}
      {openMenu === "combo" && (
        <div
          className={`mega-menu${isHome && !isScrolled ? " mega-menu--with-topbar" : ""}`}
          role="dialog"
          aria-label="Combo theo hình thức"
        >
          <div className="mega-grid-3">
            <div>
              <div className="mega-col-title">Theo hình thức</div>
              <div className="mega-list">
                {COMBO_TYPES_LIST.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className="mega-item clickable"
                    onClick={() => {
                      setOpenMenu(null);
                      router.push(`/combo?type=${t}`);
                    }}
                  >
                    <span className="mega-item-title">{COMBO_TYPE_META[t].label}</span>
                    <span className="mega-item-sub">{COMBO_TYPE_META[t].desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mega-col-title">Theo thời lượng</div>
              <div className="mega-list">
                <Link href="/combo?days=3" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Combo 3 Ngày 2 Đêm</span>
                  <span className="mega-item-sub">Cuối tuần nhanh gọn Singapore, Bangkok</span>
                </Link>
                <Link href="/combo?days=4" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Combo 4 Ngày 3 Đêm</span>
                  <span className="mega-item-sub">Lựa chọn phổ biến nhất Châu Á</span>
                </Link>
                <Link href="/combo?days=5" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Combo 5 Ngày 4 Đêm+</span>
                  <span className="mega-item-sub">Hành trình sâu Nhật Bản, Hàn Quốc</span>
                </Link>
                <Link href="/combo" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title" style={{ color: "var(--orange)" }}>
                    Xem tất cả {publishedCombos.length} Combo →
                  </span>
                </Link>
              </div>
            </div>

            {featuredCombo && (
              <div>
                <div className="mega-col-title">Combo nổi bật tuần này</div>
                <Link
                  href={`/combo/${featuredCombo.slug}`}
                  className="mega-featured-card clickable"
                  onClick={() => setOpenMenu(null)}
                >
                  <div style={{ aspectRatio: "16/9", overflow: "hidden" }}>
                    <TravelPhoto sizes="320px"
                      src={featuredCombo.coverImage}
                      alt={featuredCombo.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                  <div style={{ padding: "14px" }}>
                    <div style={{ fontSize: "14.5px", fontWeight: 700, color: "var(--ink)" }}>
                      {featuredCombo.title}
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--orange)", marginTop: "6px" }}>
                      Từ {formatMoney(featuredCombo.priceFrom)} / khách
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mega-menu 2: Điểm đến Châu Á */}
      {openMenu === "dest" && (
        <div
          className={`mega-menu${isHome && !isScrolled ? " mega-menu--with-topbar" : ""}`}
          role="dialog"
          aria-label="Điểm đến Châu Á"
        >
          <div className="mega-col-title" style={{ marginBottom: "14px" }}>
            8 Điểm Đến Châu Á Nổi Tiếng Nhất
          </div>
          <div className="mega-dest-grid">
            {destinations.map((dest) => {
              const count = publishedCombos.filter((c) => c.destinationId === dest.id).length;
              return (
                <Link
                  key={dest.id}
                  href={`/diem-den/${dest.slug}`}
                  className="mega-dest-item clickable"
                  onClick={() => setOpenMenu(null)}
                >
                  <TravelPhoto sizes="96px" src={dest.heroImage} alt={dest.name} className="mega-dest-thumb" />
                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 600 }}>{dest.name}</div>
                    <div style={{ fontSize: "12px", color: "var(--light-muted)" }}>
                      {dest.country} · {count} combo
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Mega-menu 3: Thông tin & Cẩm nang */}
      {openMenu === "info" && (
        <div
          className={`mega-menu${isHome && !isScrolled ? " mega-menu--with-topbar" : ""}`}
          role="dialog"
          aria-label="Thông tin & Hỗ trợ hành khách"
        >
          <div className="mega-grid-3">
            <div>
              <div className="mega-col-title">Thông tin bay &amp; Nhập cảnh</div>
              <div className="mega-list">
                <Link href="/thong-tin?tab=hanh-ly" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Hành lý &amp; Thủ tục bay</span>
                  <span className="mega-item-sub">Quy định 8 hãng bay, check-in online &amp; an ninh</span>
                </Link>
                <Link href="/thong-tin?tab=visa" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Visa &amp; Nhập cảnh Châu Á</span>
                  <span className="mega-item-sub">Miễn visa Thái, Sing, Bali &amp; hồ sơ Nhật, Hàn, Đài</span>
                </Link>
                <Link href="/thong-tin?tab=chinh-sach" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Chính sách Đổi/Hoàn &amp; Bảo hiểm</span>
                  <span className="mega-item-sub">Quy định PNR, hoàn hủy &amp; bảo hiểm 1 tỷ VNĐ</span>
                </Link>
                <Link href="/thong-tin?tab=cam-nang" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Cẩm nang Du lịch Châu Á</span>
                  <span className="mega-item-sub">Kinh nghiệm sân bay, mùa đẹp &amp; bí quyết săn vé</span>
                </Link>
              </div>
            </div>

            <div>
              <div className="mega-col-title">Hỗ trợ &amp; Giới thiệu</div>
              <div className="mega-list">
                <Link href="/hoi-dap" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Câu hỏi thường gặp (FAQ)</span>
                  <span className="mega-item-sub">Giải đáp nhanh theo chủ đề bay, visa &amp; combo</span>
                </Link>
                <Link href="/ve-chung-toi" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Về Krung Travel</span>
                  <span className="mega-item-sub">Đối tác hãng bay 5★ &amp; cam kết dịch vụ</span>
                </Link>
                <Link href="/lien-he" className="mega-item clickable" onClick={() => setOpenMenu(null)}>
                  <span className="mega-item-title">Liên hệ tư vấn 1-1</span>
                  <span className="mega-item-sub">Hotline {brand?.contactPhone} · {brand?.officeAddress}</span>
                </Link>
              </div>
            </div>

            <div>
              <div className="mega-col-title">Tra cứu chuyến bay nhanh</div>
              <div
                className="mega-featured-card"
                style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <div style={{ fontSize: "15.5px", fontWeight: 700, color: "var(--ink)" }}>
                  {publishedFlights.length} Chặng Bay Châu Á Giá Tốt
                </div>
                <p style={{ fontSize: "12.5px", color: "var(--muted)", lineHeight: 1.55 }}>
                  Bay thẳng từ TP.HCM, Hà Nội, Đà Nẵng đi Bangkok, Tokyo, Osaka, Seoul, Singapore, Đài Bắc &amp; Bali — gửi yêu cầu đặt chỗ miễn phí.
                </p>
                <Link
                  href="/chuyen-bay"
                  className="btn-primary clickable"
                  onClick={() => setOpenMenu(null)}
                  style={{ height: "38px", fontSize: "13px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                >
                  Tìm Chuyến Bay Ngay →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fullscreen Centered Popup Menu (NO 1-side drawer) */}
      {mobilePopupOpen && (
        <div
          className="mobile-menu-popup"
          role="dialog"
          aria-modal="true"
          aria-label="Menu di động"
          onClick={() => setMobilePopupOpen(false)}
        >
          <div className="mobile-menu-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
              <strong style={{ fontSize: "20px", fontWeight: 300 }}>Krung Travel</strong>
              <button
                type="button"
                className="modal-close clickable"
                style={{ position: "static" }}
                onClick={() => setMobilePopupOpen(false)}
              >
                <X size={17} />
              </button>
            </div>

            <div className="mega-list">
              <Link href="/combo" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Tất cả Combo Châu Á</span>
                <span className="nav-drop-badge">{publishedCombos.length}</span>
              </Link>
              <Link href="/chuyen-bay" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Chuyến bay Châu Á</span>
                <span className="nav-drop-badge">{publishedFlights.length}</span>
              </Link>
              <Link href="/doan" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Combo Theo đoàn &amp; MICE</span>
              </Link>
              <Link href="/thong-tin" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Thông tin Hành lý, Visa &amp; Cẩm nang</span>
              </Link>
              <Link href="/tai-khoan/da-luu" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Combo đã lưu</span>
                <span className="nav-drop-badge">{savedComboIds.length}</span>
              </Link>
              <Link href="/tai-khoan/chuyen-bay" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Chuyến bay của tôi</span>
                {myFlightBookings.length + savedFlightIds.length > 0 && (
                  <span className="nav-drop-badge">{myFlightBookings.length + savedFlightIds.length}</span>
                )}
              </Link>
              <Link href="/tai-khoan/dang-ky" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Đơn đăng ký Combo</span>
              </Link>
              <Link href="/hoi-dap" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Hỏi đáp &amp; Hỗ trợ</span>
              </Link>
              <Link href="/lien-he" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Liên hệ tư vấn</span>
              </Link>
              {currentUser && currentUser.role !== "CUSTOMER" && (<Link href="/admin" className="nav-drop-item clickable" onClick={() => setMobilePopupOpen(false)}>
                <span>Quản trị CMS</span>
              </Link>)}
              {currentUser ? (
                <button
                  type="button"
                  className="nav-drop-item nav-drop-item--accent clickable"
                  onClick={() => {
                    logout();
                    setMobilePopupOpen(false);
                  }}
                >
                  <span>Đăng xuất ({currentUser.name})</span>
                </button>
              ) : (
                <Link href="/dang-nhap" className="btn-primary clickable" style={{ display: "flex", alignItems: "center", justifyContent: "center", marginTop: "8px" }} onClick={() => setMobilePopupOpen(false)}>
                  Đăng nhập
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
