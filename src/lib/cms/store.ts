import { imageUrl } from "@/lib/media";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

const name = z.string().trim().min(1).max(300);
const money = z.int().nonnegative().max(100000000000);
const capacity = z.int().nonnegative().max(100000);
const common = {
  destinationId: name,
  published: z.boolean(),
  featured: z.boolean(),
  originalPrice: money,
  rating: z.number().min(0).max(5),
};
const lines = z.array(z.string().max(5000)).max(100);
const photo = z.string().trim().refine(imageUrl);
const combo = z.object({
  ...common,
  title: name,
  slug: name.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  type: z.enum(["CA_NHAN", "GIA_DINH", "DOAN", "HONEYMOON", "CAO_CAP"]),
  days: z.int().positive(),
  nights: z.int().nonnegative(),
  priceFrom: money,
  coverImage: photo,
  gallery: z.array(photo).max(100),
  summary: z.string().max(10000),
  includes: lines,
  excludes: lines,
  flightInfo: z.string(),
  departureCities: z.array(name).min(1),
  minPax: z.int().positive(),
  maxPax: z.int().positive(),
  reviewsCount: z.int().nonnegative(),
  itinerary: z.array(
    z.object({
      day: z.string(),
      title: z.string(),
      detail: z.string(),
      meals: z.string(),
      image: z.union([photo, z.literal("")]).optional(),
      highlights: z.array(z.string().max(400)).max(12).optional(),
    }),
  ),
  hotels: z.array(
    z.object({
      name: z.string(),
      stars: z.number(),
      area: z.string(),
      image: z.union([photo,z.literal("")]),
      note: z.string(),
      mapUrl: z.string().max(1000).optional(),
    }),
  ),
  departures: z
    .array(
      z.object({
        startDate: z.iso.date(),
        seatsLeft: capacity,
        capacity: capacity.optional(),
        priceAdult: money,
        priceChild: money,
      }),
    )
    .min(1),
});
const segment = z.object({
  flightNumber: name,
  aircraft: name,
  departAirport: name,
  departCity: name,
  departTime: name,
  arriveAirport: name,
  arriveCity: name,
  arriveTime: name,
  durationMinutes: z.int().positive(),
  terminalDepart: z.string().optional(),
  terminalArrive: z.string().optional(),
  nextDayArrival: z.boolean().optional(),
  layoverAirport: z.string().optional(),
  layoverCity: z.string().optional(),
  layoverMinutes: z.int().optional(),
});
const flight = z.object({
  ...common,
  code: name,
  airline: name,
  airlineCode: name,
  airlineColor: name,
  tripType: z.enum(["ROUND_TRIP", "ONE_WAY"]),
  outbound: segment,
  inbound: segment.optional(),
  stops: z.int().nonnegative(),
  baggageCarryOn: z.string(),
  baggageChecked: z.string(),
  mealIncluded: z.boolean(),
  refundable: z.boolean(),
  changeable: z.boolean(),
  fareRules: lines,
  seatsLeft: capacity,
  departureDates: z.array(z.iso.date()).min(1),
  cabinPrices: z.object({
    ECONOMY: money,
    PREMIUM_ECONOMY: money,
    BUSINESS: money,
  }),
});
const flags = z.union([
  z.strictObject({ published: z.boolean() }),
  z.strictObject({ featured: z.boolean() }),
]);
export const change = z.discriminatedUnion("op", [
  z.object({ op: z.literal("combo"), id: name.optional(), input: combo }),
  z.object({ op: z.literal("flight"), id: name.optional(), input: flight }),
  z.object({
    op: z.literal("toggle"),
    id: name,
    table: z.enum(["combos", "flights"]),
    input: flags,
  }),
  z.object({
    op: z.literal("delete"),
    id: name,
    table: z.enum(["combos", "flights", "inquiries"]),
  }),
  z.object({
    op: z.literal("booking"),
    id: z.uuid(),
    status: z.enum([
      "MOI",
      "DA_LIEN_HE",
      "DA_XAC_NHAN",
      "DA_XUAT_VE",
      "HOAN_THANH",
      "HUY",
    ]),
    note: z.string().trim().max(4000),
    version: z.iso.datetime({ offset: true }),
    pnr: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{5,10}$/)
      .optional(),
  }),
  z.object({
    op: z.literal("reply"),
    id: z.uuid(),
    status: z.enum(["MOI", "DANG_XU_LY", "DA_PHAN_HOI"]),
    note: z.string().max(8000),
  }),
]);

function columns(row: object): Json {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase()),
      value,
    ]),
  );
}

export async function writeChange(action: z.infer<typeof change>) {
  const db = await createClient();
  const { id } = action;
  switch (action.op) {
    case "delete":
      return db
        .from(action.table)
        .delete()
        .eq("id", action.id)
        .select("id")
        .single();
    case "toggle":
      return db
        .from(action.table)
        .update(action.input)
        .eq("id", action.id)
        .select("id")
        .single();
    case "booking": {
      const status = (
        {
          MOI: "PENDING",
          DA_LIEN_HE: "CONTACTED",
          DA_XAC_NHAN: "CONFIRMED",
          DA_XUAT_VE: "CONFIRMED",
          HUY: "CANCELLED",
          HOAN_THANH: "COMPLETED",
        } as const
      )[action.status];
      return db
        .from("bookings")
        .update({
          status,
          customer_message: action.note,
          cancel_requested_at: null,
          ...(action.pnr && { pnr: action.pnr }),
          ...(action.status === "DA_XUAT_VE" && { ticket_issued: true }),
        })
        .eq("id", action.id)
        .eq("updated_at", action.version)
        .select("id")
        .single();
    }
    case "reply": {
      const status = (
        {
          MOI: "PENDING",
          DANG_XU_LY: "IN_PROGRESS",
          DA_PHAN_HOI: "REPLIED",
        } as const
      )[action.status];
      return db
        .from("inquiries")
        .update({ status, admin_reply: action.note })
        .eq("id", action.id)
        .select("id")
        .single();
    }
    case "combo": {
      const { departures, ...row } = action.input;
      const dates = departures.map((d) => ({
        date: d.startDate,
        capacity: d.capacity ?? d.seatsLeft,
        price_adult: d.priceAdult,
        price_child: d.priceChild,
      }));
      return db.rpc("save_product", {
        product: "combo",
        target: id ?? "",
        payload: columns(row),
        dates,
      });
    }
    case "flight": {
      const { departureDates, cabinPrices, seatsLeft, ...row } = action.input;
      const dates = departureDates.map((date) => ({
        date,
        capacity: seatsLeft,
        economy: cabinPrices.ECONOMY,
        premium_economy: cabinPrices.PREMIUM_ECONOMY,
        business: cabinPrices.BUSINESS,
      }));
      return db.rpc("save_product", {
        product: "flight",
        target: id ?? "",
        payload: columns(row),
        dates,
      });
    }
  }
}
