"use client";

import { Feedback, type Notice, type NoticeKind } from "@/components/Feedback";
import { defaults, discover, type Filters, type SortMode } from "@/lib/places";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Destination,
  ExperienceItem,
  FlightSourceRect,
  HeroSlide,
  PublicSiteContent,
  SiteSettings,
  TravelArticle,
  TravelInquiry,
} from "@/types/krung";

export type Consultation = {
  type: TravelInquiry["type"];
  plan?: string;
  period?: string;
  people?: number;
};
type Receipt = Pick<TravelInquiry, "id" | "title" | "status" | "createdAt"> & {
  unavailable?: boolean;
};
function receipt({ id, title, status, createdAt }: TravelInquiry): Receipt {
  return { id, title, status, createdAt };
}

interface KrungContextValue {
  // Dynamic CMS data
  heroSlides: HeroSlide[];
  destinations: Destination[];
  articles: TravelArticle[];
  experiences: ExperienceItem[];
  settings: SiteSettings;
  refreshContent: () => Promise<void>;

  // Discovery search & filters
  districtFilter: string;
  setDistrictFilter: (d: string) => void;
  categoryFilter: string;
  setCategoryFilter: (c: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortMode: SortMode;
  setSortMode: (mode: SortMode) => void;
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  discovery: ReturnType<typeof discover>;

  // Visitor wishlist (saved itinerary), likes & ratings (persisted to SQLite + localStorage)
  likedIds: number[];
  toggleLike: (id: number) => Promise<void>;
  scores: Record<number, number>;
  syncScore: (id: number, score: number | null) => void;
  markRated: (id: number, score: number) => Promise<void>;

  // Shared-element Destination detail overlay
  activeDetailDestination: Destination | null;
  isDetailOpen: boolean;
  flightRect: FlightSourceRect | null;
  detailRevealKey: number;
  openDetail: (dest: Destination, rect: FlightSourceRect) => void;
  closeDetail: (scrollToTop?: boolean) => void;

  // Article preview modal
  activeArticle: TravelArticle | null;
  openArticleModal: (article: TravelArticle) => void;
  closeArticleModal: () => void;

  // Inquiry / consultation modal & submitted list
  inquiries: Receipt[];
  consultation: Consultation;
  refreshStatus: () => Promise<boolean>;
  submitInquiry: (payload: {
    type: "itinerary" | "destination" | "partner" | "contact";
    title: string;
    subtitle: string;
    visitorName: string;
    visitorPhone: string;
    visitorEmail: string;
    travelPeriod: string;
    groupSize: number;
    note: string;
  }) => Promise<TravelInquiry | null>;
  removeLocalInquiry: (id: string) => void;

  consultModalOpen: boolean;
  consultSubject: string;
  openConsultModal: (subject?: string, data?: Consultation) => void;
  closeConsultModal: () => void;

  // Toast feedback
  showToast: (msg: string, kind?: NoticeKind) => void;
}

const KrungContext = createContext<KrungContextValue | null>(null);

export function KrungProvider({
  children,
  initialContent,
}: {
  children: React.ReactNode;
  initialContent: PublicSiteContent;
}) {
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(initialContent.heroSlides);
  const [destinations, setDestinations] = useState<Destination[]>(initialContent.destinations);
  const [articles, setArticles] = useState<TravelArticle[]>(initialContent.articles);
  const [experiences, setExperiences] = useState<ExperienceItem[]>(initialContent.experiences);
  const [settings, setSettings] = useState<SiteSettings>(initialContent.settings);

  useEffect(() => {
    setHeroSlides(initialContent.heroSlides);
    setDestinations(initialContent.destinations);
    setArticles(initialContent.articles);
    setExperiences(initialContent.experiences);
    setSettings(initialContent.settings);
  }, [initialContent]);

  const [districtFilter, setDistrictFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [filters, setFilters] = useState<Filters>(defaults);

  const [likedIds, setLikedIds] = useState<number[]>([]);
  const discovery = React.useMemo(
    () =>
      discover(
        destinations,
        likedIds,
        searchQuery,
        districtFilter,
        categoryFilter,
        filters,
        sortMode,
      ),
    [destinations, likedIds, searchQuery, districtFilter, categoryFilter, filters, sortMode],
  );
  const [scores, setScores] = useState<Record<number, number>>({});
  const syncScore = useCallback((id: number, score: number | null) => {
    setScores((prev) => {
      if ((prev[id] ?? null) === score) return prev;
      const next = { ...prev };
      if (score == null) delete next[id];
      else next[id] = score;
      return next;
    });
  }, []);
  const [consultation, setConsultation] = useState<Consultation>({ type: "contact" });
  const [inquiries, setInquiries] = useState<Receipt[]>([]);

  const [activeDetailDestination, setActiveDetailDestination] = useState<Destination | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [flightRect, setFlightRect] = useState<FlightSourceRect | null>(null);
  const [detailRevealKey, setDetailRevealKey] = useState(0);

  const [activeArticle, setActiveArticle] = useState<TravelArticle | null>(null);
  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [consultSubject, setConsultSubject] = useState("Gợi ý lịch trình khám phá Bangkok");

  const [notice, setNotice] = useState<Notice | null>(null);

  const [hydrated, setHydrated] = useState(false);
  // Hydrate personal visitor wishlist & submitted inquiry log from localStorage
  useEffect(() => {
    try {
      const savedLikes = localStorage.getItem("krung_saved_dests_v2");
      if (savedLikes) {
        const ids: unknown = JSON.parse(savedLikes);
        if (Array.isArray(ids)) setLikedIds(ids.filter((id) => Number.isInteger(id)));
      }
      const savedInq = localStorage.getItem("krung_my_inquiries_v2");
      if (savedInq) {
        const receipts = (JSON.parse(savedInq) as TravelInquiry[])
          .filter((row) => typeof row?.id === "string" && typeof row.title === "string")
          .map(receipt);
        setInquiries(receipts);
      }
    } catch {
      // Storage is optional for anonymous visitors.
    } finally {
      setHydrated(true);
    }
  }, []);

  const showToast = useCallback((message: string, kind: NoticeKind = "success") => {
    setNotice({ message, kind });
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.kind === "error" ? 6500 : 3600);
    return () => clearTimeout(timer);
  }, [notice]);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch("/api/content", { cache: "no-store" });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as PublicSiteContent;
      setHeroSlides(data.heroSlides);
      setDestinations(data.destinations);
      setArticles(data.articles);
      setExperiences(data.experiences);
      setSettings(data.settings);
    } catch {
      showToast("Chưa tải được dữ liệu mới. Đang hiển thị bản gần nhất.", "error");
    }
  }, [showToast]);

  const pending = useRef(new Set<number>());
  const engage = useCallback(
    async (id: number, action: "like" | "unlike" | "rate", score?: number) => {
      if (!navigator.onLine) {
        showToast("Chưa thể lưu thay đổi. Hãy thử lại khi có mạng.", "error");
        return;
      }
      if (pending.current.has(id)) return;
      pending.current.add(id);
      try {
        const res = await fetch(`/api/destinations/${id}/engage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, score }),
        });
        if (!res.ok) throw new Error();
        const { item } = (await res.json()) as { item: Destination };
        setDestinations((prev) => prev.map((d) => (d.id === id ? item : d)));
        if (score) {
          setScores((prev) => ({ ...prev, [id]: score }));
          showToast(`Đã ghi nhận đánh giá ${score} sao.`);
        } else {
          setLikedIds((prev) =>
            action === "like" ? [...new Set([...prev, id])] : prev.filter((v) => v !== id),
          );
          showToast(action === "like" ? "Đã lưu vào Hành trình." : "Đã bỏ lưu điểm đến.");
        }
      } catch {
        showToast("Chưa lưu được thay đổi. Vui lòng thử lại.", "error");
      } finally {
        pending.current.delete(id);
      }
    },
    [showToast],
  );

  const toggleLike = (id: number) => engage(id, likedIds.includes(id) ? "unlike" : "like");
  const markRated = (id: number, score: number) => engage(id, "rate", score);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("krung_saved_dests_v2", JSON.stringify(likedIds));
    } catch {
      showToast("Trình duyệt không lưu được dữ liệu cá nhân.", "error");
    }
  }, [hydrated, likedIds, showToast]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("krung_my_inquiries_v2", JSON.stringify(inquiries));
    } catch {
      if (inquiries.length)
        showToast("Không thể lưu lịch sử tư vấn trên trình duyệt này.", "error");
    }
  }, [inquiries, hydrated, showToast]);

  const receiptIds = inquiries
    .map((i) => i.id)
    .filter((id) => /^[a-f0-9-]{36}$/.test(id))
    .join(",");
  const refreshStatus = useCallback(async () => {
    if (!receiptIds) return true;
    try {
      const ids = receiptIds.split(",");
      const updated = new Map<string, TravelInquiry["status"]>();
      for (let n = 0; n < ids.length; n += 100) {
        const res = await fetch("/api/inquiries/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: ids.slice(n, n + 100) }),
        });
        if (!res.ok) return false;
        const { items } = (await res.json()) as { items: Pick<Receipt, "id" | "status">[] };
        for (const row of items) updated.set(row.id, row.status);
      }
      setInquiries((prev) =>
        prev.map((i) =>
          ids.includes(i.id)
            ? { ...i, status: updated.get(i.id) ?? i.status, unavailable: !updated.has(i.id) }
            : i,
        ),
      );
      return true;
    } catch {
      return false;
    }
  }, [receiptIds]);

  const openDetail = useCallback((dest: Destination, rect: FlightSourceRect) => {
    setActiveDetailDestination(dest);
    setFlightRect(rect);
    setDetailRevealKey((k) => k + 1);
    setIsDetailOpen(true);
  }, []);

  const closeDetail = useCallback((scrollToTop = false) => {
    setIsDetailOpen(false);
    setFlightRect(null);
    if (scrollToTop && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  const openArticleModal = useCallback((article: TravelArticle) => setActiveArticle(article), []);
  const closeArticleModal = useCallback(() => setActiveArticle(null), []);

  const openConsultModal = useCallback(
    (subject = "Gợi ý lịch trình khám phá Bangkok", data?: Consultation) => {
      setConsultation(
        data ?? { type: subject.toLowerCase().includes("hợp tác") ? "partner" : "contact" },
      );
      setConsultSubject(subject);
      setConsultModalOpen(true);
    },
    [],
  );
  const closeConsultModal = useCallback(() => setConsultModalOpen(false), []);

  const submitInquiry = useCallback(
    async (payload: {
      type: "itinerary" | "destination" | "partner" | "contact";
      title: string;
      subtitle: string;
      visitorName: string;
      visitorPhone: string;
      visitorEmail: string;
      travelPeriod: string;
      groupSize: number;
      note: string;
    }) => {
      try {
        const res = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => null)) as { error?: string } | null;
          showToast(err?.error || "Không thể gửi yêu cầu. Vui lòng thử lại.", "error");
          return null;
        }
        const data = (await res.json()) as { item: TravelInquiry };
        setInquiries((prev) => [receipt(data.item), ...prev]);
        showToast("Đã gửi yêu cầu tư vấn. Bạn có thể xem trạng thái trong Hành trình.");
        return data.item;
      } catch {
        showToast("Lỗi kết nối máy chủ. Vui lòng thử lại sau.", "error");
        return null;
      }
    },
    [showToast],
  );

  const removeLocalInquiry = useCallback(
    (id: string) => {
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      showToast("Đã xóa khỏi nhật ký cá nhân.");
    },
    [showToast],
  );

  // The root owns the scrollbar because html has overflow-x: clip.
  const hasOverlay = isDetailOpen || Boolean(activeArticle) || consultModalOpen;
  useEffect(() => {
    if (!hasOverlay) return;
    const navbarEl = document.getElementById("navbar");
    const root = document.documentElement;
    const sw = window.innerWidth - root.clientWidth;
    root.style.overflowY = "hidden";
    if (sw > 0) {
      document.body.style.paddingRight = `${sw}px`;
      if (navbarEl)
        navbarEl.style.paddingRight = `calc(${getComputedStyle(navbarEl).paddingRight} + ${sw}px)`;
    }
    return () => {
      root.style.overflowY = "";
      document.body.style.paddingRight = "";
      if (navbarEl) navbarEl.style.paddingRight = "";
    };
  }, [hasOverlay]);

  // Keep keyboard focus in the current dialog and restore it on close.
  useEffect(() => {
    if (!consultModalOpen && !activeArticle && !isDetailOpen) return;
    const dialog = document.querySelector<HTMLElement>(
      consultModalOpen
        ? ".consult-panel"
        : activeArticle
          ? "#journal .modal-backdrop"
          : "#detailPage",
    );
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    const controls = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          "a[href],button:not(:disabled),input,textarea,select,summary,[tabindex='0']",
        ),
      ).filter((n) => n.getClientRects().length);
    const first = dialog.querySelector<HTMLElement>("input") ?? controls()[0];
    first?.focus({ preventScroll: true });
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || document.querySelector("dialog[open]")) return;
      const list = controls();
      const end = list[list.length - 1];
      if (!list.length) return;
      if (
        !dialog.contains(document.activeElement) ||
        (e.shiftKey && document.activeElement === list[0]) ||
        (!e.shiftKey && document.activeElement === end)
      ) {
        e.preventDefault();
        (e.shiftKey ? end : list[0]).focus();
      }
    };
    window.addEventListener("keydown", trap);
    return () => {
      window.removeEventListener("keydown", trap);
      previous?.focus({ preventScroll: true });
    };
  }, [consultModalOpen, activeArticle, isDetailOpen]);

  // Global ESC close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      if (consultModalOpen) setConsultModalOpen(false);
      else if (activeArticle) setActiveArticle(null);
      else if (isDetailOpen) closeDetail(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeArticle, consultModalOpen, isDetailOpen, closeDetail]);

  return (
    <KrungContext.Provider
      value={{
        heroSlides,
        destinations,
        articles,
        experiences,
        settings,
        refreshContent,
        districtFilter,
        setDistrictFilter,
        categoryFilter,
        setCategoryFilter,
        searchQuery,
        setSearchQuery,
        filters,
        setFilters,
        discovery,
        sortMode,
        setSortMode,
        likedIds,
        toggleLike,
        scores,
        syncScore,
        consultation,
        refreshStatus,
        markRated,
        activeDetailDestination,
        isDetailOpen,
        flightRect,
        detailRevealKey,
        openDetail,
        closeDetail,
        activeArticle,
        openArticleModal,
        closeArticleModal,
        inquiries,
        submitInquiry,
        removeLocalInquiry,
        consultModalOpen,
        consultSubject,
        openConsultModal,
        closeConsultModal,
        showToast,
      }}
    >
      {children}
      <Feedback notice={notice} dismiss={() => setNotice(null)} announce={showToast} />
    </KrungContext.Provider>
  );
}

export function useKrung() {
  const ctx = useContext(KrungContext);
  if (!ctx) throw new Error("useKrung must be used inside KrungProvider");
  return ctx;
}
