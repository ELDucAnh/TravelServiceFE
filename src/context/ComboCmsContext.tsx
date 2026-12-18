"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  SEED_ASIA_DESTINATIONS,
  SEED_COMBOS,
  SEED_NOTIFICATIONS,
  SEED_REGISTRATIONS,
  SEED_USERS,
  formatVnd,
} from "@/data/asiaCombos";
import { SEED_FLIGHTS, SEED_FLIGHT_BOOKINGS } from "@/data/flightsData";
import { SEED_CONTACT_INQUIRIES, SEED_INFO_ARTICLES } from "@/data/infoData";
import {
  AppNotification,
  AsiaDestination,
  ComboPackage,
  ComboRegistration,
  MockUser,
  RegistrationStatus,
} from "@/types/combo";
import {
  CabinClass,
  FlightBooking,
  FlightBookingStatus,
  FlightItem,
} from "@/types/flight";
import {
  ContactInquiry,
  ContactInquiryStatus,
  InfoArticle,
} from "@/types/info";

const STORAGE_KEY = "krung_combo_cms_v1";
const SESSION_USER_KEY = "krung_combo_user_id_v1";

interface CmsPersistedState {
  destinations: AsiaDestination[];
  combos: ComboPackage[];
  users: MockUser[];
  savedByUser: Record<string, string[]>;
  registrations: ComboRegistration[];
  notifications: AppNotification[];
  flights: FlightItem[];
  savedFlightsByUser: Record<string, string[]>;
  flightBookings: FlightBooking[];
  infoArticles: InfoArticle[];
  contactInquiries: ContactInquiry[];
}

export interface FlightModalOptions {
  cabinClass?: CabinClass;
  departDate?: string;
  returnDate?: string;
  adults?: number;
  children?: number;
}

export interface SubmitFlightBookingInput {
  flight: FlightItem;
  cabinClass: CabinClass;
  departDate: string;
  returnDate?: string;
  fullName: string;
  phone: string;
  email: string;
  passportNumber?: string;
  adults: number;
  children: number;
  infants: number;
  extraBaggage: string;
  seatPreference: string;
  mealPreference: string;
  note: string;
}

export interface SubmitContactInquiryInput {
  fullName: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
}

export interface SubmitRegistrationInput {
  combo: ComboPackage;
  fullName: string;
  phone: string;
  email: string;
  pickupCity: string;
  departureDate: string;
  adults: number;
  children: number;
  infants: number;
  roomPref: string;
  dietaryNote: string;
  note: string;
  organizationName?: string;
  budgetPerPax?: string;
  miceNeeds?: string;
}

interface ComboCmsContextValue {
  hydrated: boolean;
  destinations: AsiaDestination[];
  combos: ComboPackage[];
  publishedCombos: ComboPackage[];
  users: MockUser[];
  currentUser: MockUser | null;
  savedComboIds: string[];
  registrations: ComboRegistration[];
  myRegistrations: ComboRegistration[];
  notifications: AppNotification[];
  myNotifications: AppNotification[];
  unreadCount: number;
  adminUnreadCount: number;
  currency: "VND" | "USD";
  toggleCurrency: () => void;
  formatMoney: (vnd: number) => string;

  // Flight & Info state
  flights: FlightItem[];
  publishedFlights: FlightItem[];
  savedFlightIds: string[];
  flightBookings: FlightBooking[];
  myFlightBookings: FlightBooking[];
  infoArticles: InfoArticle[];
  publishedInfoArticles: InfoArticle[];
  contactInquiries: ContactInquiry[];
  myContactInquiries: ContactInquiry[];

  // Registration centered popup
  regModalCombo: ComboPackage | null;
  regModalDate: string;
  openRegModal: (combo: ComboPackage, initialDate?: string) => void;
  closeRegModal: () => void;

  // Flight Booking centered popup
  flightModalItem: FlightItem | null;
  flightModalOptions: FlightModalOptions;
  openFlightModal: (flight: FlightItem, options?: FlightModalOptions) => void;
  closeFlightModal: () => void;

  // Toast
  toastMsg: string | null;
  notifyToast: (msg: string) => void;

  // Auth
  loginWithCredentials: (email: string, password: string) => { ok: boolean; error?: string; user?: MockUser };
  loginWithGoogle: (roleHint?: "CUSTOMER" | "ADMIN") => MockUser;
  registerAccount: (payload: { name: string; email: string; phone: string; password: string }) => {
    ok: boolean;
    error?: string;
    user?: MockUser;
  };
  logout: () => void;
  updateProfile: (payload: { name: string; phone: string; newPassword?: string }) => void;

