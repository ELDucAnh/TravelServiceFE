import { visits } from "@/data/visits";
import type { Destination, MapPoint } from "@/types/krung";

export const startPoints: Record<string, MapPoint> = {
  "song-chao-phraya-khlong-san": { lat: 13.73046, lng: 100.50761, label: "Ga Khlong San" },
  "vuon-nhiet-doi-thonburi": { lat: 13.72109, lng: 100.49531, label: "BTS Wongwian Yai" },
  "duong-chan-troi-sathorn": { lat: 13.7238, lng: 100.52933, label: "BTS Chong Nonsi" },
  "pho-dem-silom-lumpini": { lat: 13.72851, lng: 100.53413, label: "BTS Sala Daeng" },
  "pho-co-bang-rak-charoen-krung": { lat: 13.71882, lng: 100.51411, label: "BTS Saphan Taksin" },
  "pho-ca-phe-thonglor-sukhumvit": { lat: 13.72424, lng: 100.57856, label: "BTS Thong Lo" },
  "dai-lo-nghe-thuat-charoen-krung": {
    lat: 13.72742,
    lng: 100.51556,
    label: "Bưu điện trung tâm Bang Rak",
  },
  "oc-dao-xanh-bang-kachao-bang-na": {
    lat: 13.6975,
    lng: 100.565,
    label: "Công viên Si Nakhon Khuean Khan",
  },
};

export function validPoint(p?: MapPoint | null) {
  return (
    p == null ||
    (Number.isFinite(p.lat) &&
      Math.abs(p.lat) <= 85 &&
      Number.isFinite(p.lng) &&
      Math.abs(p.lng) <= 180 &&
      typeof p.label === "string" &&
      !!p.label.trim() &&
      p.label.length <= 120)
  );
}

export function directions({ lat, lng }: MapPoint) {
  return "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng;
}

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\p{L}]+/gu, " ")
    .trim();

export const interests = [
  "Ẩm thực",
  "Kiến trúc",
  "Nghệ thuật",
  "Thiên nhiên",
  "Café",
  "Ven sông",
  "Đạp xe",
];
const tags: Record<string, string[]> = {
  "song-chao-phraya-khlong-san": ["Ven sông", "Kiến trúc", "Nghệ thuật"],
  "vuon-nhiet-doi-thonburi": ["Thiên nhiên", "Nghệ thuật", "Kiến trúc"],
  "duong-chan-troi-sathorn": ["Kiến trúc", "Nghệ thuật"],
  "pho-dem-silom-lumpini": ["Ẩm thực", "Thiên nhiên"],
  "pho-co-bang-rak-charoen-krung": ["Ẩm thực", "Kiến trúc", "Ven sông"],
  "pho-ca-phe-thonglor-sukhumvit": ["Café", "Nghệ thuật", "Ẩm thực"],
  "dai-lo-nghe-thuat-charoen-krung": ["Café", "Nghệ thuật", "Kiến trúc"],
  "oc-dao-xanh-bang-kachao-bang-na": ["Thiên nhiên", "Đạp xe"],
};
function topics(d: Destination) {
  return (
    tags[d.slug] ??
    interests.filter((t) =>
      normalize([d.categoryLabel, d.tagline, ...d.highlights].join(" ")).includes(normalize(t)),
    )
  );
}

// One insertion, deletion, substitution or adjacent transposition.
function near(a: string, b: string) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length)
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}

