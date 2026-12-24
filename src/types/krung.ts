export type DistrictKey = "riverside" | "silom" | "sukhumvit" | "bangna" | "oldtown";

export type CategoryKey =
  | "heritage"
  | "cuisine"
  | "lifestyle"
  | "nature";

export interface GalleryPhoto {
  url: string;
  alt: string;
}

export interface MapPoint {
  lat: number;
  lng: number;
  label: string;
}

export interface Destination {
  visit?: (typeof import("@/data/visits").visits)[string];
  point?: MapPoint | null;
  id: number;
  slug: string;
  name: string;
  area: string;
  districtKey: DistrictKey;
  categoryKey: CategoryKey;
  categoryLabel: string;
  bestTime: string;
  durationSuggest: string;
  rating: string;
  reviewsCount: number;
  likesCount: number;
  photo700: string;
  photo1400: string;
  gallery: GalleryPhoto[];
  tagline: string;
  about: string;
  highlights: string[];
  tips: string[];
  featured: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HeroSlide {
  id: number;
  slideOrder: number;
  titleLines: string[];
  titleVariant: "1" | "2" | "3";
  photoUrl: string;
  photoPosition: string;
  captionTitle: string;
  captionDesc: string;
  thumbUrl: string;
  thumbLabel: string;
  isActive: boolean;
  updatedAt: string;
}

export interface ItineraryStep {
  day: string;
  title: string;
  detail: string;
}

export interface TravelArticle {
  id: number;
  slug: string;
  badge: string;
  readTime: string;
  category: string;
  title: string;
  subtitle: string;
  content: string;
  coverUrl: string;
  author: string;
  authorAvatar: string;
  seasonTag: string;
  relatedDestinationId: number | null;
  highlights: string[];
  itinerary: ItineraryStep[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceItem {
  id: number;
  slug: string;
  title: string;
  timing: string;
  tagLabel: string;
  area: string;
  imageUrl: string;
  description: string;
  isPublished: boolean;
  sortOrder: number;
}

export interface TestimonialItem {
  name: string;
  trip: string;
  avatar: string;
  quote: string;
}

export interface SiteSettings {
  brandName: string;
  brandTagline: string;
  heroIntroLabel: string;
  trustEyebrow: string;
  trustTitle: string;
  trustDescription: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
  contactEmail: string;
  contactPhone: string;
  officeAddress: string;
}

export type InquiryType = "itinerary" | "destination" | "partner" | "contact";
export type InquiryStatus = "Mới tiếp nhận" | "Đã phản hồi" | "Đã lưu trữ";

export interface TravelInquiry {
  id: string;
  type: InquiryType;
  title: string;
  subtitle: string;
  visitorName: string;
  visitorPhone: string;
  visitorEmail: string;
  travelPeriod: string;
  groupSize: number;
  note: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface AdminSessionUser {
  id: number;
  username: string;
  displayName: string;
}

export interface PublicSiteContent {
  heroSlides: HeroSlide[];
  destinations: Destination[];
  articles: TravelArticle[];
  experiences: ExperienceItem[];
  settings: SiteSettings;
}

export interface FlightSourceRect {
  left: number;
  top: number;
  width: number;
  height: number;
}
