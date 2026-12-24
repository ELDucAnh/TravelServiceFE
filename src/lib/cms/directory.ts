import { z } from "zod";
import { imageUrl } from "@/lib/media";

const name = z.string().trim().min(1).max(200);
const paragraph = z.string().trim().min(1).max(4000);
const lines = z.array(paragraph).min(1).max(60);
const airport = z.strictObject({
  code: name.regex(/^[A-Z]{3}$/),
  city: name,
  country: name,
  airportName: name,
  destinationId: name.optional(),
});
function unique<T>(schema: z.ZodType<T>, key: (row: T) => string) {
  return z
    .array(schema)
    .max(200)
    .refine(
      (rows) => new Set(rows.map(key)).size === rows.length,
      "Mã hoặc đường dẫn đã tồn tại trong danh sách.",
    );
}
const airports = unique(airport, (a) => a.code);
export const directory = {
  baggage: unique(
    z.strictObject({
      id: name,
      airline: name,
      airlineCode: name.regex(/^[A-Z0-9]{2,3}$/),
      color: name.regex(/^#[0-9a-f]{6}$/i),
      carryOn: paragraph,
      checkedEconomy: paragraph,
      checkedBusiness: paragraph,
      checkInOnline: paragraph,
      counterCloseBefore: paragraph,
      specialNotes: z.string().trim().max(4000),
    }),
    (r) => r.airlineCode,
  ),
  visa: unique(
    z.strictObject({
      id: name,
      country: name,
      cities: paragraph,
      slug: name.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
      visaRequired: z.boolean(),
      visaSummary: paragraph,
      maxStay: paragraph,
      processingTime: paragraph,
      passportValidity: paragraph,
      feeEstimate: paragraph,
      documents: lines,
      entryNotes: paragraph,
    }),
    (r) => r.slug,
  ),
  policies: unique(
    z.strictObject({
      id: name,
      code: name,
      title: name,
      summary: paragraph,
      highlights: lines,
      details: lines,
    }),
    (r) => r.code.toUpperCase(),
  ),
  testimonials: z
    .array(
      z.strictObject({
        name,
        trip: paragraph,
        avatar: z.string().trim().refine(imageUrl),
        quote: paragraph,
      }),
    )
    .max(100),
  airports: z.strictObject({ origins: airports, destinations: airports }),
};
export type DirectoryKey = keyof typeof directory;
