import { z } from "zod";
import { baggageFees } from "@/lib/booking";
export const email = z.email().max(254).toLowerCase();
export const name = z.string().trim().min(1).max(120);
export const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 .()-]{8,22}$/)
  .refine((v) => v.replace(/\D/g, "").length >= 8);
const text = z.string().trim().max(3000).default("");
const contact = z.object({ fullName: name, email, phone });
const travelers = contact.extend({
  adults: z.int().min(1).max(500),
  children: z.int().min(0).max(100),
  infants: z.int().min(0).max(100),
  requestId: z.uuid(),
  quotedTotal: z.int().nonnegative(),
  note: text,
  agreed: z.literal(true),
});
const comboInput = travelers.extend({
  comboId: name,
  departureDate: z.iso.date(),
  pickupCity: name,
  roomPref: text,
  dietaryNote: text,
  organizationName: text,
  budgetPerPax: text,
  miceNeeds: text,
});
const flightInput = travelers.extend({
  flightId: name,
  departDate: z.iso.date(),
  returnDate: z.iso.date().optional(),
  cabinClass: z.enum(["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS"]),
  extraBaggage: z.enum(Object.keys(baggageFees)),
  seatPreference: text,
  mealPreference: text,
});
const inquiry = contact.extend({
  topic: name,
  message: z.string().trim().min(1).max(5000),
});

export const operation = z.discriminatedUnion("op", [
  z.strictObject({
    op: z.literal("requestCancel"),
    id: z.uuid(),
    version: z.iso.datetime({ offset: true }),
  }),
  z.object({ op: z.literal("combo"), input: comboInput }),
  z.object({ op: z.literal("flight"), input: flightInput }),
  z.object({ op: z.literal("inquiry"), input: inquiry }),
  z.object({
    op: z.literal("favorite"),
    input: z.union([
      z.strictObject({ combo: name, saved: z.boolean() }),
      z.strictObject({ flight: name, saved: z.boolean() }),
    ]),
  }),
  z.object({
    op: z.literal("read"),
    id: z.uuid().optional(),
    admin: z.boolean().optional(),
  }),
  z.object({ op: z.literal("dismiss"), id: z.uuid() }),
  z.object({
    op: z.literal("recent"),
    recent: z.array(z.string().max(120)).max(5),
  }),
  z.object({
    op: z.literal("savePlans"),
    trips: z.array(z.unknown()).min(1).max(100),
    index: z.int().nonnegative(),
    revision: z.int().nonnegative(),
  }),
]);
