"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AVATARS, STAYS } from "@/data/krungData";
import { BookingRequest, FlightSourceRect, StayProperty, TravelPost, UserAccount } from "@/types/krung";

interface KrungContextValue {
  // Currency & localization helpers
  currency: "USD" | "VND";
  toggleCurrency: () => void;
  formatPrice: (usd: number) => string;

  // Hero slide control
  currentSlide: number;
  setCurrentSlide: (idx: number) => void;
  registerGoToSlide: (fn: (idx: number, fromUser?: boolean) => void) => void;
  requestSlide: (idx: number, fromUser?: boolean) => void;

  // Search bar & filters
  checkInDate: Date | null;
  checkOutDate: Date | null;
  setCheckInDate: (d: Date | null) => void;
  setCheckOutDate: (d: Date | null) => void;
  adultsCount: number;
  childrenCount: number;
  setAdultsCount: React.Dispatch<React.SetStateAction<number>>;
  setChildrenCount: React.Dispatch<React.SetStateAction<number>>;
  districtFilter: string;
  setDistrictFilter: (d: string) => void;
  sortMode: "featured" | "price-asc" | "price-desc";
  setSortMode: (m: "featured" | "price-asc" | "price-desc") => void;

  // Likes, ratings & detail shared-element flight
  likedIds: number[];
  toggleLike: (id: number) => void;
  ratedIds: number[];
  markRated: (id: number) => void;
  activeDetailStay: StayProperty | null;
  isDetailOpen: boolean;
  flightRect: FlightSourceRect | null;
  detailRevealKey: number;
  openDetail: (stay: StayProperty, rect: FlightSourceRect) => void;
  closeDetail: (scrollToTop?: boolean) => void;

  // Auth & bookings / consultation
  user: UserAccount | null;
  login: (email: string, name?: string, phone?: string) => void;
  register: (payload: { name: string; email: string; phone: string }) => void;
  logout: () => void;
  authModalOpen: boolean;
  authMode: "login" | "register";
  openAuthModal: (mode?: "login" | "register") => void;
  closeAuthModal: () => void;

  bookings: BookingRequest[];
  bookedStayIds: number[];
  submitBooking: (payload: Omit<BookingRequest, "id" | "createdAt" | "status">) => BookingRequest;
  removeBooking: (id: string) => void;

  // Post / itinerary consultation modal
  activePost: TravelPost | null;
  openPostModal: (post: TravelPost) => void;
  closePostModal: () => void;

  // Quick consultation modal (for Contact Us / Become a host / Custom trip)
  consultModalOpen: boolean;
  consultSubject: string;
  openConsultModal: (subject?: string) => void;
  closeConsultModal: () => void;

  // Planner / Account drawer
  plannerOpen: boolean;
  setPlannerOpen: (open: boolean) => void;

  // Toast feedback
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const KrungContext = createContext<KrungContextValue | null>(null);

const DEFAULT_BOOKINGS: BookingRequest[] = [
  {
    id: "kr-demo-1",
    type: "post",
    title: "Combo Bay + Khách Sạn 4N3Đ: TP.HCM (SGN) – Bangkok & Riverside Villa",
    subtitle: "Vé khứ hồi + 3 Đêm Phòng · Riverside Teak Villa",
    customerName: "Khách Tham Quan",
    customerPhone: "0909 123 456",
    customerEmail: "guest@krungtravel.vn",
    checkIn: "22 Th12, 2026",
    checkOut: "27 Th12, 2026",
    guests: 2,
    note: "Chuyến bay sáng từ SGN, ưu tiên phòng tầng cao view sông.",
    createdAt: "11/12/2026",
    status: "Đang tư vấn",
  },
];

export function KrungProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [currency, setCurrency] = useState<"USD" | "VND">("USD");
  const [currentSlide, setCurrentSlide] = useState(0);
  const goToSlideRef = useRef<((idx: number, fromUser?: boolean) => void) | null>(null);

  const [checkInDate, setCheckInDate] = useState<Date | null>(null);
  const [checkOutDate, setCheckOutDate] = useState<Date | null>(null);
  const [adultsCount, setAdultsCount] = useState(0);
  const [childrenCount, setChildrenCount] = useState(0);
  const [districtFilter, setDistrictFilter] = useState<string>("all");
  const [sortMode, setSortMode] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [ratedIds, setRatedIds] = useState<number[]>([]);
  const [activeDetailStay, setActiveDetailStay] = useState<StayProperty | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [flightRect, setFlightRect] = useState<FlightSourceRect | null>(null);
  const [detailRevealKey, setDetailRevealKey] = useState(0);

