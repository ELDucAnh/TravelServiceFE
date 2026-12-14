import { randomUUID } from "node:crypto";
import { matchesPlace } from "@/lib/places";
import { DEFAULT_SITE_SETTINGS, AVATARS, INTERIOR_THUMBS } from "@/data/krungData";
import { slugifyVi } from "@/lib/api-helpers";
import { getDb } from "@/lib/db";
import {
  CategoryKey,
  Destination,
  DistrictKey,
  ExperienceItem,
  GalleryPhoto,
  HeroSlide,
  InquiryStatus,
  InquiryType,
  ItineraryStep,
  PublicSiteContent,
  SiteSettings,
  TravelArticle,
  TravelInquiry,
} from "@/types/krung";

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function makeUniqueSlug(table: "destinations" | "articles" | "experiences", base: string, excludeId?: number): string {
  const db = getDb();
  const clean = slugifyVi(base) || `item-${Date.now()}`;
  let candidate = clean;
  let counter = 1;

  while (true) {
    const existing = excludeId
      ? (db
          .prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`)
          .get(candidate, excludeId) as { id: number } | undefined)
      : (db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).get(candidate) as
          | { id: number }
          | undefined);
    if (!existing) return candidate;
    counter += 1;
    candidate = `${clean}-${counter}`;
  }
}

/* ============================================================
   Row Mappers
   ============================================================ */

interface HeroRow {
  id: number;
  slide_order: number;
  title_lines: string;
  title_variant: string;
  photo_url: string;
  photo_position: string;
  caption_title: string;
  caption_desc: string;
  thumb_url: string;
  thumb_label: string;
  is_active: number;
  updated_at: string;
}

function mapHeroSlide(row: HeroRow): HeroSlide {
  const variant = row.title_variant === "2" || row.title_variant === "3" ? row.title_variant : "1";
  return {
    id: row.id,
    slideOrder: row.slide_order,
    titleLines: safeJsonParse<string[]>(row.title_lines, ["CHÀO MỪNG ĐẾN BANGKOK"]),
    titleVariant: variant,
    photoUrl: row.photo_url,
    photoPosition: row.photo_position,
    captionTitle: row.caption_title,
    captionDesc: row.caption_desc,
    thumbUrl: row.thumb_url,
    thumbLabel: row.thumb_label,
    isActive: row.is_active === 1,
    updatedAt: row.updated_at,
  };
}

// Legacy seed counters have no individual votes. Only aggregate recorded actions.
const destinationSql = `SELECT d.*, a.mean, a.votes, a.saves FROM destinations d LEFT JOIN (
  SELECT destination_id, AVG(score) mean, COUNT(score) votes, SUM(saved) saves
  FROM visitor_actions GROUP BY destination_id
) a ON a.destination_id = d.id`;

interface DestinationRow {
  point_json: string | null;
  mean: number | null;
  votes: number | null;
  saves: number | null;
  id: number;
  slug: string;
  name: string;
  area: string;
  district_key: string;
  category_key: string;
  category_label: string;
  best_time: string;
  duration_suggest: string;
  rating: string;
  reviews_count: number;
  likes_count: number;
  photo700: string;
  photo1400: string;
  gallery_json: string;
  tagline: string;
  about: string;
  highlights_json: string;
  tips_json: string;
  featured: number;
  is_published: number;
  created_at: string;
  updated_at: string;
}

function mapDestination(row: DestinationRow): Destination {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    area: row.area,
    districtKey: row.district_key as DistrictKey,
    categoryKey: row.category_key as CategoryKey,
    categoryLabel: row.category_label,
    bestTime: row.best_time,
    durationSuggest: row.duration_suggest,
    point: safeJsonParse(row.point_json ?? "null", null),
    rating: row.mean == null ? "—" : row.mean.toFixed(1).replace(".", ","),
    reviewsCount: row.votes ?? 0,
    likesCount: row.saves ?? 0,
    photo700: row.photo700,
    photo1400: row.photo1400,
    // Earlier fixtures reused the same three hotel interiors across all places.
    gallery: row.gallery_json === JSON.stringify(INTERIOR_THUMBS) ? [] : safeJsonParse<GalleryPhoto[]>(row.gallery_json, []),
    tagline: row.tagline,
    about: row.about,
    highlights: safeJsonParse<string[]>(row.highlights_json, []),
    tips: safeJsonParse<string[]>(row.tips_json, []),
    featured: row.featured === 1,
    isPublished: row.is_published === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

interface ArticleRow {
  id: number;
  slug: string;
  badge: string;
  read_time: string;
  category: string;
  title: string;
  subtitle: string;
  content: string;
  cover_url: string;
  author: string;
  author_avatar: string;
  season_tag: string;
  related_destination_id: number | null;
  highlights_json: string;
  itinerary_json: string;
  is_published: number;
  created_at: string;
  updated_at: string;
}

function mapArticle(row: ArticleRow): TravelArticle {
  return {
    id: row.id,
    slug: row.slug,
    badge: row.badge,
    readTime: row.read_time,
    category: row.category,
    title: row.title,
    subtitle: row.subtitle,
    content: row.content,
    coverUrl: row.cover_url,
    author: row.author,
    authorAvatar: row.author_avatar,
    seasonTag: row.season_tag,
    relatedDestinationId: row.related_destination_id,
    highlights: safeJsonParse<string[]>(row.highlights_json, []),
    itinerary: safeJsonParse<ItineraryStep[]>(row.itinerary_json, []),
    isPublished: row.is_published === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

interface ExperienceRow {
  id: number;
  slug: string;
  title: string;
  timing: string;
  tag_label: string;
  area: string;
  image_url: string;
  description: string;
  is_published: number;
  sort_order: number;
}

function mapExperience(row: ExperienceRow): ExperienceItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    timing: row.timing,
    tagLabel: row.tag_label,
    area: row.area,
    imageUrl: row.image_url,
    description: row.description,
    isPublished: row.is_published === 1,
    sortOrder: row.sort_order,
  };
}

interface InquiryRow {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  visitor_name: string;
  visitor_phone: string;
  visitor_email: string;
  travel_period: string;
  group_size: number;
  note: string;
  status: string;
  created_at: string;
}

function mapInquiry(row: InquiryRow): TravelInquiry {
  return {
    id: row.id,
    type: row.type as InquiryType,
    title: row.title,
    subtitle: row.subtitle,
    visitorName: row.visitor_name,
    visitorPhone: row.visitor_phone,
    visitorEmail: row.visitor_email,
    travelPeriod: row.travel_period,
    groupSize: row.group_size,
    note: row.note,
    status: row.status as InquiryStatus,
    createdAt: row.created_at,
  };
}

/* ============================================================
   Hero Slides
   ============================================================ */

export function listHeroSlides(onlyActive = true): HeroSlide[] {
  const db = getDb();
  const rows = (
    onlyActive
      ? db
          .prepare("SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY slide_order ASC, id ASC")
          .all()
      : db.prepare("SELECT * FROM hero_slides ORDER BY slide_order ASC, id ASC").all()
  ) as unknown as HeroRow[];
  return rows.map(mapHeroSlide);
}

export function createHeroSlide(input: {
  slideOrder?: number;
  titleLines: string[];
  titleVariant?: "1" | "2" | "3";
  photoUrl: string;
  photoPosition?: string;
  captionTitle: string;
  captionDesc: string;
  thumbUrl?: string;
  thumbLabel?: string;
  isActive?: boolean;
}): HeroSlide {
  const db = getDb();
  const now = new Date().toISOString();
  const res = db
    .prepare(`
      INSERT INTO hero_slides (
        slide_order, title_lines, title_variant, photo_url, photo_position,
        caption_title, caption_desc, thumb_url, thumb_label, is_active, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      input.slideOrder ?? 0,
      JSON.stringify(input.titleLines),
      input.titleVariant ?? "1",
      input.photoUrl,
      input.photoPosition ?? "center 55%",
      input.captionTitle,
      input.captionDesc,
      input.thumbUrl || input.photoUrl,
      input.thumbLabel || input.captionTitle,
      input.isActive === false ? 0 : 1,
      now
    );

  const row = db
    .prepare("SELECT * FROM hero_slides WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as unknown as HeroRow;
  return mapHeroSlide(row);
}

export function updateHeroSlide(
  id: number,
  input: Partial<{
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
  }>
): HeroSlide | null {
  const db = getDb();
  const existing = db.prepare("SELECT * FROM hero_slides WHERE id = ?").get(id) as
    | HeroRow
    | undefined;
  if (!existing) return null;

  const current = mapHeroSlide(existing);
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE hero_slides SET
      slide_order = ?, title_lines = ?, title_variant = ?, photo_url = ?,
      photo_position = ?, caption_title = ?, caption_desc = ?,
      thumb_url = ?, thumb_label = ?, is_active = ?, updated_at = ?
    WHERE id = ?
  `).run(
    input.slideOrder ?? current.slideOrder,
    JSON.stringify(input.titleLines ?? current.titleLines),
    input.titleVariant ?? current.titleVariant,
    input.photoUrl ?? current.photoUrl,
    input.photoPosition ?? current.photoPosition,
    input.captionTitle ?? current.captionTitle,
    input.captionDesc ?? current.captionDesc,
    input.thumbUrl ?? current.thumbUrl,
    input.thumbLabel ?? current.thumbLabel,
    (input.isActive ?? current.isActive) ? 1 : 0,
    now,
    id
  );

  const updated = db.prepare("SELECT * FROM hero_slides WHERE id = ?").get(id) as unknown as HeroRow;
  return mapHeroSlide(updated);
}

export function deleteHeroSlide(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM hero_slides WHERE id = ?").run(id);
  return res.changes > 0;
}

/* ============================================================
   Destinations
   ============================================================ */

export function listDestinations(options?: {
  includeUnpublished?: boolean;
  district?: string;
  category?: string;
  search?: string;
}): Destination[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (!options?.includeUnpublished) {
    clauses.push("is_published = 1");
  }
  if (options?.district && options.district !== "all") {
    clauses.push("district_key = ?");
    params.push(options.district);
  }
  if (options?.category && options.category !== "all") {
    clauses.push("category_key = ?");
    params.push(options.category);
  }
  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`${destinationSql} ${whereSql} ORDER BY featured DESC, id ASC`)
    .all(...params) as unknown as DestinationRow[];

  const places = rows.map(mapDestination);
  return options?.search ? places.filter(d => matchesPlace(d, options.search!)) : places;
}

export function getDestinationByIdOrSlug(
  idOrSlug: string | number,
  includeUnpublished = false
): Destination | null {
  const db = getDb();
  const isNumeric = typeof idOrSlug === "number" || /^\d+$/.test(String(idOrSlug));
  const field = isNumeric ? "id" : "slug";
  const val = isNumeric ? Number(idOrSlug) : String(idOrSlug);
  const pubClause = includeUnpublished ? "" : " AND is_published = 1";

  const row = db
    .prepare(`${destinationSql} WHERE ${field} = ?${pubClause}`)
    .get(val) as unknown as DestinationRow | undefined;

  return row ? mapDestination(row) : null;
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

export function createDestination(input: DestinationInput): Destination {
  const db = getDb();
  const now = new Date().toISOString();
  const slug = makeUniqueSlug("destinations", input.slug?.trim() || input.name);
  const photo700 = input.photo700.trim();
  const photo1400 = (input.photo1400 || photo700).trim();

  const res = db
    .prepare(`
      INSERT INTO destinations (
        slug, name, area, district_key, category_key, category_label,
        best_time, duration_suggest, point_json,
        photo700, photo1400, gallery_json, tagline, about,
        highlights_json, tips_json, featured, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      input.name.trim(),
      input.area.trim(),
      input.districtKey,
      input.categoryKey,
      input.categoryLabel.trim(),
      input.bestTime.trim(),
      input.durationSuggest.trim(),
      JSON.stringify(input.point ?? null),
      photo700,
      photo1400,
      JSON.stringify(input.gallery ?? []),
      input.tagline.trim(),
      input.about.trim(),
      JSON.stringify(input.highlights ?? []),
      JSON.stringify(input.tips ?? []),
      input.featured === false ? 0 : 1,
      input.isPublished === false ? 0 : 1,
      now,
      now
    );

  return getDestinationByIdOrSlug(Number(res.lastInsertRowid), true)!;
}

export function updateDestination(id: number, input: Partial<DestinationInput>): Destination | null {
  const existing = getDestinationByIdOrSlug(id, true);
  if (!existing) return null;

  const db = getDb();
  const now = new Date().toISOString();
  const nextSlug = input.slug
    ? makeUniqueSlug("destinations", input.slug, id)
    : existing.slug;
  const nextPhoto700 = input.photo700?.trim() || existing.photo700;
  const nextPhoto1400 = input.photo1400?.trim() || (input.photo700 ? nextPhoto700 : existing.photo1400);

  db.prepare(`
    UPDATE destinations SET
      slug = ?, name = ?, area = ?, district_key = ?, category_key = ?, category_label = ?,
      best_time = ?, duration_suggest = ?, point_json = ?,
      photo700 = ?, photo1400 = ?, gallery_json = ?, tagline = ?, about = ?,
      highlights_json = ?, tips_json = ?, featured = ?, is_published = ?, updated_at = ?
    WHERE id = ?
  `).run(
    nextSlug,
    input.name?.trim() ?? existing.name,
    input.area?.trim() ?? existing.area,
    input.districtKey ?? existing.districtKey,
    input.categoryKey ?? existing.categoryKey,
    input.categoryLabel?.trim() ?? existing.categoryLabel,
    input.bestTime?.trim() ?? existing.bestTime,
    input.durationSuggest?.trim() ?? existing.durationSuggest,
    JSON.stringify(input.point === undefined ? existing.point : input.point),
    nextPhoto700,
    nextPhoto1400,
    JSON.stringify(input.gallery ?? existing.gallery),
    input.tagline?.trim() ?? existing.tagline,
    input.about?.trim() ?? existing.about,
    JSON.stringify(input.highlights ?? existing.highlights),
    JSON.stringify(input.tips ?? existing.tips),
    (input.featured ?? existing.featured) ? 1 : 0,
    (input.isPublished ?? existing.isPublished) ? 1 : 0,
    now,
    id
  );

  return getDestinationByIdOrSlug(id, true);
}

export function deleteDestination(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM destinations WHERE id = ?").run(id);
  return res.changes > 0;
}

export function engageDestination(id: number, visitor: string, action: "like" | "unlike" | "rate", score?: number) {
  if (!getDestinationByIdOrSlug(id)) return null;
  const db = getDb();
  if (action === "rate") {
    db.prepare(`INSERT INTO visitor_actions(destination_id,visitor,score) VALUES(?,?,?)
      ON CONFLICT(destination_id,visitor) DO UPDATE SET score=excluded.score`).run(id,visitor,score!);
  } else {
    db.prepare(`INSERT INTO visitor_actions(destination_id,visitor,saved) VALUES(?,?,?)
      ON CONFLICT(destination_id,visitor) DO UPDATE SET saved=excluded.saved`).run(id,visitor,Number(action==="like"));
  }
  return getDestinationByIdOrSlug(id);
}

/* ============================================================
   Articles / Travel Guides
   ============================================================ */

export function listArticles(options?: {
  includeUnpublished?: boolean;
  category?: string;
}): TravelArticle[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: string[] = [];

  if (!options?.includeUnpublished) {
    clauses.push("is_published = 1");
  }
  if (options?.category && options.category !== "all") {
    clauses.push("category = ?");
    params.push(options.category);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM articles ${whereSql} ORDER BY id DESC`)
    .all(...params) as unknown as ArticleRow[];
  return rows.map(mapArticle);
}

export function getArticleByIdOrSlug(
  idOrSlug: string | number,
  includeUnpublished = false
): TravelArticle | null {
  const db = getDb();
  const isNumeric = typeof idOrSlug === "number" || /^\d+$/.test(String(idOrSlug));
  const field = isNumeric ? "id" : "slug";
  const val = isNumeric ? Number(idOrSlug) : String(idOrSlug);
  const pubClause = includeUnpublished ? "" : " AND is_published = 1";

  const row = db
    .prepare(`SELECT * FROM articles WHERE ${field} = ?${pubClause}`)
    .get(val) as unknown as ArticleRow | undefined;

  return row ? mapArticle(row) : null;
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

export function createArticle(input: ArticleInput): TravelArticle {
  const db = getDb();
  const now = new Date().toISOString();
  const slug = makeUniqueSlug("articles", input.slug?.trim() || input.title);

  const res = db
    .prepare(`
      INSERT INTO articles (
        slug, badge, read_time, category, title, subtitle, content,
        cover_url, author, author_avatar, season_tag, related_destination_id,
        highlights_json, itinerary_json, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      input.badge.trim(),
      input.readTime.trim(),
      input.category.trim(),
      input.title.trim(),
      input.subtitle.trim(),
      input.content.trim(),
      input.coverUrl.trim(),
      input.author.trim(),
      input.authorAvatar?.trim() || AVATARS[0],
      input.seasonTag.trim(),
      input.relatedDestinationId ?? null,
      JSON.stringify(input.highlights ?? []),
      JSON.stringify(input.itinerary ?? []),
      input.isPublished === false ? 0 : 1,
      now,
      now
    );

  return getArticleByIdOrSlug(Number(res.lastInsertRowid), true)!;
}

export function updateArticle(id: number, input: Partial<ArticleInput>): TravelArticle | null {
  const existing = getArticleByIdOrSlug(id, true);
  if (!existing) return null;

  const db = getDb();
  const now = new Date().toISOString();
  const nextSlug = input.slug ? makeUniqueSlug("articles", input.slug, id) : existing.slug;

  db.prepare(`
    UPDATE articles SET
      slug = ?, badge = ?, read_time = ?, category = ?, title = ?, subtitle = ?,
      content = ?, cover_url = ?, author = ?, author_avatar = ?, season_tag = ?,
      related_destination_id = ?, highlights_json = ?, itinerary_json = ?,
      is_published = ?, updated_at = ?
    WHERE id = ?
  `).run(
    nextSlug,
    input.badge?.trim() ?? existing.badge,
    input.readTime?.trim() ?? existing.readTime,
    input.category?.trim() ?? existing.category,
    input.title?.trim() ?? existing.title,
    input.subtitle?.trim() ?? existing.subtitle,
    input.content?.trim() ?? existing.content,
    input.coverUrl?.trim() ?? existing.coverUrl,
    input.author?.trim() ?? existing.author,
    input.authorAvatar?.trim() ?? existing.authorAvatar,
    input.seasonTag?.trim() ?? existing.seasonTag,
    input.relatedDestinationId !== undefined
      ? input.relatedDestinationId
      : existing.relatedDestinationId,
    JSON.stringify(input.highlights ?? existing.highlights),
    JSON.stringify(input.itinerary ?? existing.itinerary),
    (input.isPublished ?? existing.isPublished) ? 1 : 0,
    now,
    id
  );

  return getArticleByIdOrSlug(id, true);
}

export function deleteArticle(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM articles WHERE id = ?").run(id);
  return res.changes > 0;
}

/* ============================================================
   Experiences
   ============================================================ */

export function listExperiences(onlyPublished = true): ExperienceItem[] {
  const db = getDb();
  const rows = (
    onlyPublished
      ? db
          .prepare("SELECT * FROM experiences WHERE is_published = 1 ORDER BY sort_order ASC, id ASC")
          .all()
      : db.prepare("SELECT * FROM experiences ORDER BY sort_order ASC, id ASC").all()
  ) as unknown as ExperienceRow[];
  return rows.map(mapExperience);
}

export function createExperience(input: Omit<ExperienceItem, "id" | "slug"> & { slug?: string }): ExperienceItem {
  const db = getDb();
  const slug = makeUniqueSlug("experiences", input.slug?.trim() || input.title);
  const res = db
    .prepare(`
      INSERT INTO experiences (
        slug, title, timing, tag_label, area, image_url, description, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      input.title.trim(),
      input.timing.trim(),
      input.tagLabel.trim(),
      input.area.trim(),
      input.imageUrl.trim(),
      input.description.trim(),
      input.isPublished === false ? 0 : 1,
      input.sortOrder ?? 0
    );

  const row = db
    .prepare("SELECT * FROM experiences WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as unknown as ExperienceRow;
  return mapExperience(row);
}

export function updateExperience(
  id: number,
  input: Partial<Omit<ExperienceItem, "id">>
): ExperienceItem | null {
  const db = getDb();
  const existingRow = db.prepare("SELECT * FROM experiences WHERE id = ?").get(id) as
    | ExperienceRow
    | undefined;
  if (!existingRow) return null;

  const existing = mapExperience(existingRow);
  const nextSlug = input.slug ? makeUniqueSlug("experiences", input.slug, id) : existing.slug;

  db.prepare(`
    UPDATE experiences SET
      slug = ?, title = ?, timing = ?, tag_label = ?, area = ?,
      image_url = ?, description = ?, is_published = ?, sort_order = ?
    WHERE id = ?
  `).run(
    nextSlug,
    input.title?.trim() ?? existing.title,
    input.timing?.trim() ?? existing.timing,
    input.tagLabel?.trim() ?? existing.tagLabel,
    input.area?.trim() ?? existing.area,
    input.imageUrl?.trim() ?? existing.imageUrl,
    input.description?.trim() ?? existing.description,
    (input.isPublished ?? existing.isPublished) ? 1 : 0,
    input.sortOrder ?? existing.sortOrder,
    id
  );

  const updated = db.prepare("SELECT * FROM experiences WHERE id = ?").get(id) as unknown as ExperienceRow;
  return mapExperience(updated);
}

export function deleteExperience(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM experiences WHERE id = ?").run(id);
  return res.changes > 0;
}

/* ============================================================
   Site Settings
   ============================================================ */

export function getSiteSettings(): SiteSettings {
  const db = getDb();
  const rows = db
    .prepare("SELECT key, value FROM site_settings WHERE key NOT LIKE '\\_\\_%' ESCAPE '\\'")
    .all() as unknown as { key: string; value: string }[];

  const merged: Record<string, string> = { ...DEFAULT_SITE_SETTINGS };
  for (const r of rows) {
    if (r.key in merged) {
      merged[r.key] = r.value;
    }
  }
  return merged as unknown as SiteSettings;
}

export function updateSiteSettings(patch: Partial<SiteSettings>): SiteSettings {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `);

  for (const key of Object.keys(DEFAULT_SITE_SETTINGS) as (keyof SiteSettings)[]) {
    if (patch[key] !== undefined) {
      stmt.run(key, String(patch[key]).trim(), now);
    }
  }

  return getSiteSettings();
}

/* ============================================================
   Inquiries
   ============================================================ */

export function listInquiries(): TravelInquiry[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM inquiries ORDER BY created_at DESC")
    .all() as unknown as InquiryRow[];
  return rows.map(mapInquiry);
}

export function createInquiry(input: {
  type: InquiryType;
  title: string;
  subtitle: string;
  visitorName: string;
  visitorPhone: string;
  visitorEmail: string;
  travelPeriod: string;
  groupSize: number;
  note: string;
}): TravelInquiry {
  const db = getDb();
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO inquiries (
      id, type, title, subtitle, visitor_name, visitor_phone, visitor_email,
      travel_period, group_size, note, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.type,
    input.title.trim(),
    input.subtitle.trim(),
    input.visitorName.trim(),
    input.visitorPhone.trim(),
    input.visitorEmail.trim(),
    input.travelPeriod.trim() || "Linh hoạt",
    Math.max(1, Number(input.groupSize) || 2),
    input.note.trim(),
    "Mới tiếp nhận",
    now
  );

  const row = db.prepare("SELECT * FROM inquiries WHERE id = ?").get(id) as unknown as InquiryRow;
  return mapInquiry(row);
}

export function updateInquiryStatus(id: string, status: InquiryStatus): TravelInquiry | null {
  const db = getDb();
  const res = db.prepare("UPDATE inquiries SET status = ? WHERE id = ?").run(status, id);
  if (res.changes === 0) return null;
  const row = db.prepare("SELECT * FROM inquiries WHERE id = ?").get(id) as unknown as InquiryRow;
  return mapInquiry(row);
}

export function deleteInquiry(id: string): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM inquiries WHERE id = ?").run(id);
  return res.changes > 0;
}

/* ============================================================
   Aggregated Public Snapshot
   ============================================================ */

export function getPublicContent(): PublicSiteContent {
  return {
    heroSlides: listHeroSlides(true),
    destinations: listDestinations({ includeUnpublished: false }),
    articles: listArticles({ includeUnpublished: false }),
    experiences: listExperiences(true),
    settings: getSiteSettings(),
  };
}
