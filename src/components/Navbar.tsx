"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Heart, Menu } from "lucide-react";
import { useKrung } from "@/context/KrungContext";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { settings, isDetailOpen, closeDetail, likedIds, openConsultModal } = useKrung();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > window.innerHeight * 0.3);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const outside = (e: PointerEvent) => {
      if (!dropdownWrapRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", esc);
    };
  }, [menuOpen]);
  const close = () => {
    setMenuOpen(false);
    if (isDetailOpen) closeDetail(false);
  };
  function scrollToSection(id: string) {
    close();
    if (pathname !== "/") {
      router.push("/#" + id);
      return;
    }
    setTimeout(
      () => document.getElementById(id)?.scrollIntoView({ behavior: "auto", block: "start" }),
      isDetailOpen ? 80 : 0,
    );
  }
  const solid = isScrolled || isDetailOpen || pathname !== "/";
  return (
    <header id="navbar" className={"nav" + (solid ? " is-solid" : "")}>
      <div className="nav-left">
        <button
          className="nav-logo clickable"
          onClick={() => {
            close();
            if (pathname !== "/") router.push("/");
            else closeDetail(true);
          }}
          aria-label={settings.brandName + " Trang chủ"}
        >
          {settings.brandName}
        </button>
        <span className="nav-divider" aria-hidden />
        <Link href="/#journal" className="nav-visitors clickable" onClick={close}>
          <span>{settings.heroIntroLabel || "Cẩm Nang Bangkok"}</span>
        </Link>
      </div>
      <nav className="nav-center" aria-label="Điều hướng chính">
        <button className="nav-link clickable" onClick={() => scrollToSection("destinations")}>
          Điểm Đến
        </button>
        <button className="nav-link clickable" onClick={() => scrollToSection("journal")}>
          Cẩm Nang
        </button>
        <button className="nav-link clickable" onClick={() => scrollToSection("experiences")}>
          Trải Nghiệm
        </button>
      </nav>
      <div className="nav-right" ref={dropdownWrapRef}>
        <Link href="/hanh-trinh" className="nav-host clickable" onClick={close}>
          Hành Trình
        </Link>
        <button
          className="nav-globe clickable"
          onClick={() => openConsultModal("Tư vấn & gợi ý hành trình Bangkok")}
          aria-label="Liên hệ tư vấn lịch trình"
        >
          <Compass size={15} />
          <span>Tư Vấn</span>
        </button>
        <button
          className="nav-pill clickable"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label="Menu điều hướng & hành trình"
        >
          <Menu size={15} />
          <span className="nav-avatar" aria-hidden>
            <Heart size={12} fill="currentColor" />
          </span>
          {likedIds.length > 0 && (
            <span className="nav-notif-dot" aria-label={likedIds.length + " điểm đến đã lưu"}>
              {likedIds.length}
            </span>
          )}
        </button>
        {menuOpen && (
          <div className="nav-dropdown">
            <div className="nav-drop-header">
              <div className="nav-drop-name">{settings.brandName}</div>
              <div className="nav-drop-sub">Cẩm nang &amp; Khám phá Bangkok</div>
            </div>
            <Link className="nav-drop-item clickable" href="/hanh-trinh" onClick={close}>
              <span>Hành trình đã lưu</span>
              {likedIds.length > 0 && <span className="nav-drop-badge">{likedIds.length}</span>}
            </Link>
            <Link className="nav-drop-item clickable" href="/ban-do" onClick={close}>
              Bản đồ Bangkok
            </Link>
            <button
              className="nav-drop-item clickable"
              onClick={() => scrollToSection("destinations")}
            >
              Điểm đến
            </button>
            <button className="nav-drop-item clickable" onClick={() => scrollToSection("journal")}>
              Bài viết &amp; Cẩm nang
            </button>
            <button
              className="nav-drop-item clickable"
              onClick={() => scrollToSection("experiences")}
            >
              Trải nghiệm
            </button>
            <button
              className="nav-drop-item nav-drop-item--accent clickable"
              onClick={() => {
                setMenuOpen(false);
                openConsultModal("Liên hệ hợp tác quảng bá điểm đến");
              }}
            >
              Liên hệ &amp; Hợp tác
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
