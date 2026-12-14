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
import {
  AppNotification,
  AsiaDestination,
  ComboPackage,
  ComboRegistration,
  MockUser,
  RegistrationStatus,
} from "@/types/combo";

const STORAGE_KEY = "krung_combo_cms_v1";
const SESSION_USER_KEY = "krung_combo_user_id_v1";

interface CmsPersistedState {
  destinations: AsiaDestination[];
  combos: ComboPackage[];
  users: MockUser[];
  savedByUser: Record<string, string[]>;
  registrations: ComboRegistration[];
  notifications: AppNotification[];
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

  // Registration centered popup
  regModalCombo: ComboPackage | null;
  regModalDate: string;
  openRegModal: (combo: ComboPackage, initialDate?: string) => void;
  closeRegModal: () => void;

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

  // Customer actions (Save & Submit only)
  toggleSaveCombo: (comboId: string) => void;
  isComboSaved: (comboId: string) => boolean;
  submitRegistration: (input: SubmitRegistrationInput) => ComboRegistration;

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
};

const ComboCmsContext = createContext<ComboCmsContextValue | null>(null);

export function ComboCmsProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<CmsPersistedState>(DEFAULT_PERSISTED);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currency, setCurrency] = useState<"VND" | "USD">("VND");
  const [regModalCombo, setRegModalCombo] = useState<ComboPackage | null>(null);
  const [regModalDate, setRegModalDate] = useState<string>("");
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

  const activeSaveKey = currentUser?.id || "guest";
  const savedComboIds = useMemo(
    () => state.savedByUser[activeSaveKey] || [],
    [state.savedByUser, activeSaveKey]
  );

  const myRegistrations = useMemo(() => {
    if (!currentUser) return [];
    return state.registrations.filter(
      (r) =>
        r.userId === currentUser.id ||
        r.email.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [state.registrations, currentUser]);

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
        // Merge guest saved combos into the new account
        const guestSaved = prev.savedByUser.guest || [];
        return {
          ...prev,
          users: [newUser, ...prev.users],
          savedByUser: {
            ...prev.savedByUser,
            [newUser.id]: guestSaved,
          },
          // Link any prior registrations matching this email
          registrations: prev.registrations.map((r) =>
            r.email.toLowerCase() === cleanEmail && !r.userId ? { ...r, userId: newUser.id } : r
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
        regModalCombo,
        regModalDate,
        openRegModal,
        closeRegModal,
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
