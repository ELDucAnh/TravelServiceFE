import { startPoints } from "@/lib/places";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  DEFAULT_SITE_SETTINGS,
  SEED_ARTICLES,
  SEED_DESTINATIONS,
  SEED_EXPERIENCES,
  SEED_HERO_SLIDES,
} from "@/data/krungData";
import { hashPassword } from "@/lib/password";

const globalForDb = globalThis as unknown as {
  __krungDb?: DatabaseSync;
  __krungSeeded?: boolean;
};

function getDatabasePath(): string {
  if (process.env.KRUNG_DB_PATH) {
    return path.resolve(process.env.KRUNG_DB_PATH);
  }
  return path.join(process.cwd(), "data", "krung.db");
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS hero_slides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slide_order INTEGER NOT NULL DEFAULT 0,
      title_lines TEXT NOT NULL,
      title_variant TEXT NOT NULL DEFAULT '1',
      photo_url TEXT NOT NULL,
      photo_position TEXT NOT NULL DEFAULT 'center 55%',
      caption_title TEXT NOT NULL,
      caption_desc TEXT NOT NULL,
      thumb_url TEXT NOT NULL,
      thumb_label TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS destinations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      area TEXT NOT NULL,
      district_key TEXT NOT NULL,
      category_key TEXT NOT NULL,
      category_label TEXT NOT NULL,
      best_time TEXT NOT NULL,
      duration_suggest TEXT NOT NULL,
      rating TEXT NOT NULL DEFAULT '—',
      reviews_count INTEGER NOT NULL DEFAULT 0,
      likes_count INTEGER NOT NULL DEFAULT 0,
      photo700 TEXT NOT NULL,
      photo1400 TEXT NOT NULL,
      gallery_json TEXT NOT NULL,
      tagline TEXT NOT NULL,
      about TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      tips_json TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS visitor_actions (
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      visitor TEXT NOT NULL,
      score INTEGER CHECK (score BETWEEN 1 AND 5),
      saved INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY(destination_id, visitor)
    );

    CREATE TABLE IF NOT EXISTS visitor_reviews (
      id INTEGER PRIMARY KEY,
      destination_id INTEGER NOT NULL,
      visitor TEXT NOT NULL,
      comment TEXT NOT NULL,
      photo BLOB,
      updated TEXT NOT NULL,
      UNIQUE(destination_id, visitor),
      FOREIGN KEY(destination_id, visitor) REFERENCES visitor_actions(destination_id, visitor) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      badge TEXT NOT NULL,
      read_time TEXT NOT NULL,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      content TEXT NOT NULL,
      cover_url TEXT NOT NULL,
      author TEXT NOT NULL,
      author_avatar TEXT NOT NULL,
      season_tag TEXT NOT NULL,
      related_destination_id INTEGER REFERENCES destinations(id) ON DELETE SET NULL,
      highlights_json TEXT NOT NULL,
      itinerary_json TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      timing TEXT NOT NULL,
      tag_label TEXT NOT NULL,
      area TEXT NOT NULL,
      image_url TEXT NOT NULL,
      description TEXT NOT NULL,
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      visitor_name TEXT NOT NULL,
      visitor_phone TEXT NOT NULL,
      visitor_email TEXT NOT NULL,
      travel_period TEXT NOT NULL,
      group_size INTEGER NOT NULL DEFAULT 2,
      note TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Mới tiếp nhận',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
  db.exec("BEGIN IMMEDIATE");
  try {
    const columns = db.prepare("PRAGMA table_info(destinations)").all();
    if (!columns.some(col => col.name === "point_json")) {
      db.exec("ALTER TABLE destinations ADD COLUMN point_json TEXT");
      const update = db.prepare("UPDATE destinations SET point_json = ? WHERE slug = ?");
      for (const [slug, point] of Object.entries(startPoints)) update.run(JSON.stringify(point), slug);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function seedInitialData(db: DatabaseSync): void {
  const now = new Date().toISOString();

  // Seed default admin if none exists
  const adminCountRow = db.prepare("SELECT COUNT(*) AS count FROM admins").get() as {
    count: number;
  };
  if (adminCountRow.count === 0 && process.env.ADMIN_PASSWORD) {
    const defaultUsername = process.env.ADMIN_USERNAME || "admin";
    const defaultPassword = process.env.ADMIN_PASSWORD;
    db.prepare(
      "INSERT INTO admins (username, display_name, password_hash, created_at) VALUES (?, ?, ?, ?)"
    ).run(defaultUsername, "Biên Tập Viên Krung", hashPassword(defaultPassword), now);
  }

  // Ensure internal session secret exists if env SESSION_SECRET isn't configured
  const secretRow = db
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get("__session_secret") as { value: string } | undefined;
  if (!secretRow) {
    db.prepare("INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)").run(
      "__session_secret",
      crypto.randomBytes(32).toString("hex"),
      now
    );
  }

  // Seed site settings
  const insertSetting = db.prepare(
    "INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)"
  );
  for (const [key, value] of Object.entries(DEFAULT_SITE_SETTINGS)) {
    insertSetting.run(key, String(value), now);
  }

  // Seed hero slides
  const heroCount = db.prepare("SELECT COUNT(*) AS count FROM hero_slides").get() as {
    count: number;
  };
  if (heroCount.count === 0) {
    const insertHero = db.prepare(`
      INSERT INTO hero_slides (
        slide_order, title_lines, title_variant, photo_url, photo_position,
        caption_title, caption_desc, thumb_url, thumb_label, is_active, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const slide of SEED_HERO_SLIDES) {
      insertHero.run(
        slide.slideOrder,
        JSON.stringify(slide.titleLines),
        slide.titleVariant,
        slide.photoUrl,
        slide.photoPosition,
        slide.captionTitle,
        slide.captionDesc,
        slide.thumbUrl,
        slide.thumbLabel,
        slide.isActive ? 1 : 0,
        now
      );
    }
  }

  // Seed destinations
  const destCount = db.prepare("SELECT COUNT(*) AS count FROM destinations").get() as {
    count: number;
  };
  const insertedDestinationIds: number[] = [];
  if (destCount.count === 0) {
    const insertDest = db.prepare(`
      INSERT INTO destinations (
        slug, name, area, district_key, category_key, category_label, point_json,
        best_time, duration_suggest, rating, reviews_count, likes_count,
        photo700, photo1400, gallery_json, tagline, about,
        highlights_json, tips_json, featured, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const dest of SEED_DESTINATIONS) {
      const res = insertDest.run(
        dest.slug,
        dest.name,
        dest.area,
        dest.districtKey,
        dest.categoryKey,
        dest.categoryLabel,
        JSON.stringify(startPoints[dest.slug] ?? null),
        dest.bestTime,
        dest.durationSuggest,
        "—",
        0,
        0,
        dest.photo700,
        dest.photo1400,
        JSON.stringify(dest.gallery),
        dest.tagline,
        dest.about,
        JSON.stringify(dest.highlights),
        JSON.stringify(dest.tips),
        dest.featured ? 1 : 0,
        dest.isPublished ? 1 : 0,
        now,
        now
      );
      insertedDestinationIds.push(Number(res.lastInsertRowid));
    }
  }

  // Seed articles
  const articleCount = db.prepare("SELECT COUNT(*) AS count FROM articles").get() as {
    count: number;
  };
  if (articleCount.count === 0) {
    const insertArticle = db.prepare(`
      INSERT INTO articles (
        slug, badge, read_time, category, title, subtitle, content,
        cover_url, author, author_avatar, season_tag, related_destination_id,
        highlights_json, itinerary_json, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const art of SEED_ARTICLES) {
      let relatedId: number | null = art.relatedDestinationId;
      if (relatedId && insertedDestinationIds.length > 0) {
        relatedId = insertedDestinationIds[relatedId - 1] ?? insertedDestinationIds[0];
      } else if (relatedId) {
        const exists = db
          .prepare("SELECT id FROM destinations WHERE id = ?")
          .get(relatedId) as { id: number } | undefined;
        relatedId = exists ? exists.id : null;
      }

      insertArticle.run(
        art.slug,
        art.badge,
        art.readTime,
        art.category,
        art.title,
        art.subtitle,
        art.content,
        art.coverUrl,
        art.author,
        art.authorAvatar,
        art.seasonTag,
        relatedId,
        JSON.stringify(art.highlights),
        JSON.stringify(art.itinerary),
        art.isPublished ? 1 : 0,
        now,
        now
      );
    }
  }

  // Seed experiences
  const expCount = db.prepare("SELECT COUNT(*) AS count FROM experiences").get() as {
    count: number;
  };
  if (expCount.count === 0) {
    const insertExp = db.prepare(`
      INSERT INTO experiences (
        slug, title, timing, tag_label, area, image_url, description, is_published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const exp of SEED_EXPERIENCES) {
      insertExp.run(
        exp.slug,
        exp.title,
        exp.timing,
        exp.tagLabel,
        exp.area,
        exp.imageUrl,
        exp.description,
        exp.isPublished ? 1 : 0,
        exp.sortOrder
      );
    }
  }

}

export function getDb(): DatabaseSync {
  if (!globalForDb.__krungDb) {
    const dbPath = getDatabasePath();
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const db = new DatabaseSync(dbPath);
    initSchema(db);
    globalForDb.__krungDb = db;
  }

  if (!globalForDb.__krungSeeded) {
    seedInitialData(globalForDb.__krungDb);
    globalForDb.__krungSeeded = true;
  }

  return globalForDb.__krungDb;
}
