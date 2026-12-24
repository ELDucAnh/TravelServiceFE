export type InfoCategory = "HANH_LY" | "VISA" | "CHINH_SACH" | "CAM_NANG" | "SAN_BAY";

export type FaqCategory = "CHUNG" | "CHUYEN_BAY" | "HANH_LY" | "VISA" | "COMBO" | "CHINH_SACH";

export type ContactInquiryStatus = "MOI" | "DANG_XU_LY" | "DA_PHAN_HOI";

export interface AirlineBaggageRule {
  id: string;
  airline: string;
  airlineCode: string;
  color: string;
  carryOn: string;
  checkedEconomy: string;
  checkedBusiness: string;
  checkInOnline: string;
  counterCloseBefore: string;
  specialNotes: string;
}

export interface VisaRequirement {
  id: string;
  country: string;
  cities: string;
  slug: string;
  visaRequired: boolean;
  visaSummary: string;
  maxStay: string;
  processingTime: string;
  passportValidity: string;
  feeEstimate: string;
  documents: string[];
  entryNotes: string;
}

export interface PolicyItem {
  id: string;
  code: string;
  title: string;
  summary: string;
  highlights: string[];
  details: string[];
}

export interface InfoArticle {
  id: string;
  slug: string;
  title: string;
  category: InfoCategory;
  excerpt: string;
  content: string[];
  coverImage: string;
  author: string;
  readMinutes: number;
  updatedAt: string;
  tags: string[];
  featured: boolean;
  published: boolean;
}

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export interface ContactInquiry {
  id: string;
  code: string;
  userId: string | null;
  fullName: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
  status: ContactInquiryStatus;
  adminReply: string;
  createdAt: string;
  updatedAt: string;
}

export const INFO_CATEGORY_META: Record<
  InfoCategory,
  { label: string; shortLabel: string; bg: string; color: string }
> = {
  HANH_LY: {
    label: "Hành lý & Thủ tục bay",
    shortLabel: "Hành lý",
    bg: "rgba(243, 148, 25, 0.14)",
    color: "#b86807",
  },
  VISA: {
    label: "Visa & Nhập cảnh",
    shortLabel: "Visa",
    bg: "rgba(59, 130, 246, 0.14)",
    color: "#1d4ed8",
  },
  CHINH_SACH: {
    label: "Chính sách & Bảo hiểm",
    shortLabel: "Chính sách",
    bg: "rgba(35, 155, 102, 0.14)",
    color: "#197a4f",
  },
  CAM_NANG: {
    label: "Cẩm nang Châu Á",
    shortLabel: "Cẩm nang",
    bg: "rgba(255, 77, 94, 0.14)",
    color: "#c72d3d",
  },
  SAN_BAY: {
    label: "Sân bay & Đưa đón",
    shortLabel: "Sân bay",
    bg: "rgba(29, 26, 28, 0.08)",
    color: "#1d1a1c",
  },
};

export const FAQ_CATEGORY_META: Record<FaqCategory, { label: string }> = {
  CHUNG: { label: "Thông tin chung" },
  CHUYEN_BAY: { label: "Bay & Hành lý Combo" },
  HANH_LY: { label: "Hành lý & Check-in" },
  VISA: { label: "Visa & Nhập cảnh" },
  COMBO: { label: "Combo trọn gói" },
  CHINH_SACH: { label: "Đổi trả & Bảo hiểm" },
};

export const CONTACT_STATUS_META: Record<
  ContactInquiryStatus,
  { label: string; bg: string; color: string }
> = {
  MOI: { label: "Mới tiếp nhận", bg: "rgba(243, 148, 25, 0.15)", color: "#b56506" },
  DANG_XU_LY: { label: "Đang xử lý", bg: "rgba(59, 130, 246, 0.14)", color: "#1d4ed8" },
  DA_PHAN_HOI: { label: "Đã phản hồi", bg: "rgba(35, 155, 102, 0.15)", color: "#197a4f" },
};
