import type { ComboRegistration } from "@/types/combo";
import type { FlightBooking } from "@/types/flight";
import type { Destination } from "@/types/krung";

export type Period = "day" | "week" | "month";
const hour = 3_600_000;
const day = 24 * hour;
const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const dateKey = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const pad = (n: number) => String(n).padStart(2, "0");
export const displayDate = (iso: string) => iso.split("-").reverse().join("/");

// Calendar arithmetic uses UTC dates as labels. Only the query bounds represent real instants.
export function periodRange(period: Period, anchor: string) {
  const calendar = new Date(anchor + "T00:00:00Z");
  const month = calendar.getUTCMonth();
  const year = calendar.getUTCFullYear();
  const monday = (calendar.getUTCDay() + 6) % 7;
  const start =
    period === "month"
      ? Date.UTC(year, month, 1)
      : calendar.getTime() - (period === "week" ? monday * day : 0);
  const end =
    period === "month"
      ? Date.UTC(year, month + 1, 1)
      : start + (period === "week" ? 7 : 1) * day;
  const first = dateKey(start);
  const last = dateKey(end - day);
  const label =
    period === "month"
      ? `Tháng ${pad(month + 1)}/${year}`
      : period === "week"
        ? `${displayDate(first)} – ${displayDate(last)}`
        : displayDate(first);

  return {
    first,
    last,
    label,
    previous: dateKey(start - day),
    next: dateKey(end),
    startTime: Date.parse(first + "T00:00:00+07:00"),
    endTime: Date.parse(dateKey(end) + "T00:00:00+07:00"),
    bins: Array.from(
      { length: period === "day" ? 24 : (end - start) / day },
      (_, i) => ({
        label:
          period === "day"
            ? pad(i) + "h"
            : period === "week"
              ? weekdays[i]
              : pad(i + 1),
        detail:
          period === "day"
            ? pad(i) + "h – " + pad(i + 1) + "h"
            : displayDate(dateKey(start + i * day)),
        combos: 0,
        flights: 0,
      }),
    ),
  };
}

export function dashboardReport(
  registrations: ComboRegistration[],
  bookings: FlightBooking[],
  period: Period,
  anchor: string,
) {
  const range = periodRange(period, anchor);
  const counts = new Map<string, { id: string; name: string; count: number }>();
  let confirmed = 0,
    cancelled = 0,
    value = 0;

  function collect<T extends ComboRegistration | FlightBooking>(
    orders: T[],
    kind: "combos" | "flights",
  ) {
    return orders
      .filter((order) => {
        const time = Date.parse(order.createdAt);
        if (!(time >= range.startTime && time < range.endTime)) return false;
        range.bins[
          Math.floor((time - range.startTime) / (period === "day" ? hour : day))
        ][kind]++;
        if (
          order.status === "DA_XAC_NHAN" ||
          order.status === "DA_XUAT_VE" ||
          order.status === "HOAN_THANH"
        ) {
          confirmed++;
          value += order.estimatedTotal;
        } else if (order.status === "HUY") cancelled++;
        return true;
      })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }

  const combos = collect(registrations, "combos");
  const flights = collect(bookings, "flights");
  for (const order of combos) {
    const item = counts.get(order.comboId);
    if (item) item.count++;
    else
      counts.set(order.comboId, {
        id: order.comboId,
        name: order.comboTitle,
        count: 1,
      });
  }
  const topCombos = [...counts.values()].sort(rank).slice(0, 5);
  return {
    range,
    combos,
    flights,
    topCombos,
    confirmed,
    cancelled,
    value,
    total: combos.length + flights.length,
  };
}

function rank(
  a: { count: number; name: string },
  b: { count: number; name: string },
) {
  return b.count - a.count || a.name.localeCompare(b.name, "vi");
}

export function favoritePlaces(
  places: Pick<Destination, "id" | "name" | "likesCount">[],
) {
  return places
    .filter((p) => p.likesCount > 0)
    .map((p) => ({ id: p.id, name: p.name, count: p.likesCount }))
    .sort(rank)
    .slice(0, 5);
}
