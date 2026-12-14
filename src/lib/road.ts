import type { MapPoint } from "@/types/krung";

export type Leg = { distance: number; duration: number };
export type Road = Leg & { legs: Leg[]; line: [number, number][] };
export const roadKey = (points: MapPoint[]) =>
  points.map((p) => p.lng.toFixed(5) + "," + p.lat.toFixed(5)).join(";");
export function describe(leg: Leg) {
  const km = (leg.distance / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 1 });
  const min = Math.max(1, Math.round(leg.duration / 60));
  return (
    km +
    " km · " +
    (min >= 60 ? Math.floor(min / 60) + " giờ " : "") +
    (min % 60 ? (min % 60) + " phút" : "")
  );
}

let nextRequest = 0;
const cache = new Map<string, Road>();
export async function getRoad(
  key: string,
  signal: AbortSignal,
  privateOrigin: boolean,
): Promise<Road> {
  const cached = cache.get(key);
  if (!privateOrigin && cached) return cached;
  // The public demo accepts at most one request per second.
  const start = Math.max(nextRequest, Date.now());
  nextRequest = start + 1100;
  if (start > Date.now()) await new Promise((resolve) => setTimeout(resolve, start - Date.now()));
  if (signal.aborted) throw new Error();
  const base = process.env.NEXT_PUBLIC_OSRM_URL || "https://router.project-osrm.org";
  const response = await fetch(
    base.replace(/\/$/, "") +
      "/route/v1/driving/" +
      key +
      "?overview=full&geometries=geojson&steps=false",
    {
      signal,
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "strict-origin",
    },
  );
  if (!response.ok) throw new Error();
  const data = await response.json();
  const r = data.routes?.[0];
  const valid = (x: Leg) => Number.isFinite(x.distance) && Number.isFinite(x.duration);
  if (
    data.code !== "Ok" ||
    !r ||
    !valid(r) ||
    !Array.isArray(r.legs) ||
    r.legs.length !== key.split(";").length - 1 ||
    !r.legs.every(valid) ||
    !r.geometry?.coordinates?.length
  )
    throw new Error();
  const line = r.geometry.coordinates.map(([lng, lat]: number[]) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) throw new Error();
    return [lat, lng];
  });
  const result = { distance: r.distance, duration: r.duration, line, legs: r.legs };
  if (!privateOrigin) {
    if (cache.size >= 20) cache.delete(cache.keys().next().value!);
    cache.set(key, result);
  }
  return result;
}