  // Customer actions (Save & Submit)
  toggleSaveCombo: (comboId: string) => void;
  isComboSaved: (comboId: string) => boolean;
  submitRegistration: (input: SubmitRegistrationInput) => ComboRegistration;
  toggleSaveFlight: (flightId: string) => void;
  isFlightSaved: (flightId: string) => boolean;
  submitFlightBooking: (input: SubmitFlightBookingInput) => FlightBooking;
  submitContactInquiry: (input: SubmitContactInquiryInput) => ContactInquiry;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (scope: "customer" | "admin") => void;

  // Admin CRUD
  createCombo: (combo: Omit<ComboPackage, "id">) => ComboPackage;
  updateCombo: (id: string, patch: Partial<ComboPackage>) => void;
  deleteCombo: (id: string) => void;
  createDestination: (dest: Omit<AsiaDestination, "id">) => AsiaDestination;
  updateDestination: (id: string, patch: Partial<AsiaDestination>) => void;
  deleteDestination: (id: string) => void;
  updateRegistrationStatus: (id: string, status: RegistrationStatus, adminNote: string) => void;
  updateUserRole: (userId: string, role: "CUSTOMER" | "ADMIN") => void;
  createFlight: (flight: Omit<FlightItem, "id">) => FlightItem;
  updateFlight: (id: string, patch: Partial<FlightItem>) => void;
  deleteFlight: (id: string) => void;
  updateFlightBookingStatus: (id: string, status: FlightBookingStatus, adminNote: string) => void;
  createInfoArticle: (article: Omit<InfoArticle, "id">) => InfoArticle;
  updateInfoArticle: (id: string, patch: Partial<InfoArticle>) => void;
  deleteInfoArticle: (id: string) => void;
  updateContactInquiryStatus: (id: string, status: ContactInquiryStatus, adminReply: string) => void;
  deleteContactInquiry: (id: string) => void;
  resetDemoData: () => void;
}

const DEFAULT_PERSISTED: CmsPersistedState = {
  destinations: SEED_ASIA_DESTINATIONS,
  combos: SEED_COMBOS,
  users: SEED_USERS,
  savedByUser: {
    "user-cust-1": ["combo-bkk-heritage", "combo-bali-honeymoon"],
    guest: [],
  },
  registrations: SEED_REGISTRATIONS,
  notifications: SEED_NOTIFICATIONS,
  flights: SEED_FLIGHTS,
  savedFlightsByUser: {
    "user-cust-1": ["fl-vn-sgn-bkk", "fl-nh-sgn-nrt"],
    guest: [],
  },
  flightBookings: SEED_FLIGHT_BOOKINGS,
  infoArticles: SEED_INFO_ARTICLES,
  contactInquiries: SEED_CONTACT_INQUIRIES,
};

const ComboCmsContext = createContext<ComboCmsContextValue | null>(null);

