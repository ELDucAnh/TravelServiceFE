import { catalogClient, publicPlaceTotals } from "@/lib/supabase/catalog";
import { createClient } from "@/lib/supabase/server";
import { readContent } from "@/lib/cms/content";
import { matchesPlace } from "@/lib/places";
import { slugifyVi } from "@/lib/api-helpers";
import { travel, inquiry, type Inquiry } from "@/lib/travel";
import type { Database, Json } from "@/types/database";
import type {
  Destination,
  CategoryKey,
  DistrictKey,
  GalleryPhoto,
  HeroSlide,
  ExperienceItem,
  ItineraryStep,
  SiteSettings,
  TravelInquiry,
  InquiryStatus,
} from "@/types/krung";

type Tables = Database["public"]["Tables"];
type Stats = Record<
  string,
  { likesCount: number; reviewsCount: number; rating: number | null }
>;
const uniqueSlug = (s: string) =>
  (slugifyVi(s) || "item") + "-" + crypto.randomUUID().slice(0, 8);
function place(d: Tables["places"]["Row"], stats?: Stats): Destination {
  const totals = stats?.[d.id];
  return {
    visit: (d.visit ?? undefined) as Destination["visit"],
    id: d.id,
    slug: d.slug,
    name: d.name,
    area: d.area,
    districtKey: d.district_key as DistrictKey,
    categoryKey: d.category_key as CategoryKey,
    categoryLabel: d.category_label,
    bestTime: d.best_time ?? "",
    durationSuggest: d.duration_suggest ?? "",
    point:
      d.lat == null || d.lng == null
        ? null
        : { lat: d.lat, lng: d.lng, label: d.point_label || d.name },
    photo700: d.photo700 ?? "",
    photo1400: d.photo1400 || d.photo700 || "",
    gallery: d.gallery as unknown as GalleryPhoto[],
    tagline: d.tagline ?? "",
    about: d.about ?? "",
    highlights: d.highlights,
    tips: d.tips,
    featured: d.featured,
    isPublished: d.published,
    likesCount: totals?.likesCount ?? 0,
    reviewsCount: totals?.reviewsCount ?? 0,
    rating: (totals?.rating ?? 0).toFixed(1).replace(".", ","),
    createdAt: d.created_at,
    updatedAt: d.updated_at,
  };
}

export interface DestinationInput {
  point?: Destination["point"];
  slug?: string;
  name: string;
  area: string;
  districtKey: DistrictKey;
  categoryKey: CategoryKey;
  categoryLabel: string;
  bestTime: string;
  durationSuggest: string;
  photo700: string;
  photo1400?: string;
  gallery?: GalleryPhoto[];
  tagline: string;
  about: string;
  highlights?: string[];
  tips?: string[];
  featured?: boolean;
  isPublished?: boolean;
}
export async function listDestinations(options?: {
  includeUnpublished?: boolean;
  district?: string;
  category?: string;
  search?: string;
  publicTotals?: boolean;
}) {
  const client = await catalogClient();
  const query = client.from("places").select("*").order("id");
  if (!options?.includeUnpublished) query.eq("published", true);
  if (options?.district && options.district !== "all")
    query.eq("district_key", options.district);
  if (options?.category && options.category !== "all")
    query.eq("category_key", options.category);
  const [rows, stats] = await Promise.all([
    query,
    options?.publicTotals ? publicPlaceTotals() as Promise<Stats> : travel<Stats>("stats"),
  ]);
  if (rows.error) throw rows.error;
  return rows.data
    .filter((d) => options?.includeUnpublished || d.id in stats)
    .map((d) => place(d, stats))
    .filter((d) => !options?.search || matchesPlace(d, options.search));
}
export async function getDestinationByIdOrSlug(
  id: string | number,
  includeUnpublished = false,
) {
  return (
    (await listDestinations({ includeUnpublished })).find(
      (d) => d.id === Number(id) || d.slug === id,
    ) ?? null
  );
}
function placeValues(d: DestinationInput) {
  return {
    name: d.name,
    area: d.area,
    slug: d.slug || uniqueSlug(d.name),
    district_key: d.districtKey,
    category_key: d.categoryKey,
    category_label: d.categoryLabel,
    best_time: d.bestTime,
    duration_suggest: d.durationSuggest,
    lat: d.point?.lat ?? null,
    lng: d.point?.lng ?? null,
    point_label: d.point?.label ?? null,
    photo700: d.photo700,
    photo1400: d.photo1400,
    gallery: (d.gallery ?? []) as unknown as NonNullable<Json>,
    tagline: d.tagline,
    about: d.about,
    highlights: d.highlights,
    tips: d.tips,
    featured: d.featured,
    published: d.isPublished,
  };
}
export async function createDestination(d: DestinationInput) {
  const client = await createClient();
  const { data, error } = await client
    .from("places")
    .insert({
      ...placeValues(d),
      slug: uniqueSlug(d.slug || d.name),
      destination_id: "dest-bangkok",
    })
    .select()
    .single();
  if (error) throw error;
  return place(data);
}
export async function updateDestination(
  id: number,
  patch: Partial<DestinationInput>,
) {
  const old = await getDestinationByIdOrSlug(id, true);
  if (!old) return null;
  const { data, error } = await (
    await createClient()
  )
    .from("places")
    .update(placeValues({ ...old, ...patch }))
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return place(data);
}
export async function deleteDestination(id: number) {
  const { error } = await (await createClient())
    .from("places")
    .delete()
    .eq("id", id);
  if (error) throw error;
}
export async function engageDestination(
  id: number,
  action: string,
  score?: number,
) {
  await travel(
    action === "rate" ? "rate" : "favorite",
    { place: id, score, saved: action === "like" },
    true,
  );
  return getDestinationByIdOrSlug(id);
}

