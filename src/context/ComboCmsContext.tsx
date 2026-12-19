"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  formatVnd,
} from "@/data/asiaCombos";
import { accountAction, listenForTabChanges, sessionChanged } from "@/lib/account";
import { scheduledFlight, vietnamDay } from "@/lib/booking";
import { useWorkspace, sendTravel } from "./Workspace";
import { contentChanged } from "@/lib/account";
import type { SiteContent } from "@/lib/cms/content";
import { useRouter } from "next/navigation";
import {
  AppNotification,
  AsiaDestination,
  ComboPackage,
  ComboRegistration,
  CmsUser,

} from "@/types/combo";
import {
  CabinClass,
  FlightBooking,

  FlightItem,
} from "@/types/flight";
import {
  ContactInquiry,
  ContactInquiryStatus,
  InfoArticle,
} from "@/types/info";

type Guests = {adults:number; children:number; infants:number};
export interface FlightModalOptions {
  cabinClass?: CabinClass;
  departDate?: string;
  returnDate?: string;
  adults?: number;
  children?: number;
}

export interface SubmitFlightBookingInput {
  requestId:string;
  quotedTotal:number;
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
  requestId:string;
  quotedTotal:number;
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
  users: CmsUser[];
  currentUser: CmsUser | null;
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
  regGuests?: Guests;
  openRegModal: (combo: ComboPackage, initialDate?: string, guests?: Guests) => void;
  closeRegModal: () => void;

  // Flight Booking centered popup
  flightModalItem: FlightItem | null;
  flightModalOptions: FlightModalOptions;
  openFlightModal: (flight: FlightItem, options?: FlightModalOptions) => void;
  closeFlightModal: () => void;

  // Toast
  toastMsg: string | null;
  notifyToast: (msg: string) => void;

  logout: () => Promise<void>;

  // Customer actions (Save & Submit)
  toggleSaveCombo: (comboId: string) => void;
  isComboSaved: (comboId: string) => boolean;
  submitRegistration: (input: SubmitRegistrationInput) => Promise<ComboRegistration>;
  toggleSaveFlight: (flightId: string) => void;
  isFlightSaved: (flightId: string) => boolean;
  submitFlightBooking: (input: SubmitFlightBookingInput) => Promise<FlightBooking>;
  submitContactInquiry: (input: SubmitContactInquiryInput) => Promise<ContactInquiry>;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (scope: "customer" | "admin") => void;

  // Admin CRUD
  createCombo: (combo: Omit<ComboPackage, "id">) => Promise<boolean>;
  updateCombo: (id: string, patch: Partial<ComboPackage>) => Promise<boolean>;
  deleteCombo: (id: string) => Promise<boolean>;

  createFlight: (flight: Omit<FlightItem, "id">) => Promise<boolean>;
  updateFlight: (id: string, patch: Partial<FlightItem>) => Promise<boolean>;
  deleteFlight: (id: string) => Promise<boolean>;

  updateContactInquiryStatus: (id: string, status: ContactInquiryStatus, adminReply: string) => Promise<boolean>;
  deleteContactInquiry: (id: string) => Promise<boolean>;
}

const ComboCmsContext = createContext<ComboCmsContextValue | null>(null);