  const [user, setUser] = useState<UserAccount | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  const [bookings, setBookings] = useState<BookingRequest[]>(DEFAULT_BOOKINGS);
  const [bookedStayIds, setBookedStayIds] = useState<number[]>([]);

  const [activePost, setActivePost] = useState<TravelPost | null>(null);
  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [consultSubject, setConsultSubject] = useState("Tư vấn Vé máy bay & Combo Khách sạn Bangkok");

  const setPlannerOpen = useCallback(
    (open: boolean) => {
      if (open) {
        router.push("/dat-cho");
      }
    },
    [router]
  );
  const plannerOpen = false;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate persisted client state
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("krung_user_v1");
      if (savedUser) setUser(JSON.parse(savedUser));
      const savedBookings = localStorage.getItem("krung_bookings_v1");
      if (savedBookings) setBookings(JSON.parse(savedBookings));
      const savedLikes = localStorage.getItem("krung_likes_v1");
      if (savedLikes) setLikedIds(JSON.parse(savedLikes));
      const savedBookedIds = localStorage.getItem("krung_booked_stays_v1");
      if (savedBookedIds) setBookedStayIds(JSON.parse(savedBookedIds));
    } catch {
      // Ignore storage quota / private mode issues
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3600);
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrency((prev) => {
      const next = prev === "USD" ? "VND" : "USD";
      showToast(next === "VND" ? "Đã chuyển hiển thị sang VNĐ" : "Đã chuyển hiển thị sang USD");
      return next;
    });
  }, [showToast]);

  const formatPrice = useCallback(
    (usd: number) => {
      if (currency === "USD") {
        return `$${usd.toLocaleString("en-US")}`;
      }
      const vnd = Math.round((usd * 25400) / 10000) * 10000;
      return `${vnd.toLocaleString("vi-VN")}₫`;
    },
    [currency]
  );

  const registerGoToSlide = useCallback((fn: (idx: number, fromUser?: boolean) => void) => {
    goToSlideRef.current = fn;
  }, []);

  const requestSlide = useCallback((idx: number, fromUser = true) => {
    if (goToSlideRef.current) {
      goToSlideRef.current(idx, fromUser);
    } else {
      setCurrentSlide(idx);
    }
  }, []);

  const toggleLike = useCallback((id: number) => {
    setLikedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem("krung_likes_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const markRated = useCallback(
    (id: number) => {
      setRatedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      showToast("Cảm ơn bạn đã gửi đánh giá 5★ cho Krung Travel!");
    },
    [showToast]
  );

  const openDetail = useCallback((stay: StayProperty, rect: FlightSourceRect) => {
    setActiveDetailStay(stay);
    setFlightRect(rect);
    setDetailRevealKey((k) => k + 1);
    setIsDetailOpen(true);
  }, []);

  const closeDetail = useCallback((scrollToTop = false) => {
    setIsDetailOpen(false);
    setFlightRect(null);
    if (scrollToTop && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const login = useCallback(
    (email: string, name?: string, phone?: string) => {
      const account: UserAccount = {
        name: name?.trim() || email.split("@")[0] || "Khách hàng Krung",
        email: email.trim(),
        phone: phone?.trim() || "0908 886 246",
        joinedAt: "12/2026",
      };
      setUser(account);
      try {
        localStorage.setItem("krung_user_v1", JSON.stringify(account));
      } catch {}
      setAuthModalOpen(false);
      showToast(`Chào mừng ${account.name} đã đăng nhập!`);
    },
    [showToast]
  );

  const register = useCallback(
    (payload: { name: string; email: string; phone: string }) => {
      const account: UserAccount = {
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        joinedAt: "12/2026",
      };
      setUser(account);
      try {
        localStorage.setItem("krung_user_v1", JSON.stringify(account));
      } catch {}
      setAuthModalOpen(false);
      showToast(`Đăng ký tài khoản thành công cho ${account.name}!`);
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem("krung_user_v1");
    } catch {}
    showToast("Bạn đã đăng xuất khỏi tài khoản Krung Travel.");
  }, [showToast]);

  const openAuthModal = useCallback((mode: "login" | "register" = "login") => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const submitBooking = useCallback(
    (payload: Omit<BookingRequest, "id" | "createdAt" | "status">) => {
      const newReq: BookingRequest = {
        ...payload,
        id: `kr-${Date.now().toString(36)}`,
        createdAt: new Date().toLocaleDateString("vi-VN"),
        status: payload.type === "stay" ? "Đã xác nhận" : "Đang tư vấn",
      };
      setBookings((prev) => {
        const next = [newReq, ...prev];
        try {
          localStorage.setItem("krung_bookings_v1", JSON.stringify(next));
        } catch {}
        return next;
      });
      if (payload.type === "stay") {
        const matched = STAYS.find((s) => s.name === payload.title);
        if (matched) {
          setBookedStayIds((prev) => {
            const next = prev.includes(matched.id) ? prev : [...prev, matched.id];
            try {
              localStorage.setItem("krung_booked_stays_v1", JSON.stringify(next));
            } catch {}
            return next;
          });
        }
      }
      showToast(
        payload.type === "stay"
          ? `Đã đặt phòng "${payload.title}" thành công!`
          : `Đã gửi yêu cầu "${payload.title}" về đội ngũ Krung Travel!`
      );
      return newReq;
    },
    [showToast]
  );

  const removeBooking = useCallback(
    (id: string) => {
      setBookings((prev) => {
        const next = prev.filter((b) => b.id !== id);
        try {
          localStorage.setItem("krung_bookings_v1", JSON.stringify(next));
        } catch {}
        return next;
      });
      showToast("Đã hủy yêu cầu khỏi danh sách của bạn.");
    },
    [showToast]
  );

  const openPostModal = useCallback((post: TravelPost) => setActivePost(post), []);
  const closePostModal = useCallback(() => setActivePost(null), []);

  const openConsultModal = useCallback((subject = "Tư vấn Vé máy bay & Combo Khách sạn Bangkok") => {
    setConsultSubject(subject);
    setConsultModalOpen(true);
  }, []);
  const closeConsultModal = useCallback(() => setConsultModalOpen(false), []);

  // Body scroll lock when detail page or modal is open without shifting fixed nav
  useEffect(() => {
    const hasOverlay = isDetailOpen || authModalOpen || Boolean(activePost) || consultModalOpen;
    const navbarEl = document.getElementById("navbar");
    if (hasOverlay) {
      const sw = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (sw > 0) {
        document.body.style.paddingRight = `${sw}px`;
        if (navbarEl) navbarEl.style.paddingRight = `calc(var(--side-pad) + ${sw}px)`;
      }
    } else {
      const timer = setTimeout(() => {
        document.body.style.overflow = "";
        document.body.style.paddingRight = "";
        if (navbarEl) navbarEl.style.paddingRight = "";
      }, 320);
      return () => clearTimeout(timer);
    }
  }, [isDetailOpen, authModalOpen, activePost, consultModalOpen]);

  // Global ESC close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (authModalOpen) setAuthModalOpen(false);
      else if (activePost) setActivePost(null);
      else if (consultModalOpen) setConsultModalOpen(false);
      else if (isDetailOpen) closeDetail(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authModalOpen, activePost, consultModalOpen, isDetailOpen, closeDetail]);

  return (
    <KrungContext.Provider
      value={{
        currency,
        toggleCurrency,
        formatPrice,
        currentSlide,
        setCurrentSlide,
        registerGoToSlide,
        requestSlide,
        checkInDate,
        checkOutDate,
        setCheckInDate,
        setCheckOutDate,
        adultsCount,
        childrenCount,
        setAdultsCount,
        setChildrenCount,
        districtFilter,
        setDistrictFilter,
        sortMode,
        setSortMode,
        likedIds,
        toggleLike,
        ratedIds,
        markRated,
        activeDetailStay,
        isDetailOpen,
        flightRect,
        detailRevealKey,
        openDetail,
        closeDetail,
        user,
        login,
        register,
        logout,
        authModalOpen,
        authMode,
        openAuthModal,
        closeAuthModal,
        bookings,
        bookedStayIds,
        submitBooking,
        removeBooking,
        activePost,
        openPostModal,
        closePostModal,
        consultModalOpen,
        consultSubject,
        openConsultModal,
        closeConsultModal,
        plannerOpen,
        setPlannerOpen,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </KrungContext.Provider>
  );
}

export function useKrung() {
  const ctx = useContext(KrungContext);
  if (!ctx) throw new Error("useKrung must be used inside KrungProvider");
  return ctx;
}

export const HOST_AVATAR = AVATARS[0];
