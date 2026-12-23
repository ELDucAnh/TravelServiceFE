import { catalog } from "@/lib/catalog";
import type { SiteSettings, TestimonialItem } from "@/types/krung";
import type { AirportOption } from "@/types/flight";
import type { AirlineBaggageRule, VisaRequirement, PolicyItem } from "@/types/info";
import { cache } from "react";
import { z } from "zod";
import { catalogClient } from "@/lib/supabase/catalog";
import { INFO_CATEGORY_META, FAQ_CATEGORY_META, type InfoArticle } from "@/types/info";
import type { TravelArticle } from "@/types/krung";

const categories = z.enum(Object.keys(INFO_CATEGORY_META) as (keyof typeof INFO_CATEGORY_META)[]);
export const faqList = z.array(z.object({
  id: z.string().min(1).max(100),
  category: z.enum(Object.keys(FAQ_CATEGORY_META) as (keyof typeof FAQ_CATEGORY_META)[]),
  question: z.string().trim().min(1).max(300),
  answer: z.string().trim().min(1).max(5000),
})).max(200);
export const brandFields = z.object({
  brandName: z.string().trim().min(1).max(100),
  brandTagline: z.string().trim().min(1).max(500),
  contactEmail: z.email().max(254),
  contactPhone: z.string().trim().regex(/^\+?[0-9 .()-]{8,30}$/),
  officeAddress: z.string().trim().min(1).max(300),
});
const extras = z.object({
  badge: z.string(), seasonTag: z.string(), authorAvatar: z.string(),
  highlights: z.array(z.string()),
  itinerary: z.array(z.object({ day: z.string(), title: z.string(), detail: z.string() })),
}).partial();
export const articleFields = categories;

// Signed-in sessions bypass the public cache so RLS still determines draft access.
export const readContent = cache(async (includeDrafts = false) => {
  const client = await catalogClient();
  const [cities, articles, slides, settings, products] = await Promise.all([
    client.from("destinations").select("*").order("featured", { ascending: false }).order("created_at", { ascending: false }).order("name"),
    client.from("articles").select("*").order("featured", { ascending: false }).order("updated_at", { ascending: false }),
    client.from("banners").select("*").eq("section", "home").order("sort_order").order("id"),
    client.from("site_settings").select("key,value,updated_at").eq("published", true),
    catalog(client),
  ]);
  const brand = settings.data?.find((row) => row.key === "brand");
  const faq = settings.data?.find((row) => row.key === "faqs");
  const brandData = brandFields.safeParse(brand?.value);
  const questions = faqList.safeParse(faq?.value);
  return {
    settingVersions: Object.fromEntries((settings.data ?? []).map(row => [row.key, row.updated_at])),
    combos: products.combos, flights: products.flights,
    settings: brand?.value as unknown as SiteSettings,
    airports: (settings.data?.find((r) => r.key === "airports")?.value ?? { origins: [], destinations: [] }) as unknown as { origins: AirportOption[]; destinations: AirportOption[] },
    baggage: (settings.data?.find((r) => r.key === "baggage")?.value ?? []) as unknown as AirlineBaggageRule[],
    visa: (settings.data?.find((r) => r.key === "visa")?.value ?? []) as unknown as VisaRequirement[],
    policies: (settings.data?.find((r) => r.key === "policies")?.value ?? []) as unknown as PolicyItem[],
    testimonials: (settings.data?.find((r) => r.key === "testimonials")?.value ?? []) as unknown as TestimonialItem[],
    unavailable: products.unavailable || [cities, articles, slides, settings].some((result) => !!result.error),
    brand: brandData.success ? brandData.data : null,
    brandVersion: brand?.updated_at,
    faqs: questions.data ?? [],
    faqVersion: questions.success ? faq?.updated_at : undefined,
    destinations: (cities.data ?? []).map((d) => ({
      id: d.id, name: d.name, slug: d.slug, country: d.country, tagline: d.tagline,
      description: d.description, heroImage: d.hero_image, bestSeason: d.best_season,
      featured: d.featured, published: d.published, version: d.updated_at,
    })),
    banners: (slides.data ?? []).map((b) => ({
      id: b.id, sortOrder: b.sort_order, titleLines: b.title_lines, titleVariant: b.title_variant,
      photoUrl: b.photo_url, photoPosition: b.photo_position ?? "center 50%",
      captionTitle: b.caption_title ?? "", captionDesc: b.caption_desc ?? "",
      thumbLabel: b.thumb_label ?? "", thumbUrl: b.thumb_url ?? "",
      published: b.published, version: b.updated_at,
    })),
    articles: (articles.data ?? []).map((a) => ({
      id: a.id, title: a.title, slug: a.slug, excerpt: a.excerpt, author: a.author,
      content: a.content, tags: a.tags, coverImage: a.cover_image,
      category: categories.safeParse(a.category).data ?? "CAM_NANG",
      readMinutes: a.read_minutes ?? 4, published: a.published, featured: a.featured,
      updatedAt: a.updated_at.slice(0, 10), version: a.updated_at,
    } satisfies InfoArticle & { version: string })),
    guides: (articles.data ?? []).filter((a) => includeDrafts || a.published).map((a, i): TravelArticle => {
      const details = extras.safeParse(a.details).data;
      const category = categories.safeParse(a.category).data;
      const label = category ? INFO_CATEGORY_META[category].label : a.category;
      return {
        id: a.legacy_id ?? i + 1, slug: a.slug, badge: details?.badge || label, category: label,
        readTime: (a.read_minutes ?? 4) + " phút", title: a.title, subtitle: a.excerpt,
        content: a.content.join("\n\n"), coverUrl: a.cover_image, author: a.author,
        authorAvatar: details?.authorAvatar || "/avatar.svg", seasonTag: details?.seasonTag || "",
        relatedDestinationId: a.place_id, highlights: details?.highlights ?? a.tags,
        itinerary: details?.itinerary ?? [], isPublished: a.published, createdAt: a.created_at, updatedAt: a.updated_at,
      };
    }),
  };
});

export type SiteContent = Omit<Awaited<ReturnType<typeof readContent>>, "guides">;