export function ComboCmsProvider({ children, currentUser, content }: {
  children: React.ReactNode; currentUser: CmsUser | null; content: SiteContent;
}) {
  const router = useRouter();
  useEffect(() => listenForTabChanges(() => router.refresh()), [router]);
  const destinations = useMemo(() => content.destinations.filter((d) => d.published), [content.destinations]);
  const visibleCities = useMemo(() => new Set(destinations.map((d) => d.id)), [destinations]);
  const { data: state, ready: hydrated, refresh } = useWorkspace();
  const [users, setUsers] = useState<CmsUser[]>([]);
  const [currency, setCurrency] = useState<"VND" | "USD">("VND");
  const [regModalCombo, setRegModalCombo] = useState<ComboPackage | null>(null);
  const [regGuests,setRegGuests] = useState<Guests>();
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

  useEffect(() => {
    if (currentUser?.role !== "ADMIN" && currentUser?.role !== "STAFF") return;
    const controller = new AbortController();
    fetch("/api/admin/users", { signal: controller.signal, cache: "no-store" })
      .then((res) => res.ok ? res.json() : Promise.reject())
      .then(({ users }) => setUsers(users))
      .catch(() => {
        if (!controller.signal.aborted) notifyToast("Không tải được danh sách tài khoản.");
      });
    return () => controller.abort();
  }, [currentUser, notifyToast]);

  const publishedCombos = useMemo(
    () => content.combos.filter((c) => c.published && visibleCities.has(c.destinationId))
      .map((c) => ({ ...c, departures:c.departures.filter((d) => d.startDate >= vietnamDay() && d.seatsLeft >= c.minPax) })),
    [content.combos, visibleCities]
  );

  const publishedFlights = useMemo(
    () => content.flights.filter((f) => f.published && visibleCities.has(f.destinationId))
      .flatMap(f=>scheduledFlight(f)),
    [content.flights, visibleCities]
  );

  const publishedInfoArticles = useMemo(
    () => content.articles.filter((a) => a.published),
    [content.articles]
  );

  const { savedComboIds, savedFlightIds } = state;
  const myRegistrations = useMemo(() => {
    return state.registrations.filter(
      (r) =>
        r.userId === (currentUser?.id ?? null)
    );
  }, [state.registrations, currentUser]);

  const myFlightBookings = useMemo(() => {
    return state.flightBookings.filter(
      (b) =>
        b.userId === (currentUser?.id ?? null)
    );
  }, [state.flightBookings, currentUser]);

  const myContactInquiries = useMemo(() => {
    return state.contactInquiries.filter(
      (c) =>
        c.userId === (currentUser?.id ?? null)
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

  const openRegModal = useCallback((combo: ComboPackage, initialDate = "", guests?: Guests) => {
    const available=publishedCombos.find(c=>c.id===combo.id);
    const day=available?.departures.find(d=>!initialDate || d.startDate===initialDate);
    if(!available || !day){ notifyToast("Combo chưa có lịch phù hợp hoặc đã hết chỗ."); return; }
    setRegGuests(guests);
    setRegModalCombo(available);
    setRegModalDate(day.startDate);
  }, [publishedCombos,notifyToast]);

  const closeRegModal = useCallback(() => {
    setRegModalCombo(null);
    setRegModalDate("");
  }, []);

  const openFlightModal = useCallback((flight: FlightItem, options: FlightModalOptions = {}) => {
    const available=publishedFlights.find(f=>f.id===flight.id);
    if(!available || options.departDate && !available.departureDates.includes(options.departDate)){
      notifyToast("Chuyến bay không còn chỗ vào ngày này. Hãy chọn lịch khác."); return;
    }
    setFlightModalItem(available);
    setFlightModalOptions({
      cabinClass: options.cabinClass || "ECONOMY",
      departDate: options.departDate || available.departureDates[0] || "",
      returnDate: options.returnDate || "",
      adults: options.adults || 1,
      children: options.children || 0,
    });
  }, [publishedFlights,notifyToast]);

  const closeFlightModal = useCallback(() => {
    setFlightModalItem(null);
    setFlightModalOptions({});
  }, []);

  const logout = useCallback(async () => {
    const result = await accountAction("logout");
    if (result.error) notifyToast(result.error);
    else sessionChanged("/");
  }, [notifyToast]);

  async function submit<T>(body:object):Promise<T>{
    const item=await sendTravel<T>(body);
    await refresh();
    return item;
  }
  async function mutate(body:object,admin=false) {
    try {
      await sendTravel(body,admin);
      await refresh();
      if(admin){router.refresh();contentChanged();}
      notifyToast("Đã lưu thay đổi.");
      return true;
    } catch (e) {
      notifyToast(e instanceof Error ? e.message : "Không lưu được thay đổi.");
      return false;
    }
  }
  const isComboSaved=(id:string)=>savedComboIds.includes(id);
  const isFlightSaved=(id:string)=>savedFlightIds.includes(id);
  const toggleSaveCombo=(combo:string)=>mutate({op:"favorite",input:{combo,saved:!isComboSaved(combo)}});
  const toggleSaveFlight=(flight:string)=>mutate({op:"favorite",input:{flight,saved:!isFlightSaved(flight)}});
  const submitRegistration=({combo,...form}:SubmitRegistrationInput)=>submit<ComboRegistration>({
    op:"combo",input:{...form,comboId:combo.id,agreed:true},
  });
  const submitFlightBooking=({flight,...form}:SubmitFlightBookingInput)=>submit<FlightBooking>({
    op:"flight",input:{...form,flightId:flight.id,agreed:true},
  });
  const submitContactInquiry=(input:SubmitContactInquiryInput)=>submit<ContactInquiry>({op:"inquiry",input});
  const markNotificationRead=(id:string)=>mutate({op:"read",id});
  const markAllNotificationsRead=(scope:string)=>mutate({op:"read",admin:scope==="admin"});
  const createCombo=(input:Omit<ComboPackage,"id">)=>mutate({op:"combo",input},true);
  const createFlight=(input:Omit<FlightItem,"id">)=>mutate({op:"flight",input},true);
  const updateCombo=(id:string,input:Partial<ComboPackage>)=>mutate({
    op:"title" in input?"combo":"toggle",table:"combos",id,input,
  },true);
  const updateFlight=(id:string,input:Partial<FlightItem>)=>mutate({
    op:"airline" in input?"flight":"toggle",table:"flights",id,input,
  },true);
  const deleteCombo=(id:string)=>mutate({op:"delete",id,table:"combos"},true);
  const deleteFlight=async(id:string)=>window.confirm("Xóa chuyến bay này?") && mutate({op:"delete",id,table:"flights"},true);


  const updateContactInquiryStatus=(id:string,status:ContactInquiryStatus,note:string)=>mutate({op:"reply",id,status,note},true);
  const deleteContactInquiry=async(id:string)=>window.confirm("Xóa yêu cầu tư vấn này?") && mutate({op:"delete",id,table:"inquiries"},true);

  return (
    <ComboCmsContext.Provider
      value={{
        hydrated,
        destinations,
        combos: content.combos,
        publishedCombos,
        users,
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
        flights: content.flights,
        publishedFlights,
        savedFlightIds,
        flightBookings: state.flightBookings,
        myFlightBookings,
        infoArticles: content.articles,
        publishedInfoArticles,
        contactInquiries: state.contactInquiries,
        myContactInquiries,
        regModalCombo,
        regModalDate, regGuests,
        openRegModal,
        closeRegModal,
        flightModalItem,
        flightModalOptions,
        openFlightModal,
        closeFlightModal,
        toastMsg,
        notifyToast,
        logout,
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

        createFlight,
        updateFlight,
        deleteFlight,

        updateContactInquiryStatus,
        deleteContactInquiry,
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
