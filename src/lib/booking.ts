import type { CabinClass, FlightItem } from "@/types/flight";
export const baggageFees = {
  "Tiêu chuẩn hãng (0₫)": 0,
  "Mua thêm +15kg / khách (+450.000₫)": 450000,
  "Mua thêm +20kg / khách (+650.000₫)": 650000,
  "Mua thêm +30kg / khách (+950.000₫)": 950000,
};

export function flightTotal(
  price: number,
  adults: number,
  children: number,
  infants: number,
  baggage: string,
) {
  const fee = baggageFees[baggage as keyof typeof baggageFees] ?? 0;
  return (
    adults * price +
    children * Math.round(price * 0.75) +
    infants * Math.round(price * 0.1) +
    (adults + children) * fee
  );
}

export function vietnamDay(now = Date.now()) {
  return new Date(now + 7 * 3600000).toISOString().slice(0, 10);
}

// All departure airports in the catalog use Vietnam time.
export function scheduledFlight(
  flight: FlightItem,
  date = "",
  back = "",
  passengers = 1,
  cabin?: CabinClass,
  now = Date.now(),
): FlightItem[] {
  if (back && flight.tripType !== "ROUND_TRIP") return [];
  const schedules = (flight.schedules ?? []).filter(
    (s) =>
      (!date || s.date === date) &&
      (!back || s.date <= back) &&
      Date.parse(s.date + "T" + flight.outbound.departTime + "+07:00") > now &&
      s.seatsLeft >= passengers &&
      (cabin
        ? s.cabinPrices[cabin] > 0
        : Object.values(s.cabinPrices).some((price) => price > 0)),
  );
  if (!schedules.length) return [];
  const first = schedules[0];
  return [
    {
      ...flight,
      schedules,
      departureDates: schedules.map((s) => s.date),
      seatsLeft: first.seatsLeft,
      cabinPrices: first.cabinPrices,
    },
  ];
}
