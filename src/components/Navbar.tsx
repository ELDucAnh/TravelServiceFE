"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useKrung } from "@/context/KrungContext";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    currency,
    toggleCurrency,
    isDetailOpen,
    closeDetail,
    requestSlide,
    user,
    logout,
    openAuthModal,
    bookings,
    openConsultModal,
    setPlannerOpen,
  } = useKrung();

  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateScroll = () => {
      setIsScrolled(window.scrollY > 0.3 * window.innerHeight);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (dropdownWrapRef.current && !dropdownWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const isSolid = isScrolled || isDetailOpen || pathname !== "/";

  const scrollToSection = (sectionId: string) => {
    if (pathname !== "/") {
      router.push(`/#${sectionId}`);
      return;
    }
    if (isDetailOpen) {
      closeDetail(false);
    }
    setTimeout(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, isDetailOpen ? 80 : 0);
  };

  const handleDestinationsClick = () => {
    if (pathname !== "/") {
      router.push("/");
      return;
    }
    if (isDetailOpen) {
      closeDetail(true);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    requestSlide(2, true);
  };

  const handleVisitorsClick = () => {
    if (isDetailOpen) {
      closeDetail(false);
    }
    setPlannerOpen(true);
  };

  const handleLogoClick = () => {
    if (pathname !== "/") {
      router.push("/");
      return;
    }
    closeDetail(true);
  };

  const userDisplayFirstName = user
    ? user.name.trim().split(/\s+/).slice(-1)[0] || user.name
    : "";

  return (
    <header id="navbar" className={`nav${isSolid ? " is-solid" : ""}`}>
      <div className="nav-left">
        <button
          type="button"
          className="nav-logo clickable"
          onClick={handleLogoClick}
          aria-label="Krung Travel Trang chủ"
        >
          Krung Travel
        </button>

        <span className="nav-divider" aria-hidden="true" />

        <button
          type="button"
          className="nav-visitors clickable"
          onClick={handleVisitorsClick}
        >
          <span>Khách Tham Quan</span>
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>

      <nav className="nav-center" aria-label="Điều hướng chính">
        <button
          type="button"
          className="nav-link clickable"
          onClick={() => scrollToSection("stays")}
        >
          Khách Sạn
        </button>
        <button
          type="button"
          className="nav-link clickable"
          onClick={handleDestinationsClick}
        >
          Vé Máy Bay
        </button>
        <button
          type="button"
          className="nav-link clickable"
          onClick={() => scrollToSection("journal")}
        >
          Combo
        </button>
      </nav>

      <div className="nav-right" ref={dropdownWrapRef}>
        <button
          type="button"
          className="nav-host clickable"
          onClick={() => openConsultModal("Đăng ký Đối tác Khách sạn Krung Travel")}
        >
          Hợp Tác Khách Sạn
        </button>

        <button
          type="button"
          className="nav-globe clickable"
          onClick={toggleCurrency}
          aria-label="Chuyển đổi đơn vị tiền tệ"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span>{currency === "USD" ? "USD" : "VNĐ"}</span>
        </button>

        <button
          type="button"
          className="nav-pill clickable"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-label="Menu tài khoản và lịch trình"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="3" y1="7" x2="21" y2="7" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="17" x2="21" y2="17" />
          </svg>

          {user && <span className="nav-user-badge">{userDisplayFirstName}</span>}

          <span className="nav-avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
            </svg>
          </span>

          {bookings.length > 0 && (
            <span className="nav-notif-dot" aria-label={`${bookings.length} yêu cầu đang lưu`}>
              {bookings.length}
            </span>
          )}
        </button>

        {menuOpen && (
          <div className="nav-dropdown" role="menu">
            {user ? (
              <>
                <div className="nav-drop-header">
                  <div className="nav-drop-name">{user.name}</div>
                  <div className="nav-drop-sub">{user.email}</div>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  className="nav-drop-item clickable"
                  onClick={() => {
                    setMenuOpen(false);
                    setPlannerOpen(true);
                  }}
                >
                  <span>Đặt chỗ &amp; Vé của tôi</span>
                  {bookings.length > 0 && (
                    <span className="nav-drop-badge">{bookings.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="nav-drop-item clickable"
                  onClick={() => {
                    setMenuOpen(false);
                    openConsultModal("Tư vấn Vé máy bay & Combo Khách sạn");
                  }}
                >
                  <span>Tư vấn Combo Bay + Phòng</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="nav-drop-item clickable"
                  onClick={() => {
                    setMenuOpen(false);
                    openConsultModal("Hỗ trợ đặt vé & phòng Krung Travel");
                  }}
                >
                  <span>Hỗ Trợ 24/7</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="nav-drop-item nav-drop-item--accent clickable"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                >
                  <span>Đăng xuất</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  role="menuitem"
                  className="nav-drop-item nav-drop-item--accent clickable"
                  onClick={() => {
                    setMenuOpen(false);
                    openAuthModal("login");
                  }}
                >
                  <span>Đăng nhập / Đăng ký</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="nav-drop-item clickable"
                  onClick={() => {
                    setMenuOpen(false);
                    setPlannerOpen(true);
                  }}
                >
                  <span>Đặt chỗ &amp; Vé của tôi</span>
                  {bookings.length > 0 && (
                    <span className="nav-drop-badge">{bookings.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="nav-drop-item clickable"
                  onClick={() => {
                    setMenuOpen(false);
                    openConsultModal("Tư vấn Vé máy bay & Combo Khách sạn");
                  }}
                >
                  <span>Tư vấn Combo Bay + Phòng</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="nav-drop-item clickable"
                  onClick={() => {
                    setMenuOpen(false);
                    openConsultModal("Hỗ trợ đặt vé & phòng Krung Travel");
                  }}
                >
                  <span>Hỗ Trợ 24/7</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
