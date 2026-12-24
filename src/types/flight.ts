import type { BookingProgress } from "./booking";
export type TripType = "ROUND_TRIP" | "ONE_WAY";

export type CabinClass = "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS";

export type FlightBookingStatus = "MOI" | "DA_LIEN_HE" | "DA_XAC_NHAN" | "DA_XUAT_VE" | "HOAN_THANH" | "HUY";

export interface AirportOption {
  code: string;
  city: string;
  country: string;
  airportName: string;
  destinationId?: string;
}

export interface FlightSegment {
  flightNumber: string;
  aircraft: string;
  departAirport: string;
  departCity: string;
  departTime: string; // HH:mm
  arriveAirport: string;
  arriveCity: string;
  arriveTime: string; // HH:mm
  nextDayArrival?: boolean;
  durationMinutes: number;
  terminalDepart?: string;
  terminalArrive?: string;
  layoverAirport?: string;
  layoverCity?: string;
  layoverMinutes?: number;
}

export interface FlightItem {
  id: string;
  code: string;
  airline: string;
  airlineCode: string;
  airlineColor: string;
  destinationId: string;
  tripType: TripType;
  outbound: FlightSegment;
  inbound?: FlightSegment;
  stops: number; // 0 = Bay thẳng, 1 = 1 điểm dừng
  cabinPrices: Record<CabinClass, number>; // VND / người lớn
  originalPrice: number; // VND
  baggageCarryOn: string;
  baggageChecked: string;
  mealIncluded: boolean;
  refundable: boolean;
  changeable: boolean;
  fareRules: string[];
  seatsLeft: number;
  schedules?: { date: string; capacity: number; seatsLeft: number; cabinPrices: Record<CabinClass, number> }[];
  departureDates: string[]; // YYYY-MM-DD
  featured: boolean;
  published: boolean;
  rating: number;
}

export interface FlightBooking extends BookingProgress {
  code: string;
  id: string;
  pnr: string;
  userId: string | null;
  flightId: string;
  flightCode: string;
  airline: string;
  routeLabel: string;
  tripType: TripType;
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
  estimatedTotal: number;
  status: FlightBookingStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export const TRIP_TYPE_META: Record<TripType, { label: string; shortLabel: string }> = {
  ROUND_TRIP: { label: "Khứ hồi", shortLabel: "Khứ hồi" },
  ONE_WAY: { label: "Một chiều", shortLabel: "Một chiều" },
};

export const CABIN_CLASS_META: Record<
  CabinClass,
  { label: string; shortLabel: string; perks: string; badgeBg: string; badgeColor: string }
> = {
  ECONOMY: {
    label: "Phổ thông (Economy)",
    shortLabel: "Phổ thông",
    perks: "Hành lý tiêu chuẩn · Suất ăn nóng đường bay quốc tế",
    badgeBg: "rgba(29, 26, 28, 0.08)",
    badgeColor: "#1d1a1c",
  },
  PREMIUM_ECONOMY: {
    label: "Phổ thông Đặc biệt",
    shortLabel: "Phổ thông ĐB",
    perks: "Ghế rộng hơn 38 inch · Ưu tiên làm thủ tục & 30kg ký gửi",
    badgeBg: "rgba(243, 148, 25, 0.14)",
    badgeColor: "#b86807",
  },
  BUSINESS: {
    label: "Thương gia (Business)",
    shortLabel: "Thương gia",
    perks: "Ghế ngả phẳng 180° · Phòng chờ thương gia · 40kg ký gửi",
    badgeBg: "rgba(35, 155, 102, 0.14)",
    badgeColor: "#197a4f",
  },
};

export const FLIGHT_BOOKING_STATUS_META: Record<
  FlightBookingStatus,
  { label: string; bg: string; color: string }
> = {
  MOI: { label: "Chờ giữ chỗ", bg: "rgba(243, 148, 25, 0.15)", color: "#b56506" },
  DA_LIEN_HE: { label: "Đã liên hệ xác nhận", bg: "rgba(59, 130, 246, 0.14)", color: "#1d4ed8" },
  DA_XAC_NHAN: { label: "Đã xác nhận giữ chỗ", bg: "#e2f6ec", color: "#146743" },
  HOAN_THANH: { label: "Đã hoàn thành", bg: "#dcf5f2", color: "#165f60" },
  DA_XUAT_VE: { label: "Đã xuất vé", bg: "rgba(35, 155, 102, 0.15)", color: "#197a4f" },
  HUY: { label: "Đã huỷ", bg: "rgba(255, 77, 94, 0.14)", color: "#c93b47" },
};
