import type { BookingProgress } from "./booking";
export type ComboType = "CA_NHAN" | "GIA_DINH" | "DOAN" | "HONEYMOON" | "CAO_CAP";

export type RegistrationStatus = "MOI" | "DA_LIEN_HE" | "DA_XAC_NHAN" | "HOAN_THANH" | "HUY";

export interface AsiaDestination {
  id: string;
  slug: string;
  name: string;
  country: string;
  tagline: string;
  description: string;
  heroImage: string;
  bestSeason: string;
  featured: boolean;
}

export interface ComboDeparture {
  id: string;
  startDate: string; // YYYY-MM-DD
  seatsLeft: number;
  capacity?: number;
  priceAdult: number; // VND
  priceChild: number; // VND
}

export interface ComboHotel {
  name: string;
  stars: number;
  area: string;
  image: string;
  note: string;
  mapUrl?: string;
}

export interface ComboItineraryDay {
  day: string;
  title: string;
  detail: string;
  meals: string;
  image?: string;
  highlights?: string[];
}

export interface ComboPackage {
  id: string;
  slug: string;
  title: string;
  destinationId: string;
  type: ComboType;
  days: number;
  nights: number;
  priceFrom: number; // VND
  originalPrice: number; // VND
  coverImage: string;
  gallery: string[];
  summary: string;
  includes: string[];
  excludes: string[];
  itinerary: ComboItineraryDay[];
  hotels: ComboHotel[];
  flightInfo: string;
  departureCities: string[];
  minPax: number;
  maxPax: number;
  rating: number;
  reviewsCount: number;
  featured: boolean;
  published: boolean;
  departures: ComboDeparture[];
}

export interface CmsUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  provider: "credentials" | "google" | null;
  role: "CUSTOMER" | "STAFF" | "ADMIN";
  createdAt: string;
}

export interface ComboRegistration extends BookingProgress {
  id: string;
  code: string;
  userId: string | null;
  comboId: string;
  comboSlug: string;
  comboTitle: string;
  comboType: ComboType;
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
  estimatedTotal: number;
  status: RegistrationStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string; // "all" | "admin" | specific userId
  title: string;
  message: string;
  href: string;
  read: boolean;
  createdAt: string;
  kind: "registration" | "status" | "promo" | "system";
}

export const COMBO_TYPE_META: Record<
  ComboType,
  { label: string; shortLabel: string; desc: string; badgeBg: string; badgeColor: string }
> = {
  CA_NHAN: {
    label: "Cá nhân & Cặp đôi",
    shortLabel: "Cá nhân",
    desc: "Lịch trình linh hoạt, ghép nhóm nhỏ 2–8 khách, trải nghiệm bản địa chọn lọc.",
    badgeBg: "rgba(29, 26, 28, 0.08)",
    badgeColor: "#1d1a1c",
  },
  GIA_DINH: {
    label: "Gia đình",
    shortLabel: "Gia đình",
    desc: "Nhịp đi thư thả, phòng thông nhau, xe đưa đón tận nơi phù hợp cả trẻ nhỏ và ông bà.",
    badgeBg: "rgba(243, 148, 25, 0.14)",
    badgeColor: "#b86807",
  },
  DOAN: {
    label: "Theo đoàn & Doanh nghiệp",
    shortLabel: "Theo đoàn",
    desc: "Thiết kế riêng cho công ty, team building, gala dinner và hội nghị MICE từ 10+ khách.",
    badgeBg: "rgba(35, 155, 102, 0.13)",
    badgeColor: "#1a7a4f",
  },
  HONEYMOON: {
    label: "Trăng mật",
    shortLabel: "Trăng mật",
    desc: "Resort ven biển hoặc biệt thự riêng tư, bữa tối nến và đưa đón VIP cho hai người.",
    badgeBg: "rgba(255, 77, 94, 0.14)",
    badgeColor: "#c72d3d",
  },
  CAO_CAP: {
    label: "Nghỉ dưỡng Cao cấp",
    shortLabel: "Cao cấp",
    desc: "Vé hạng thương gia / ưu tiên, khách sạn 5★ di sản và hướng dẫn viên riêng.",
    badgeBg: "rgba(92, 81, 86, 0.14)",
    badgeColor: "#3e3639",
  },
};

export const REGISTRATION_STATUS_META: Record<
  RegistrationStatus,
  { label: string; bg: string; color: string }
> = {
  MOI: { label: "Mới tiếp nhận", bg: "rgba(243, 148, 25, 0.15)", color: "#b56506" },
  DA_LIEN_HE: { label: "Đã liên hệ tư vấn", bg: "rgba(59, 130, 246, 0.14)", color: "#1d4ed8" },
  HOAN_THANH: { label: "Đã hoàn thành", bg: "#dcf5f2", color: "#165f60" },
  DA_XAC_NHAN: { label: "Đã xác nhận giữ chỗ", bg: "rgba(35, 155, 102, 0.15)", color: "#197a4f" },
  HUY: { label: "Đã huỷ", bg: "rgba(255, 77, 94, 0.14)", color: "#c93b47" },
};
