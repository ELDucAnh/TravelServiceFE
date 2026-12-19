import type { ComboPackage } from "@/types/combo";
import type { FlightItem } from "@/types/flight";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { vietnamDay } from "@/lib/booking";

export async function catalog(client: SupabaseClient<Database>) {
  const [packages, routes] = await Promise.all([
    client
      .from("combos")
      .select("*,combo_departures(*)")
      .order("created_at", { ascending: false })
      .order("id"),
    client
      .from("flights")
      .select("*,flight_schedules(*)")
      .order("created_at", { ascending: false })
      .order("id"),
  ]);
  const combos: ComboPackage[] = (packages.data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    type: c.type as ComboPackage["type"],
    destinationId: c.destination_id,
    days: c.days,
    nights: c.nights,
    priceFrom: c.price_from,
    originalPrice: c.original_price ?? c.price_from,
    coverImage: c.cover_image,
    gallery: c.gallery,
    summary: c.summary,
    includes: c.includes,
    excludes: c.excludes,
    itinerary: c.itinerary as unknown as ComboPackage["itinerary"],
    hotels: c.hotels as unknown as ComboPackage["hotels"],
    flightInfo: c.flight_info ?? "",
    departureCities: c.departure_cities,
    minPax: c.min_pax,
    maxPax: c.max_pax,
    rating: c.rating ?? 0,
    reviewsCount: c.reviews_count ?? 0,
    featured: c.featured,
    published: c.published,
    departures: c.combo_departures
      .filter((d) => d.published)
      .sort((a, b) => a.start_date.localeCompare(b.start_date))
      .map((d) => ({
        id: d.id,
        startDate: d.start_date,
        seatsLeft: d.seats_left,
        capacity: d.capacity,
        priceAdult: d.price_adult,
        priceChild: d.price_child,
      })),
  }));
  const flights: FlightItem[] = (routes.data ?? []).map((f) => {
    const schedules = f.flight_schedules
      .filter((s) => s.published)
      .sort((a, b) => a.depart_date.localeCompare(b.depart_date))
      .map((s) => ({
        date: s.depart_date,
        seatsLeft: s.seats_left,
        capacity: s.capacity,
        cabinPrices: {
          ECONOMY: s.economy,
          PREMIUM_ECONOMY: s.premium_economy ?? 0,
          BUSINESS: s.business ?? 0,
        },
      }));
    const first =
      schedules.find((s) => s.date >= vietnamDay() && s.seatsLeft) ??
      schedules[0];
    return {
      id: f.id,
      code: f.code,
      airline: f.airline,
      airlineCode: f.airline_code,
      airlineColor: f.airline_color ?? "#0c4a6e",
      destinationId: f.destination_id,
      tripType: f.trip_type as FlightItem["tripType"],
      outbound: f.outbound as unknown as FlightItem["outbound"],
      inbound: f.inbound as unknown as FlightItem["inbound"],
      stops: f.stops,
      originalPrice: f.original_price ?? 0,
      baggageCarryOn: f.baggage_carry_on ?? "",
      baggageChecked: f.baggage_checked ?? "",
      mealIncluded: f.meal_included,
      refundable: f.refundable,
      changeable: f.changeable,
      fareRules: f.fare_rules,
      featured: f.featured,
      published: f.published,
      rating: f.rating ?? 0,
      departureDates: schedules.map((s) => s.date),
      schedules,
      seatsLeft: first?.seatsLeft ?? 0,
      cabinPrices: first?.cabinPrices ?? {
        ECONOMY: 0,
        PREMIUM_ECONOMY: 0,
        BUSINESS: 0,
      },
    };
  });
  return { combos, flights, unavailable: !!packages.error || !!routes.error };
}