export interface ArticleInput {
  slug?: string;
  badge: string;
  readTime: string;
  category: string;
  title: string;
  subtitle: string;
  content: string;
  coverUrl: string;
  author: string;
  authorAvatar?: string;
  seasonTag: string;
  relatedDestinationId?: number | null;
  highlights?: string[];
  itinerary?: ItineraryStep[];
  isPublished?: boolean;
}
export async function listArticles(options?: {
  includeUnpublished?: boolean;
  category?: string;
}) {
  const { guides } = await readContent(!!options?.includeUnpublished);
  return guides.filter(
    (a) => !options?.category || a.category === options.category,
  );
}
export async function getArticleByIdOrSlug(
  id: string | number,
  includeUnpublished = false,
) {
  return (await listArticles({ includeUnpublished })).find(
    (a) => a.id === Number(id) || a.slug === id,
  );
}
function articleValues(a: ArticleInput) {
  return {
    slug: a.slug || uniqueSlug(a.title),
    title: a.title,
    excerpt: a.subtitle,
    category: a.category,
    author: a.author,
    cover_image: a.coverUrl,
    content: a.content.split("\n\n"),
    read_minutes: parseInt(a.readTime) || 4,
    place_id: a.relatedDestinationId,
    published: a.isPublished,
    details: {
      badge: a.badge,
      seasonTag: a.seasonTag,
      authorAvatar: a.authorAvatar,
      highlights: a.highlights,
      itinerary: a.itinerary,
    } as unknown as NonNullable<Json>,
  };
}
export async function createArticle(a: ArticleInput) {
  const { data, error } = await (await createClient())
    .from("articles")
    .insert(articleValues(a))
    .select("legacy_id")
    .single();
  if (error) throw error;
  return (await getArticleByIdOrSlug(data.legacy_id, true))!;
}
export async function updateArticle(id: number, patch: Partial<ArticleInput>) {
  const old = await getArticleByIdOrSlug(id, true);
  if (!old) return null;
  const { error } = await (
    await createClient()
  )
    .from("articles")
    .update(articleValues({ ...old, ...patch }))
    .eq("legacy_id", id);
  if (error) throw error;
  return { ...old, ...patch };
}
async function remove(
  table: "articles" | "experiences" | "banners",
  id: number,
) {
  const q = (await createClient()).from(table).delete().eq("legacy_id", id);
  if (table === "banners") q.filter("section", "eq", "bangkok");
  const { data, error } = await q.select("id");
  if (error) throw error;
  return !!data.length;
}
export const deleteArticle = (id: number) => remove("articles", id);
export const deleteExperience = (id: number) => remove("experiences", id);
export const deleteHeroSlide = (id: number) => remove("banners", id);

function experience(e: Tables["experiences"]["Row"]): ExperienceItem {
  return {
    id: e.legacy_id,
    slug: e.slug,
    title: e.title,
    timing: e.timing ?? "",
    tagLabel: e.tag_label ?? "",
    area: e.area ?? "",
    imageUrl: e.image_url,
    description: e.description,
    isPublished: e.published,
    sortOrder: e.sort_order,
  };
}
export async function listExperiences(onlyPublished = true) {
  const query = (await catalogClient())
    .from("experiences")
    .select()
    .order("sort_order");
  if (onlyPublished) query.eq("published", true);
  const { data, error } = await query;
  if (error) throw error;
  return data.map(experience);
}
type ExperienceInput = Omit<ExperienceItem, "id" | "slug"> & { slug?: string };
function experienceValues(e: ExperienceInput) {
  return {
    slug: e.slug || uniqueSlug(e.title),
    title: e.title,
    timing: e.timing,
    tag_label: e.tagLabel,
    area: e.area,
    image_url: e.imageUrl,
    description: e.description,
    published: e.isPublished,
    sort_order: e.sortOrder,
  };
}
export async function createExperience(e: ExperienceInput) {
  const { data, error } = await (await createClient())
    .from("experiences")
    .insert(experienceValues(e))
    .select()
    .single();
  if (error) throw error;
  return experience(data);
}
export async function updateExperience(
  id: number,
  patch: Partial<ExperienceInput>,
) {
  const old = (await listExperiences(false)).find((e) => e.id === id);
  if (!old) return null;
  const { data, error } = await (
    await createClient()
  )
    .from("experiences")
    .update(experienceValues({ ...old, ...patch }))
    .eq("legacy_id", id)
    .select()
    .single();
  if (error) throw error;
  return experience(data);
}

