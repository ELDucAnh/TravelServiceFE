import { visits } from "../src/data/visits.ts";
import { SEED_ASIA_DESTINATIONS } from "../src/data/asiaCombos.ts";
import { ORIGIN_AIRPORTS, DESTINATION_AIRPORTS } from "../src/data/flightsData.ts";
import { SEED_INFO_ARTICLES, SEED_FAQS, TRAVEL_POLICIES, AIRLINE_BAGGAGE_RULES, ASIA_VISA_REQUIREMENTS } from "../src/data/infoData.ts";
import { startPoints } from "../src/data/startPoints.ts";
import {
  SEED_DESTINATIONS,
  DEFAULT_SITE_SETTINGS, TESTIMONIALS,
} from "../src/data/krungData.ts";
import { randomUUID, createHash } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";

// Local HTTP fixture. Next.js uses the real SSR client and cookie handling.
// PostgreSQL policies and RPC permissions are tested separately in supabase/check.sql.
export const directorySeed = {
  baggage: AIRLINE_BAGGAGE_RULES,
  visa: ASIA_VISA_REQUIREMENTS,
  policies: TRAVEL_POLICIES,
  testimonials: TESTIMONIALS,
  airports: { origins: ORIGIN_AIRPORTS, destinations: DESTINATION_AIRPORTS },
};