function relevance(d: Destination, query: string) {
  if (!query) return 1;
  const visit = visits[d.slug];
  const title = normalize(d.name);
  if (title === query) return 100;
  const primary = normalize(
    [title, d.area, d.point?.label, visit?.stop, d.categoryLabel, ...topics(d)].join(" "),
  );
  if ((" " + primary).includes(" " + query)) return 90;
  const text = normalize(
    [primary, d.tagline, d.about, visit?.food, visit?.sight, ...d.highlights].join(" "),
  );
  if ((" " + text).includes(" " + query)) return 80;
  const words = text.split(" ");
  const tokens = query.split(" ");
  let matched = 0;
  let partial = false;
  for (const token of tokens) {
    if (words.includes(token) || (token.length >= 4 && words.some((w) => w.startsWith(token))))
      matched++;
    else if (words.some((w) => near(token, w))) matched += 0.75;
    else partial = true;
  }
  return ((partial ? 40 : 60) * matched) / tokens.length;
}
export function matchesPlace(d: Destination, query: string) {
  const q = normalize(query);
  return !query.trim() || (!!q && relevance(d, q) >= 45);
}

export type Filters = {
  location?: MapPoint;
  budget: number;
  radius: number;
  origin: number;
  rating: number;
  period: string;
  interests: string[];
  saved: boolean;
};
export const defaults: Filters = {
  budget: 0,
  radius: 0,
  origin: 0,
  rating: 0,
  period: "",
  interests: [],
  saved: false,
};
export type SortMode = "featured" | "popular" | "top-rated" | "rating" | "nearest";

export function distance(a: MapPoint, b: MapPoint) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function during(d: Destination, period: string) {
  if (!period) return true;
  const text = normalize(d.bestTime);
  if (text.includes("ca ngay") || text.includes(normalize(period))) return true;
  const times = [...d.bestTime.matchAll(/(\d{1,2}):(\d\d)/g)].map(
    (m) => Number(m[1]) + Number(m[2]) / 60,
  );
  if (times.length < 2) return false;
  const [from, to] = period === "Sáng" ? [5, 12] : period === "Chiều" ? [12, 18] : [18, 24];
  return times[0] < to && times[1] > from;
}

export function discover(
  places: Destination[],
  liked: number[],
  query: string,
  district: string,
  category: string,
  f: Filters,
  sort: SortMode,
) {
  const origin =
    f.location ??
    places.find((d) => d.id === f.origin)?.point ??
    places.find((d) => d.point)?.point;
  const q = normalize(query);
  const rows = places.map((place) => {
    const v = visits[place.slug];
    const cost = v?.budget.reduce((s, b) => s + b[1], 0);
    const km = origin && place.point ? distance(origin, place.point) : undefined;
    const stars = Number(place.rating.replace(",", ".")) || 0;
    const similarity = query.trim() && !q ? 0 : relevance(place, q);
    const conditions = [
      !f.saved || liked.includes(place.id),
      district === "all" || place.districtKey === district,
      category === "all" || place.categoryKey === category,
      !f.budget || (cost !== undefined && cost <= f.budget),
      !f.radius || (km !== undefined && km <= f.radius),
      !f.rating || (place.reviewsCount > 0 && stars >= f.rating),
      during(place, f.period),
      !f.interests.length || f.interests.some((t) => topics(place).includes(t)),
    ];
    const missed = conditions.filter((ok) => !ok).length;
    return { place, cost, km, stars, similarity, missed };
  });
  const threshold = rows.some((row) => row.similarity === 100) ? 100 : 45;
  const results = rows.filter(
    (row) => !row.missed && (!query.trim() || row.similarity >= threshold),
  );
  results.sort((a, b) => {
    if (sort === "nearest") return (a.km ?? Infinity) - (b.km ?? Infinity);
    if (sort === "popular") return b.place.likesCount - a.place.likesCount;
    if (sort === "top-rated") return b.place.reviewsCount - a.place.reviewsCount;
    if (sort === "rating") return b.stars - a.stars;
    return b.similarity - a.similarity || (f.radius ? (a.km ?? 0) - (b.km ?? 0) : 0);
  });
  const alternatives = results.length
    ? []
    : rows
        .sort((a, b) => b.similarity - b.missed * 30 - (a.similarity - a.missed * 30))
        .slice(0, 3);
  return { results, alternatives, origin };
}