function slide(s: Tables["banners"]["Row"]): HeroSlide {
  return {
    id: s.legacy_id,
    slideOrder: s.sort_order,
    titleLines: s.title_lines,
    titleVariant: s.title_variant as HeroSlide["titleVariant"],
    photoUrl: s.photo_url,
    photoPosition: s.photo_position ?? "",
    captionTitle: s.caption_title ?? "",
    captionDesc: s.caption_desc ?? "",
    thumbUrl: s.thumb_url ?? "",
    thumbLabel: s.thumb_label ?? "",
    isActive: s.published,
    updatedAt: s.updated_at,
  };
}
export async function listHeroSlides(onlyActive = true) {
  const query = (await catalogClient())
    .from("banners")
    .select()
    .eq("section", "bangkok")
    .order("sort_order");
  if (onlyActive) query.eq("published", true);
  const { data, error } = await query;
  if (error) throw error;
  return data.map(slide);
}
type SlideInput = Partial<HeroSlide> &
  Pick<HeroSlide, "titleLines" | "photoUrl" | "captionTitle" | "captionDesc">;
function slideValues(s: SlideInput) {
  return {
    section: "bangkok",
    sort_order: s.slideOrder ?? 0,
    title_lines: s.titleLines,
    title_variant: s.titleVariant ?? "1",
    photo_url: s.photoUrl,
    photo_position: s.photoPosition,
    caption_title: s.captionTitle,
    caption_desc: s.captionDesc,
    thumb_url: s.thumbUrl,
    thumb_label: s.thumbLabel,
    published: s.isActive,
  };
}
export async function createHeroSlide(s: SlideInput) {
  const { data, error } = await (await createClient())
    .from("banners")
    .insert(slideValues(s))
    .select()
    .single();
  if (error) throw error;
  return slide(data);
}
export async function updateHeroSlide(id: number, patch: Partial<HeroSlide>) {
  const old = (await listHeroSlides(false)).find((s) => s.id === id);
  if (!old) return null;
  const { data, error } = await (
    await createClient()
  )
    .from("banners")
    .update(slideValues({ ...old, ...patch }))
    .eq("legacy_id", id)
    .eq("section", "bangkok")
    .select()
    .single();
  if (error) throw error;
  return slide(data);
}
export async function getSiteSettings() {
  const { data, error } = await (await createClient())
    .from("site_settings")
    .select("value")
    .eq("key", "brand")
    .single();
  if (error) throw error;
  return data.value as unknown as SiteSettings;
}
export async function updateSiteSettings(patch: Partial<SiteSettings>) {
  const old = await getSiteSettings();
  const value = { ...old };
  for (const k of Object.keys(old) as (keyof SiteSettings)[])
    if (typeof patch[k] === "string") value[k] = patch[k];
  const { error } = await (await createClient())
    .from("site_settings")
    .update({ value })
    .eq("key", "brand");
  if (error) throw error;
  return value;
}

export async function listInquiries() {
  const { data, error } = await (await createClient())
    .from("inquiries")
    .select()
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data.map(inquiry);
}
export async function createInquiry(
  i: Omit<TravelInquiry, "id" | "status" | "createdAt">,
) {
  return inquiry(
    await travel<Inquiry>(
      "inquiry",
      {
        type: i.type,
        topic: i.title,
        subtitle: i.subtitle,
        fullName: i.visitorName,
        phone: i.visitorPhone,
        email: i.visitorEmail,
        message: i.note,
        travelPeriod: i.travelPeriod,
        groupSize: i.groupSize,
      },
      true,
    ),
  );
}
export async function updateInquiryStatus(id: string, status: InquiryStatus) {
  const { data, error } = await (
    await createClient()
  )
    .from("inquiries")
    .update({
      status:
        status === "Đã phản hồi"
          ? "REPLIED"
          : status === "Đã lưu trữ"
            ? "ARCHIVED"
            : "PENDING",
    })
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data ? inquiry(data) : null;
}
export async function deleteInquiry(id: string) {
  const { data, error } = await (await createClient())
    .from("inquiries")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) throw error;
  return !!data.length;
}

export async function getPublicContent() {
  const [destinations, experiences, heroSlides, content] = await Promise.all([
    listDestinations({ publicTotals: true }),
    listExperiences(),
    listHeroSlides(),
    readContent(),
  ]);
  return {
    destinations,
    experiences,
    heroSlides,
    articles: content.guides,
    settings: content.settings,
  };
}