export async function startAuth(
  t,
  { bookings = [], flights = [], combos = [], banners = [] } = {},
) {
  const password = randomUUID();
  const accounts = ["ADMIN", "STAFF", "CUSTOMER"].map((role) => {
    const id = randomUUID();
    const created_at = new Date().toISOString();
    const email = role.toLowerCase() + "@example.test";
    return {
      user: {
        id,
        email,
        created_at,
        app_metadata: { provider: "email" },
        user_metadata: { role: "ADMIN" },
      },
      profile: {
        id,
        role,
        created_at,
        name: role,
        phone: "",
        avatar_url: null,
      },
      password,
    };
  });
  const now = new Date().toISOString();
  const personal = new Map();
  const ratings = new Map();
  const favorites = new Set();
  const reads = {};
  const catalog = {
    combos,
    flights,
    bookings,
    experiences: [],
    inquiries: [],
    places: SEED_DESTINATIONS.map((d, i) => ({
      ...d,
      visit: visits[d.slug],
      id: i + 1,
      district_key: d.districtKey,
      category_key: d.categoryKey,
      category_label: d.categoryLabel,
      best_time: d.bestTime,
      duration_suggest: d.durationSuggest,
      published: true,
      ...startPoints[d.slug],
    })),
    destinations: SEED_ASIA_DESTINATIONS.map(
      ({ heroImage, bestSeason, ...row }) => ({
        ...row,
        hero_image: heroImage,
        best_season: bestSeason,
        published: true,
        updated_at: now,
      }),
    ),
    articles: SEED_INFO_ARTICLES.map(({ coverImage, readMinutes, ...row }) => ({
      ...row,
      cover_image: coverImage,
      read_minutes: readMinutes,
      updated_at: now,
      created_at: now,
    })),
    banners,
    site_settings: [
      ...Object.entries(directorySeed).map(([key, value]) => ({ key, value, updated_at: now })),
      { key: "brand", value: DEFAULT_SITE_SETTINGS, updated_at: now },
      { key: "faqs", value: SEED_FAQS, updated_at: now },
    ],
  };
  const photos = new Map();
  const tokens = new Map();
  const codes = new Map();
  const server = createServer(async (req, res) => {
    const { pathname: path, searchParams } = new URL(
      req.url,
      "http://localhost",
    );
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks);
    const bucket = "/storage/v1/object/krung-media";
    const upload = path.startsWith(bucket + "/") && req.method === "POST";
    const body = upload ? {} : JSON.parse(raw.toString() || "{}");
    const reply = (data, status = 200) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    };
    const invalid = () =>
      reply(
        { message: "Invalid credentials", code: "invalid_credentials" },
        400,
      );
    const match = accounts.find((a) => a.user.email === body.email);
    if (path === "/auth/v1/signup" || path === "/auth/v1/recover") {
      const signup = path.endsWith("signup");
      const target = signup ? "/api/auth/callback" : "/dat-lai-mat-khau";
      if (
        !searchParams.get("redirect_to")?.endsWith(target) ||
        !body.code_challenge
      )
        return invalid();
      codes.set(signup ? "confirm" : "recover", {
        challenge: body.code_challenge,
        account: match,
      });
      return reply(signup ? match.user : {});
    }
    if (path === "/auth/v1/token") {
      let account = match;
      if (searchParams.get("grant_type") === "pkce") {
        const entry = codes.get(body.auth_code);
        if (
          !entry ||
          createHash("sha256")
            .update(body.code_verifier || "")
            .digest("base64url") !== entry.challenge
        )
          return invalid();
        codes.delete(body.auth_code);
        account = entry.account;
      } else if (!account || account.password !== body.password)
        return invalid();
      const access_token = randomUUID();
      tokens.set(access_token, account);
      return reply({
        access_token,
        refresh_token: randomUUID(),
        token_type: "bearer",
        expires_in: 3600,
        user: account.user,
      });
    }
    const token = req.headers.authorization?.slice(7);
    const actor = tokens.get(token);
    if (upload) {
      const key = path.slice(bucket.length + 1);
      const { filename, width, height } = JSON.parse(
        Buffer.from(req.headers["x-metadata"], "base64").toString(),
      );
      if (raw.subarray(8, 12).toString() !== "WEBP") return reply({}, 400);
      photos.set(key, {
        path: key, name: filename, width, height, createdAt: now, bytes: raw.length,
      });
      return reply({ Key: key });
    }
    if (path === bucket && req.method === "DELETE") {
      return reply(body.prefixes.filter(key => photos.delete(key)).map(name => ({ name })));
    }
    if (path === "/rest/v1/rpc/media_library") {
      const files = [...photos.values()];
      const references = [
        { url: "https://example.test/one.jpg", sources: ["Bìa combo · Bangkok"] },
        { url: "https://example.test/two.jpg", sources: ["Banner · Hà Nội"] },
      ];
      for (const file of files) {
        if (file.name === "in-use.png") references.push({
          url: "http://" + req.headers.host + "/storage/v1/object/public/krung-media/" + file.path + "?v=1",
          sources: ["Banner · Bản nháp"],
        });
      }
      return reply({ files, references });
    }
    if (path === "/rest/v1/rpc/subscribe") {
      return body.address === "qa@example.test" ? reply(null) : reply({}, 400);
    }
    if (path === "/rest/v1/rpc/travel") {
      const { p, op } = body;
      const owner = actor?.user.id || body.token;
      const ref = owner + ":" + p.place;
      const reviews = [...ratings.values()].filter((r) => r.place === p.place);
      const mine = ratings.get(ref);
      if (!personal.has(owner))
        personal.set(owner, {
          favorites: [],
          scores: {},
          recent: [],
          receipts: [],
        });
      const account = personal.get(owner);
      switch (op) {
        case "personal":
          return reply(account);
        case "workspace":
          return reply({
            bookings:
              p.admin && actor?.profile.role === "ADMIN"
                ? bookings
                : bookings.filter((b) => b.owner === owner),
            inquiries: [],
            notifications: [],
          });
        case "reserve": {
          const item = {
            owner,
            id: randomUUID(),
            code: "KT-" + (bookings.length + 1),
            user_id: actor?.user.id ?? null,
            created_at: now,
            updated_at: now,
            full_name: p.fullName,
            phone: p.phone,
            email: p.email,
            adults: p.adults,
            children: p.children,
            infants: p.infants,
            estimated_total: p.quotedTotal,
            status: "PENDING",
            history: [{ event: "STATUS", status: "PENDING", at: now }],
            options: p,
            ...(p.flightId
              ? {
                  flight_schedule_id: "flight",
                  cabin_class: p.cabinClass,
                  return_date: p.returnDate,
                  product_snapshot: {
                    flightId: p.flightId,
                    flightCode: "VN 01",
                    airline: "VN",
                    routeLabel: "SGN – BKK",
                    tripType: "ROUND_TRIP",
                    departDate: p.departDate,
                  },
                }
              : {
                  combo_departure_id: "combo",
                  product_snapshot: {
                    comboId: p.comboId,
                    comboType: combos[0].type,
                    comboTitle: combos[0].title,
                    departureDate: p.departureDate,
                  },
                }),
          };
          bookings.push(item);
          return reply(item);
        }
        case "requestCancel": {
          const order = bookings.find(
            (b) =>
              b.owner === owner && b.id === p.id && b.updated_at === p.version,
          );
          if (!order) return invalid();
          order.cancel_requested_at = now;
          order.history.push({
            event: "CANCEL_REQUEST",
            status: order.status,
            at: now,
          });
          return reply({ ok: true });
        }
        case "plans":
          return reply(account.plans || { trips: [], index: 0, revision: 0 });
        case "savePlans": {
          if (p.revision !== (account.plans?.revision ?? 0))
            return reply({ message: "Stale itinerary" }, 400);
          account.plans = { ...p, revision: p.revision + 1 };
          return reply({ revision: account.plans.revision });
        }
        case "inquiry": {
          const item = {
            id: randomUUID(),
            topic: p.topic,
            message: p.message,
            full_name: p.fullName,
            status: "PENDING",
            created_at: now,
          };
          account.receipts.push(item);
          catalog.inquiries.push(item);
          return reply(item);
        }
        case "favorite":
          if (p.saved) favorites.add(ref);
          else favorites.delete(ref);
          return reply({ ok: true });
        case "rate":
          ratings.set(ref, {
            id: randomUUID(),
            ...mine,
            place: p.place,
            score: p.score,
          });
          return reply({ ok: true });
        case "stats":
          return reply(
            Object.fromEntries(
              catalog.places.map(({ id }) => {
                const votes = [...ratings.values()].filter(
                  (r) => r.place === id,
                );
                return [
                  id,
                  {
                    rating: votes.length
                      ? votes.reduce((a, b) => a + b.score, 0) / votes.length
                      : 0,
                    reviewsCount: votes.length,
                    likesCount: [...favorites].filter((key) =>
                      key.endsWith(":" + id),
                    ).length,
                  },
                ];
              }),
            ),
          );
        case "reviews":
          return reply({
            score: mine?.score ?? null,
            items: reviews
              .filter((r) => r.comment)
              .map((r) => ({
                id: r.id,
                comment: r.comment,
                score: r.score,
                mine: Number(r === mine),
                hasPhoto: Number(!!r.photo),
              })),
          });
        case "review":
          if (!mine) return invalid();
          mine.comment = p.comment;
          mine.photo = p.remove ? null : p.photo;
          return reply({ ok: true });
        case "photo":
          return reply(reviews.find((r) => r.id === p.id)?.photo ?? null);
        default:
          return invalid();
      }
    }
    const key = path.split("/").at(-1);
    if (path.startsWith("/rest/v1/") && Object.hasOwn(catalog, key)) {
      const rows = catalog[key];
      const canEdit = ["STAFF", "ADMIN"].includes(actor?.profile.role);
      if (req.method === "GET") {
        if (!actor) reads[key] = (reads[key] ?? 0) + 1;
        if (
          searchParams.has("key") &&
          searchParams.get("key").startsWith("eq.")
        ) {
          return reply(
            rows.find((r) => "eq." + r.key === searchParams.get("key")),
          );
        }
        return reply(rows.filter((r) => r.published !== false || canEdit));
      }
      if (!canEdit) return invalid();
      if (req.method === "POST") {
        const row = {
          ...body,
          id: key === "places" ? 1000 + rows.length : randomUUID(),
          created_at: now,
          updated_at: now,
        };
        rows.push(row);
        return reply(row, 201);
      }
      const i = rows.findIndex(
        (r) =>
          "eq." + (r.id || r.key) === searchParams.get(r.id ? "id" : "key") &&
          (!searchParams.has("updated_at") ||
            "eq." + r.updated_at === searchParams.get("updated_at")),
      );
      if (i === -1) return reply([]);
      const row = rows[i];
      if (req.method === "DELETE") rows.splice(i, 1);
      else Object.assign(row, body, { updated_at: new Date().toISOString() });
      return reply(req.headers.accept?.includes("object+json") ? row : [row]);
    }
    if (!actor) return reply({ message: "Invalid session" }, 401);
    if (path === "/auth/v1/user") {
      if (req.method === "PUT") actor.password = body.password;
      return reply(actor.user);
    }
    if (path === "/auth/v1/logout") {
      tokens.delete(token);
      return reply({}, 204);
    }
    if (path === "/rest/v1/profiles") {
      if (!searchParams.has("id")) return reply(accounts.map((a) => a.profile));
      if (searchParams.get("id") !== "eq." + actor.user.id) return invalid();
      if (req.method === "PATCH") Object.assign(actor.profile, body);
      return reply(actor.profile);
    }
    if (path === "/rest/v1/rpc/set_profile_role") {
      const target = accounts.find((a) => a.user.id === body.target);
      if (!target || actor.profile.role !== "ADMIN" || target === actor)
        return invalid();
      target.profile.role = body.requested;
      return reply(null, 204);
    }
    return reply({ message: "Unexpected request" }, 404);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  return {
    password,
    settingsVersion: now,
    reads,
    env: {
      SUPABASE_SERVER_URL: "http://127.0.0.1:" + server.address().port,
      SUPABASE_SERVER_PUBLISHABLE_KEY: "sb_publishable_fixture",
    },
  };
}
