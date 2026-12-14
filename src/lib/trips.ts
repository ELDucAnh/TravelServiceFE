export type Stop = { id: number; time: string; cost: number; minutes: number };
export type Plan = {
  name: string;
  start: string;
  people: number;
  days: Stop[][];
  limit: number;
  extra: number;
  rate: number;
  checked: number[];
};
export const tasks = [
  "Kiểm tra hộ chiếu và giấy tờ nhập cảnh",
  "Lưu vé máy bay và xác nhận chỗ ở",
  "Chuẩn bị tiền baht và thẻ thanh toán",
  "Cài SIM hoặc eSIM, tải bản đồ ngoại tuyến",
  "Đóng gói thuốc cá nhân và đồ dùng cần thiết",
  "Kiểm tra hành lý, sạc và bộ chuyển đổi",
];
export function blank(): Plan {
  return {
    name: "Bangkok",
    start: "",
    people: 2,
    days: [[]],
    limit: 0,
    extra: 0,
    rate: 750,
    checked: [],
  };
}
const stops = [
  ["song-chao-phraya-khlong-san", "17:00", 500, 150],
  ["vuon-nhiet-doi-thonburi", "10:00", 300, 120],
  ["duong-chan-troi-sathorn", "10:00", 150, 60],
  ["pho-dem-silom-lumpini", "07:30", 100, 90],
  ["pho-co-bang-rak-charoen-krung", "09:00", 150, 60],
  ["pho-ca-phe-thonglor-sukhumvit", "14:30", 450, 120],
  ["dai-lo-nghe-thuat-charoen-krung", "11:30", 250, 90],
  ["oc-dao-xanh-bang-kachao-bang-na", "08:00", 350, 180],
] as const;
export const samples = {
  3: [
    [1, 0],
    [4, 6, 5],
    [3, 2],
  ],
  4: [[1, 0], [4, 6], [3, 2, 5], [7]],
  5: [[1, 0], [4, 6], [3, 2], [7], [5]],
};
export function sample(
  n: keyof typeof samples,
  places: { slug: string; id: number }[],
): Plan | undefined {
  const days = samples[n].map((day) =>
    day.flatMap((i) => {
      const [slug, time, cost, minutes] = stops[i];
      const place = places.find((d) => d.slug === slug);
      return place ? [{ id: place.id, time, cost, minutes }] : [];
    }),
  );
  if (days.some((day) => !day.length)) return;
  return { ...blank(), name: "Bangkok " + n + "N" + (n - 1) + "Đ", days };
}

function check(ok: unknown): asserts ok {
  if (!ok) throw Error("Invalid trip");
}
function amount(value: number, max = 999999999) {
  check(Number.isInteger(value) && value >= 0 && value <= max);
  return value;
}
export function parsePlan(p: Plan): Plan {
  const { name, start, people, limit, extra, rate, checked, days } = { ...blank(), ...p };
  check(p && Array.isArray(p.days) && days.length && typeof name === "string" && name.length <= 60);
  check(
    typeof start === "string" &&
      (!start ||
        (/^\d{4}-\d\d-\d\d$/.test(start) && new Date(start).toISOString().slice(0, 10) === start)),
  );
  check(amount(people, 20) && amount(rate, 100000));
  check(Array.isArray(checked) && checked.every((i) => Number.isInteger(i) && tasks[i]));
  return {
    name,
    start,
    people,
    limit: amount(limit),
    extra: amount(extra),
    rate,
    checked: [...new Set(checked)],
    days: days.map((day) => {
      check(Array.isArray(day) && new Set(day.map((s) => s.id)).size === day.length);
      return day.map(({ id, time, cost, minutes = 90 }) => {
        check(
          Number.isSafeInteger(id) &&
            id > 0 &&
            typeof time === "string" &&
            (!time || /^([01]\d|2[0-3]):[0-5]\d$/.test(time)) &&
            amount(minutes, 1440),
        );
        return { id, time, cost: amount(cost, 9999999), minutes };
      });
    }),
  };
}
export function encodeTrip(plan: Plan) {
  const bytes = new TextEncoder().encode(JSON.stringify({ ...plan, checked: [] }));
  if (bytes.length > 24000) throw Error("Long trip");
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
export function decodeTrip(code: string) {
  check(code.length <= 32000);
  const raw = atob(code.replaceAll("-", "+").replaceAll("_", "/"));
  const plan = parsePlan(
    JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(
        Uint8Array.from(raw, (x) => x.charCodeAt(0)),
      ),
    ),
  );
  check(plan.days.length <= 366 && plan.days.every((day) => day.length <= 100));
  return { ...plan, checked: [] };
}
function clock(time: string) {
  return +time.slice(0, 2) * 60 + +time.slice(3);
}
type Venue = {
  stop: string;
  hours: string;
  window: [number, number];
  closed?: number;
  ends?: Partial<Record<number, number>>;
};
export function conflicts(plan: Plan, venue: (id: number) => Venue | undefined) {
  const warnings = plan.days.map((day) => day.map(() => [] as string[]));
  const intervals: { start: number; end: number; issues: string[]; label: string }[] = [];
  plan.days.forEach((day, i) => {
    const weekday = plan.start ? (new Date(plan.start).getUTCDay() + i) % 7 : undefined;
    day.forEach((s, k) => {
      const issues = warnings[i][k];
      const v = venue(s.id);
      if (v) {
        const [open, close] = v.window;
        const end = weekday === undefined ? close : (v.ends?.[weekday] ?? close);
        const at = clock(s.time);
        const arrival = end > 1440 && at < end - 1440 ? at + 1440 : at;
        if (weekday !== undefined && v.closed === weekday)
          issues.push(v.stop + " đóng cửa ngày này.");
        else if (s.time && (arrival < open || arrival >= end || arrival + s.minutes > end))
          issues.push(
            "Ngoài giờ mở cửa hoặc quá giờ đóng cửa của " + v.stop + " (" + v.hours + ").",
          );
      }
      if (!s.time) return;
      const start = i * 1440 + clock(s.time);
      const label = "ngày " + (i + 1) + ", điểm " + (k + 1);
      for (const other of intervals)
        if (start < other.end && start + s.minutes > other.start) {
          issues.push("Trùng giờ với " + other.label + ".");
          other.issues.push("Trùng giờ với " + label + ".");
        }
      intervals.push({ start, end: start + s.minutes, issues, label });
    });
  });
  return warnings;
}

// Keep the first stop and time slots. Reverse subsequences only when the path gets shorter.
export function optimize(day: Stop[], km: (a: Stop, b: Stop) => number) {
  const route = [...day];
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 1; i < route.length - 1; i++)
      for (let j = i + 1; j < route.length; j++) {
        const a = route[i - 1],
          b = route[i],
          c = route[j],
          d = route[j + 1];
        if (km(a, b) + (d ? km(c, d) : 0) > km(a, c) + (d ? km(b, d) : 0) + 0.0001) {
          route.splice(i, j - i + 1, ...route.slice(i, j + 1).reverse());
          changed = true;
        }
      }
  }
  const times = day.map((s) => s.time).sort((a, b) => (a || "24:00").localeCompare(b || "24:00"));
  return route.map((s, i) => ({ ...s, time: times[i] }));
}
