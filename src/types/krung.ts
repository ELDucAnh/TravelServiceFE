export interface StayProperty {
  id: number;
  name: string;
  area: string;
  districtKey: "riverside" | "silom" | "sukhumvit" | "bangna";
  category: string;
  priceUsd: number;
  priceLabel: string;
  rating: string;
  reviewsCount: number;
  photo700: string;
  photo1400: string;
  tagline: string;
  about: string;
  highlights: string[];
}

export interface HeroSlide {
  index: number;
  titleLines: string[];
  titleVariant: "1" | "2" | "3";
  photoUrl: string;
  photoPosition: string;
  captionTitle: string;
  captionDesc: string;
  thumbLabel: string;
}

export interface TravelPost {
  id: string;
  badge: string;
  duration: string;
  title: string;
  subtitle: string;
  coverUrl: string;
  author: string;
  authorAvatar: string;
  priceEstimate: string;
  relatedStayId: number;
  highlights: string[];
  itinerary: { day: string; title: string; detail: string }[];
}

export interface ExperienceItem {
  id: string;
  title: string;
  duration: string;
  priceUsd: number;
  area: string;
  imageUrl: string;
  description: string;
}

export interface UserAccount {
  name: string;
  email: string;
  phone: string;
  joinedAt: string;
}

export interface BookingRequest {
  id: string;
  type: "stay" | "post" | "experience" | "consult";
  title: string;
  subtitle: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  note: string;
  createdAt: string;
  status: "Đã xác nhận" | "Đang tư vấn";
}

export interface FlightSourceRect {
  left: number;
  top: number;
  width: number;
  height: number;
}