export function ComboCmsProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<CmsPersistedState>(DEFAULT_PERSISTED);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currency, setCurrency] = useState<"VND" | "USD">("VND");
  const [regModalCombo, setRegModalCombo] = useState<ComboPackage | null>(null);
  const [regModalDate, setRegModalDate] = useState<string>("");
  const [flightModalItem, setFlightModalItem] = useState<FlightItem | null>(null);
  const [flightModalOptions, setFlightModalOptions] = useState<FlightModalOptions>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notifyToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3500);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Hydrate from localStorage + listen to cross-tab storage changes
  useEffect(() => {
    const loadFromStorage = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<CmsPersistedState>;
          setState({
            destinations: Array.isArray(parsed.destinations) ? parsed.destinations : SEED_ASIA_DESTINATIONS,
            combos: Array.isArray(parsed.combos) ? parsed.combos : SEED_COMBOS,
            users: Array.isArray(parsed.users) ? parsed.users : SEED_USERS,
            savedByUser: parsed.savedByUser || DEFAULT_PERSISTED.savedByUser,
            registrations: Array.isArray(parsed.registrations) ? parsed.registrations : SEED_REGISTRATIONS,
            notifications: Array.isArray(parsed.notifications) ? parsed.notifications : SEED_NOTIFICATIONS,
            flights: Array.isArray(parsed.flights) ? parsed.flights : SEED_FLIGHTS,
            savedFlightsByUser: parsed.savedFlightsByUser || DEFAULT_PERSISTED.savedFlightsByUser,
            flightBookings: Array.isArray(parsed.flightBookings) ? parsed.flightBookings : SEED_FLIGHT_BOOKINGS,
            infoArticles: Array.isArray(parsed.infoArticles) ? parsed.infoArticles : SEED_INFO_ARTICLES,
            contactInquiries: Array.isArray(parsed.contactInquiries) ? parsed.contactInquiries : SEED_CONTACT_INQUIRIES,
          });
        }
        const uid = localStorage.getItem(SESSION_USER_KEY);
        setCurrentUserId(uid || null);
      } catch {
        // Ignore storage error
      }
      setHydrated(true);
    };

    loadFromStorage();

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === SESSION_USER_KEY) {
        loadFromStorage();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persistState = useCallback((updater: (prev: CmsPersistedState) => CmsPersistedState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota exceeded
      }
      return next;
    });
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) || null,
    [state.users, currentUserId]
  );

  const publishedCombos = useMemo(
    () => state.combos.filter((c) => c.published),
    [state.combos]
  );

  const publishedFlights = useMemo(
    () => state.flights.filter((f) => f.published),
    [state.flights]
  );

  const publishedInfoArticles = useMemo(
    () => state.infoArticles.filter((a) => a.published),
    [state.infoArticles]
  );

  const activeSaveKey = currentUser?.id || "guest";
  const savedComboIds = useMemo(
    () => state.savedByUser[activeSaveKey] || [],
    [state.savedByUser, activeSaveKey]
  );

  const savedFlightIds = useMemo(
    () => state.savedFlightsByUser[activeSaveKey] || [],
    [state.savedFlightsByUser, activeSaveKey]
  );

  const myRegistrations = useMemo(() => {
    if (!currentUser) return [];
    return state.registrations.filter(
      (r) =>
        r.userId === currentUser.id ||
        r.email.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [state.registrations, currentUser]);

  const myFlightBookings = useMemo(() => {
    if (!currentUser) return [];
    return state.flightBookings.filter(
      (b) =>
        b.userId === currentUser.id ||
        b.email.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [state.flightBookings, currentUser]);

  const myContactInquiries = useMemo(() => {
    if (!currentUser) return [];
    return state.contactInquiries.filter(
      (c) =>
        c.userId === currentUser.id ||
        c.email.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [state.contactInquiries, currentUser]);

  const myNotifications = useMemo(() => {
    return state.notifications.filter((n) => {
      if (n.userId === "all") return true;
      if (currentUser && n.userId === currentUser.id) return true;
      return false;
    });
  }, [state.notifications, currentUser]);

  const unreadCount = useMemo(
    () => myNotifications.filter((n) => !n.read).length,
    [myNotifications]
  );

  const adminUnreadCount = useMemo(
    () => state.notifications.filter((n) => n.userId === "admin" && !n.read).length,
    [state.notifications]
  );

  const toggleCurrency = useCallback(() => {
    setCurrency((prev) => {
      const next = prev === "VND" ? "USD" : "VND";
      notifyToast(next === "USD" ? "Đã chuyển hiển thị giá sang USD ($)" : "Đã chuyển hiển thị giá sang VNĐ (₫)");
      return next;
    });
  }, [notifyToast]);

  const formatMoney = useCallback(
    (vnd: number) => {
      if (currency === "VND") return formatVnd(vnd);
      const usd = Math.round(vnd / 25400);
      return `$${usd.toLocaleString("en-US")}`;
    },
    [currency]
  );

  const openRegModal = useCallback((combo: ComboPackage, initialDate = "") => {
    setRegModalCombo(combo);
    setRegModalDate(initialDate || combo.departures[0]?.startDate || "");
  }, []);

  const closeRegModal = useCallback(() => {
    setRegModalCombo(null);
    setRegModalDate("");
  }, []);

  const openFlightModal = useCallback((flight: FlightItem, options: FlightModalOptions = {}) => {
    setFlightModalItem(flight);
    setFlightModalOptions({
      cabinClass: options.cabinClass || "ECONOMY",
      departDate: options.departDate || flight.departureDates[0] || "2026-12-24",
      returnDate: options.returnDate || "",
      adults: options.adults || 1,
      children: options.children || 0,
    });
  }, []);

  const closeFlightModal = useCallback(() => {
    setFlightModalItem(null);
    setFlightModalOptions({});
  }, []);

  const setSessionUser = useCallback((uid: string | null) => {
    setCurrentUserId(uid);
    try {
      if (uid) localStorage.setItem(SESSION_USER_KEY, uid);
      else localStorage.removeItem(SESSION_USER_KEY);
    } catch {}
  }, []);

  const loginWithCredentials = useCallback(
    (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      const matched = state.users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.password === password
      );
      if (!matched) {
        return { ok: false, error: "Email hoặc mật khẩu chưa chính xác." };
      }
      setSessionUser(matched.id);
      notifyToast(`Chào mừng ${matched.name} đã đăng nhập!`);
      return { ok: true, user: matched };
    },
    [state.users, setSessionUser, notifyToast]
  );

  const loginWithGoogle = useCallback(
    (roleHint: "CUSTOMER" | "ADMIN" = "CUSTOMER") => {
      if (roleHint === "ADMIN") {
        const adminUser = state.users.find((u) => u.role === "ADMIN") || state.users[1];
        setSessionUser(adminUser.id);
        notifyToast(`Đã đăng nhập Google (Admin): ${adminUser.name}`);
        return adminUser;
      }

      const googleEmail = "google.guest@krungtravel.vn";
      let existing = state.users.find((u) => u.email === googleEmail);
      if (!existing) {
        existing = {
          id: `user-gg-${Date.now()}`,
          name: "Lê Thảo Nhi (Google)",
          email: googleEmail,
          phone: "0909 777 888",
          password: "",
          avatar: SEED_USERS[0].avatar,
          provider: "google",
          role: "CUSTOMER",
          createdAt: new Date().toISOString(),
        };
        persistState((prev) => ({
          ...prev,
          users: [existing!, ...prev.users],
        }));
      }
      setSessionUser(existing.id);
      notifyToast(`Đã đăng nhập nhanh với Google: ${existing.name}`);
      return existing;
    },
    [state.users, persistState, setSessionUser, notifyToast]
  );

  const registerAccount = useCallback(
    (payload: { name: string; email: string; phone: string; password: string }) => {
      const cleanEmail = payload.email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: "Email này đã được đăng ký trước đó." };
      }
      const newUser: MockUser = {
        id: `user-${Date.now()}`,
        name: payload.name.trim(),
        email: cleanEmail,
        phone: payload.phone.trim(),
        password: payload.password,
        avatar: SEED_USERS[0].avatar,
        provider: "credentials",
        role: "CUSTOMER",
        createdAt: new Date().toISOString(),
      };
      persistState((prev) => {
        // Merge guest saved combos & flights into the new account
        const guestSaved = prev.savedByUser.guest || [];
        const guestSavedFlights = prev.savedFlightsByUser.guest || [];
        return {
          ...prev,
          users: [newUser, ...prev.users],
          savedByUser: {
            ...prev.savedByUser,
            [newUser.id]: guestSaved,
          },
          savedFlightsByUser: {
            ...prev.savedFlightsByUser,
            [newUser.id]: guestSavedFlights,
          },
          // Link any prior registrations, flight bookings & contact inquiries matching this email
          registrations: prev.registrations.map((r) =>
            r.email.toLowerCase() === cleanEmail && !r.userId ? { ...r, userId: newUser.id } : r
          ),
          flightBookings: prev.flightBookings.map((b) =>
            b.email.toLowerCase() === cleanEmail && !b.userId ? { ...b, userId: newUser.id } : b
          ),
          contactInquiries: prev.contactInquiries.map((inq) =>
            inq.email.toLowerCase() === cleanEmail && !inq.userId ? { ...inq, userId: newUser.id } : inq
          ),
        };
      });
      setSessionUser(newUser.id);
      notifyToast(`Tạo tài khoản thành công cho ${newUser.name}!`);
      return { ok: true, user: newUser };
    },
    [state.users, persistState, setSessionUser, notifyToast]
  );

  const logout = useCallback(() => {
    setSessionUser(null);
    notifyToast("Bạn đã đăng xuất khỏi tài khoản.");
  }, [setSessionUser, notifyToast]);

  const updateProfile = useCallback(
    (payload: { name: string; phone: string; newPassword?: string }) => {
      if (!currentUser) return;
      persistState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                name: payload.name.trim() || u.name,
                phone: payload.phone.trim() || u.phone,
                password: payload.newPassword?.trim() ? payload.newPassword.trim() : u.password,
              }
            : u
        ),
      }));
      notifyToast("Đã cập nhật hồ sơ cá nhân!");
    },
    [currentUser, persistState, notifyToast]
  );

  const toggleSaveCombo = useCallback(
    (comboId: string) => {
      const key = currentUser?.id || "guest";
      let nowSaved = false;
      persistState((prev) => {
        const list = prev.savedByUser[key] || [];
        const exists = list.includes(comboId);
        nowSaved = !exists;
        const nextList = exists ? list.filter((id) => id !== comboId) : [comboId, ...list];
        return {
          ...prev,
          savedByUser: {
            ...prev.savedByUser,
            [key]: nextList,
          },
        };
      });
      notifyToast(
        nowSaved
          ? "Đã lưu combo vào danh sách yêu thích của bạn."
          : "Đã bỏ combo khỏi danh sách đã lưu."
      );
    },
    [currentUser, persistState, notifyToast]
  );

  const isComboSaved = useCallback(
    (comboId: string) => savedComboIds.includes(comboId),
    [savedComboIds]
  );

  const toggleSaveFlight = useCallback(
    (flightId: string) => {
      const key = currentUser?.id || "guest";
      let nowSaved = false;
      persistState((prev) => {
        const list = prev.savedFlightsByUser[key] || [];
        const exists = list.includes(flightId);
        nowSaved = !exists;
        const nextList = exists ? list.filter((id) => id !== flightId) : [flightId, ...list];
        return {
          ...prev,
          savedFlightsByUser: {
            ...prev.savedFlightsByUser,
            [key]: nextList,
          },
        };
      });
      notifyToast(
        nowSaved
          ? "Đã lưu chuyến bay vào mục Chuyến bay của bạn."
          : "Đã bỏ chuyến bay khỏi danh sách đã lưu."
      );
    },
    [currentUser, persistState, notifyToast]
  );

  const isFlightSaved = useCallback(
    (flightId: string) => savedFlightIds.includes(flightId),
    [savedFlightIds]
  );

  const submitFlightBooking = useCallback(
    (input: SubmitFlightBookingInput) => {
      const codeNum = Math.floor(100000 + Math.random() * 899999);
      const pnr = `KTFL-${codeNum}`;
      const baseAdult = input.flight.cabinPrices[input.cabinClass] || input.flight.cabinPrices.ECONOMY;
      const baseChild = Math.round(baseAdult * 0.75);
      const baseInfant = Math.round(baseAdult * 0.1);
      const extraBagFee =
        input.extraBaggage.includes("+15kg")
          ? 450000
          : input.extraBaggage.includes("+20kg")
            ? 650000
            : input.extraBaggage.includes("+30kg")
              ? 950000
              : 0;
      const estimatedTotal =
        input.adults * baseAdult +
        input.children * baseChild +
        input.infants * baseInfant +
        extraBagFee * (input.adults + input.children);
      const nowIso = new Date().toISOString();
      const arrow = input.flight.tripType === "ROUND_TRIP" ? "⇄" : "→";
      const routeLabel = `${input.flight.outbound.departCity} (${input.flight.outbound.departAirport}) ${arrow} ${input.flight.outbound.arriveCity} (${input.flight.outbound.arriveAirport})`;

      const newBooking: FlightBooking = {
        id: `fb-${Date.now()}`,
        pnr,
        userId: currentUser?.id || null,
        flightId: input.flight.id,
        flightCode: input.flight.code,
        airline: input.flight.airline,
        routeLabel,
        tripType: input.flight.tripType,
        cabinClass: input.cabinClass,
        departDate: input.departDate,
        returnDate: input.flight.tripType === "ROUND_TRIP" ? input.returnDate : undefined,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        email: input.email.trim().toLowerCase(),
        passportNumber: input.passportNumber?.trim() || "",
        adults: input.adults,
        children: input.children,
        infants: input.infants,
        extraBaggage: input.extraBaggage,
        seatPreference: input.seatPreference,
        mealPreference: input.mealPreference,
        note: input.note,
        estimatedTotal,
        status: "MOI",
        adminNote: "",
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const adminNotif: AppNotification = {
        id: `notif-adm-fl-${Date.now()}`,
        userId: "admin",
        title: `Đơn giữ chỗ bay mới: ${pnr}`,
        message: `${newBooking.fullName} (${newBooking.adults + newBooking.children} khách) đặt ${newBooking.airline} ${newBooking.routeLabel}.`,
        href: "/admin/don-chuyen-bay",
        read: false,
        createdAt: nowIso,
        kind: "registration",
      };

      const custNotif: AppNotification | null = currentUser
        ? {
            id: `notif-cust-fl-${Date.now()}`,
            userId: currentUser.id,
            title: `Đã tạo mã giữ chỗ bay ${pnr}`,
            message: `Yêu cầu chuyến bay ${newBooking.airline} (${newBooking.routeLabel}) đã gửi tới chuyên viên xuất vé.`,
            href: "/tai-khoan/chuyen-bay",
            read: false,
            createdAt: nowIso,
            kind: "registration",
          }
        : null;

      persistState((prev) => ({
        ...prev,
        flightBookings: [newBooking, ...prev.flightBookings],
        notifications: [
          adminNotif,
          ...(custNotif ? [custNotif] : []),
          ...prev.notifications,
        ],
      }));

      notifyToast(`Đã tạo mã giữ chỗ ${pnr} thành công! Tư vấn viên sẽ liên hệ trong 15 phút.`);
      return newBooking;
    },
    [currentUser, persistState, notifyToast]
  );

  const submitContactInquiry = useCallback(
    (input: SubmitContactInquiryInput) => {
      const codeNum = Math.floor(100000 + Math.random() * 899999);
      const code = `LH-${codeNum}`;
      const nowIso = new Date().toISOString();
      const created: ContactInquiry = {
        id: `inq-${Date.now()}`,
        code,
        userId: currentUser?.id || null,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        email: input.email.trim().toLowerCase(),
        topic: input.topic,
        message: input.message.trim(),
        status: "MOI",
        adminReply: "",
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const adminNotif: AppNotification = {
        id: `notif-adm-inq-${Date.now()}`,
        userId: "admin",
        title: `Tin nhắn tư vấn mới: ${code}`,
        message: `${created.fullName} hỏi về "${created.topic}".`,
        href: "/admin/lien-he",
        read: false,
        createdAt: nowIso,
        kind: "system",
      };

      const custNotif: AppNotification | null = currentUser
        ? {
            id: `notif-cust-inq-${Date.now()}`,
            userId: currentUser.id,
            title: `Đã tiếp nhận yêu cầu ${code}`,
            message: `Krung Travel đã nhận nội dung tư vấn "${created.topic}" và sẽ phản hồi sớm nhất.`,
            href: "/tai-khoan/thong-bao",
            read: false,
            createdAt: nowIso,
            kind: "system",
          }
        : null;

      persistState((prev) => ({
        ...prev,
        contactInquiries: [created, ...prev.contactInquiries],
        notifications: [
          adminNotif,
          ...(custNotif ? [custNotif] : []),
          ...prev.notifications,
        ],
      }));

      notifyToast(`Đã gửi yêu cầu tư vấn ${code} thành công!`);
      return created;
    },
    [currentUser, persistState, notifyToast]
  );

  const submitRegistration = useCallback(
    (input: SubmitRegistrationInput) => {
      const codeNum = Math.floor(100000 + Math.random() * 899999);
      const code = `KT-${codeNum}`;
      const dep = input.combo.departures.find((d) => d.startDate === input.departureDate);
      const adultPrice = dep ? dep.priceAdult : input.combo.priceFrom;
      const childPrice = dep ? dep.priceChild : Math.round(input.combo.priceFrom * 0.8);
      const estimatedTotal = input.adults * adultPrice + input.children * childPrice;
      const nowIso = new Date().toISOString();

      const newReg: ComboRegistration = {
        id: `reg-${Date.now()}`,
        code,
        userId: currentUser?.id || null,
        comboId: input.combo.id,
        comboSlug: input.combo.slug,
        comboTitle: input.combo.title,
        comboType: input.combo.type,
        fullName: input.fullName.trim(),
        phone: input.phone.trim(),
        email: input.email.trim().toLowerCase(),
        pickupCity: input.pickupCity,
        departureDate: input.departureDate,
        adults: input.adults,
        children: input.children,
        infants: input.infants,
        roomPref: input.roomPref,
        dietaryNote: input.dietaryNote,
        note: input.note,
        organizationName: input.organizationName,
        budgetPerPax: input.budgetPerPax,
        miceNeeds: input.miceNeeds,
        estimatedTotal,
        status: "MOI",
        adminNote: "",
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const adminNotif: AppNotification = {
        id: `notif-adm-${Date.now()}`,
        userId: "admin",
        title: `Đơn đăng ký mới: ${code}`,
        message: `${newReg.fullName} (${newReg.adults + newReg.children} khách) vừa đăng ký ${input.combo.title}.`,
        href: `/admin/dang-ky/${code}`,
        read: false,
        createdAt: nowIso,
        kind: "registration",
      };

      const custNotif: AppNotification | null = currentUser
        ? {
            id: `notif-cust-${Date.now()}`,
            userId: currentUser.id,
            title: `Đã gửi đơn đăng ký ${code}`,
            message: `Yêu cầu cho "${input.combo.title}" đã được gửi tới tư vấn viên Krung Travel.`,
            href: `/tai-khoan/dang-ky/${code}`,
            read: false,
            createdAt: nowIso,
            kind: "registration",
          }
        : null;

      persistState((prev) => ({
        ...prev,
        registrations: [newReg, ...prev.registrations],
        notifications: [
          adminNotif,
          ...(custNotif ? [custNotif] : []),
          ...prev.notifications,
        ],
      }));

      notifyToast(`Đã gửi đơn ${code} thành công! Tư vấn viên sẽ sớm liên hệ.`);
      return newReg;
    },
    [currentUser, persistState, notifyToast]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [persistState]
  );

  const markAllNotificationsRead = useCallback(
    (scope: "customer" | "admin") => {
      persistState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => {
          if (scope === "admin" && n.userId === "admin") return { ...n, read: true };
          if (
            scope === "customer" &&
            (n.userId === "all" || (currentUser && n.userId === currentUser.id))
          ) {
            return { ...n, read: true };
          }
          return n;
        }),
      }));
      notifyToast("Đã đánh dấu tất cả thông báo là đã đọc.");
    },
    [currentUser, persistState, notifyToast]
  );

  // Admin CRUD
  const createCombo = useCallback(
    (combo: Omit<ComboPackage, "id">) => {
      const created: ComboPackage = {
        ...combo,
        id: `combo-${Date.now()}`,
      };
      persistState((prev) => ({
        ...prev,
        combos: [created, ...prev.combos],
      }));
      notifyToast(`Đã tạo combo mới: "${created.title}"`);
      return created;
    },
    [persistState, notifyToast]
  );

  const updateCombo = useCallback(
    (id: string, patch: Partial<ComboPackage>) => {
      persistState((prev) => ({
        ...prev,
        combos: prev.combos.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
      notifyToast("Đã cập nhật thông tin combo.");
    },
    [persistState, notifyToast]
  );

  const deleteCombo = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        combos: prev.combos.filter((c) => c.id !== id),
      }));
      notifyToast("Đã xóa combo khỏi hệ thống.");
    },
    [persistState, notifyToast]
  );

  const createDestination = useCallback(
    (dest: Omit<AsiaDestination, "id">) => {
      const created: AsiaDestination = {
        ...dest,
        id: `dest-${Date.now()}`,
      };
      persistState((prev) => ({
        ...prev,
        destinations: [created, ...prev.destinations],
      }));
      notifyToast(`Đã thêm điểm đến ${created.name} (${created.country}).`);
      return created;
    },
    [persistState, notifyToast]
  );

  const updateDestination = useCallback(
    (id: string, patch: Partial<AsiaDestination>) => {
      persistState((prev) => ({
        ...prev,
        destinations: prev.destinations.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      }));
      notifyToast("Đã cập nhật điểm đến.");
    },
    [persistState, notifyToast]
  );

  const deleteDestination = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        destinations: prev.destinations.filter((d) => d.id !== id),
      }));
      notifyToast("Đã xóa điểm đến.");
    },
    [persistState, notifyToast]
  );

  const updateRegistrationStatus = useCallback(
    (id: string, status: RegistrationStatus, adminNote: string) => {
      const nowIso = new Date().toISOString();
      persistState((prev) => {
        const target = prev.registrations.find((r) => r.id === id);
        const updatedRegs = prev.registrations.map((r) =>
          r.id === id ? { ...r, status, adminNote, updatedAt: nowIso } : r
        );
        const statusNotif: AppNotification | null =
          target && target.userId
            ? {
                id: `notif-st-${Date.now()}`,
                userId: target.userId,
                title: `Cập nhật đơn ${target.code}`,
                message: adminNote
                  ? `Admin phản hồi: ${adminNote}`
                  : `Trạng thái đơn của bạn đã được cập nhật.`,
                href: `/tai-khoan/dang-ky/${target.code}`,
                read: false,
                createdAt: nowIso,
                kind: "status",
              }
            : null;
        return {
          ...prev,
          registrations: updatedRegs,
          notifications: statusNotif ? [statusNotif, ...prev.notifications] : prev.notifications,
        };
      });
      notifyToast("Đã cập nhật trạng thái đơn & gửi thông báo tới khách hàng.");
    },
    [persistState, notifyToast]
  );

  const updateUserRole = useCallback(
    (userId: string, role: "CUSTOMER" | "ADMIN") => {
      persistState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
      }));
      notifyToast(`Đã đổi quyền tài khoản sang ${role}.`);
    },
    [persistState, notifyToast]
  );

  // Admin Flights CRUD
  const createFlight = useCallback(
    (flight: Omit<FlightItem, "id">) => {
      const created: FlightItem = {
        ...flight,
        id: `fl-${Date.now()}`,
      };
      persistState((prev) => ({
        ...prev,
        flights: [created, ...prev.flights],
      }));
      notifyToast(`Đã thêm chuyến bay ${created.code} (${created.airline}).`);
      return created;
    },
    [persistState, notifyToast]
  );

  const updateFlight = useCallback(
    (id: string, patch: Partial<FlightItem>) => {
      persistState((prev) => ({
        ...prev,
        flights: prev.flights.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      }));
      notifyToast("Đã cập nhật thông tin chuyến bay.");
    },
    [persistState, notifyToast]
  );

  const deleteFlight = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        flights: prev.flights.filter((f) => f.id !== id),
      }));
      notifyToast("Đã xóa chuyến bay khỏi hệ thống.");
    },
    [persistState, notifyToast]
  );

  const updateFlightBookingStatus = useCallback(
    (id: string, status: FlightBookingStatus, adminNote: string) => {
      const nowIso = new Date().toISOString();
      persistState((prev) => {
        const target = prev.flightBookings.find((b) => b.id === id);
        const updatedBookings = prev.flightBookings.map((b) =>
          b.id === id ? { ...b, status, adminNote, updatedAt: nowIso } : b
        );
        const statusNotif: AppNotification | null =
          target && target.userId
            ? {
                id: `notif-fl-st-${Date.now()}`,
                userId: target.userId,
                title: `Cập nhật chuyến bay ${target.pnr}`,
                message: adminNote
                  ? `Phản hồi xuất vé: ${adminNote}`
                  : `Trạng thái mã giữ chỗ ${target.pnr} đã được cập nhật.`,
                href: "/tai-khoan/chuyen-bay",
                read: false,
                createdAt: nowIso,
                kind: "status",
              }
            : null;
        return {
          ...prev,
          flightBookings: updatedBookings,
          notifications: statusNotif ? [statusNotif, ...prev.notifications] : prev.notifications,
        };
      });
      notifyToast("Đã cập nhật trạng thái đơn chuyến bay & gửi thông báo.");
    },
    [persistState, notifyToast]
  );

  // Admin Info Articles CRUD
  const createInfoArticle = useCallback(
    (article: Omit<InfoArticle, "id">) => {
      const created: InfoArticle = {
        ...article,
        id: `art-${Date.now()}`,
      };
      persistState((prev) => ({
        ...prev,
        infoArticles: [created, ...prev.infoArticles],
      }));
      notifyToast(`Đã xuất bản bài viết "${created.title}".`);
      return created;
    },
    [persistState, notifyToast]
  );

  const updateInfoArticle = useCallback(
    (id: string, patch: Partial<InfoArticle>) => {
      persistState((prev) => ({
        ...prev,
        infoArticles: prev.infoArticles.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
      notifyToast("Đã cập nhật bài viết cẩm nang.");
    },
    [persistState, notifyToast]
  );

  const deleteInfoArticle = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        infoArticles: prev.infoArticles.filter((a) => a.id !== id),
      }));
      notifyToast("Đã xóa bài viết khỏi hệ thống.");
    },
    [persistState, notifyToast]
  );

  // Admin Contact Inquiries
  const updateContactInquiryStatus = useCallback(
    (id: string, status: ContactInquiryStatus, adminReply: string) => {
      const nowIso = new Date().toISOString();
      persistState((prev) => {
        const target = prev.contactInquiries.find((c) => c.id === id);
        const updatedInqs = prev.contactInquiries.map((c) =>
          c.id === id ? { ...c, status, adminReply, updatedAt: nowIso } : c
        );
        const replyNotif: AppNotification | null =
          target && target.userId
            ? {
                id: `notif-inq-st-${Date.now()}`,
                userId: target.userId,
                title: `Phản hồi yêu cầu ${target.code}`,
                message: adminReply
                  ? adminReply
                  : `Yêu cầu tư vấn "${target.topic}" đã được cập nhật trạng thái.`,
                href: "/tai-khoan/thong-bao",
                read: false,
                createdAt: nowIso,
                kind: "status",
              }
            : null;
        return {
          ...prev,
          contactInquiries: updatedInqs,
          notifications: replyNotif ? [replyNotif, ...prev.notifications] : prev.notifications,
        };
      });
      notifyToast("Đã lưu phản hồi & cập nhật trạng thái liên hệ.");
    },
    [persistState, notifyToast]
  );

  const deleteContactInquiry = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        contactInquiries: prev.contactInquiries.filter((c) => c.id !== id),
      }));
      notifyToast("Đã xóa tin nhắn liên hệ.");
    },
    [persistState, notifyToast]
  );

  const resetDemoData = useCallback(() => {
    setState(DEFAULT_PERSISTED);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PERSISTED));
    } catch {}
    notifyToast("Đã khôi phục dữ liệu mẫu mặc định.");
  }, [notifyToast]);

  return (
    <ComboCmsContext.Provider
      value={{
        hydrated,
        destinations: state.destinations,
        combos: state.combos,
        publishedCombos,
        users: state.users,
        currentUser,
        savedComboIds,
        registrations: state.registrations,
        myRegistrations,
        notifications: state.notifications,
        myNotifications,
        unreadCount,
        adminUnreadCount,
        currency,
        toggleCurrency,
        formatMoney,
        flights: state.flights,
        publishedFlights,
        savedFlightIds,
        flightBookings: state.flightBookings,
        myFlightBookings,
        infoArticles: state.infoArticles,
        publishedInfoArticles,
        contactInquiries: state.contactInquiries,
        myContactInquiries,
        regModalCombo,
        regModalDate,
        openRegModal,
        closeRegModal,
        flightModalItem,
        flightModalOptions,
        openFlightModal,
        closeFlightModal,
        toastMsg,
        notifyToast,
        loginWithCredentials,
        loginWithGoogle,
        registerAccount,
        logout,
        updateProfile,
        toggleSaveCombo,
        isComboSaved,
        submitRegistration,
        toggleSaveFlight,
        isFlightSaved,
        submitFlightBooking,
        submitContactInquiry,
        markNotificationRead,
        markAllNotificationsRead,
        createCombo,
        updateCombo,
        deleteCombo,
        createDestination,
        updateDestination,
        deleteDestination,
        updateRegistrationStatus,
        updateUserRole,
        createFlight,
        updateFlight,
        deleteFlight,
        updateFlightBookingStatus,
        createInfoArticle,
        updateInfoArticle,
        deleteInfoArticle,
        updateContactInquiryStatus,
        deleteContactInquiry,
        resetDemoData,
      }}
    >
      {children}
    </ComboCmsContext.Provider>
  );
}

export function useComboCms() {
  const ctx = useContext(ComboCmsContext);
  if (!ctx) throw new Error("useComboCms must be used inside ComboCmsProvider");
  return ctx;
}
