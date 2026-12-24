import test from "node:test";
import assert from "node:assert/strict";
import {
  dashboardReport,
  favoritePlaces,
  periodRange,
} from "../src/lib/dashboard.ts";

test("Vietnamese calendar, Monday start, leap month and year boundaries", () => {
  const week = periodRange("week", "2027-01-03");
  assert.equal(week.first, "2026-12-28");
  assert.equal(week.last, "2027-01-03");
  assert.equal(week.next, "2027-01-04");
  assert.equal(periodRange("week", week.previous).first, "2026-12-21");
  const month = periodRange("month", "2028-02-29");
  assert.equal(month.bins.length, 29);
  assert.equal(month.next, "2028-03-01");
  assert.equal(periodRange("month", month.previous).first, "2028-01-01");
  const empty = dashboardReport([], [], "day", "2026-12-31");
  assert.equal(empty.total, 0);
  assert.equal(empty.value, 0);
  assert.deepEqual(empty.topCombos, []);
});

test("Bookings are counted once by local creation time and current status", () => {
  const combo = {
    comboId: "a",
    comboTitle: "A",
    estimatedTotal: 1500000,
    status: "DA_XAC_NHAN",
  };
  const orders = [
    { ...combo, createdAt: "2026-12-18T16:59:59Z" },
    { ...combo, createdAt: "2026-12-18T17:00:00Z" },
    {
      ...combo,
      createdAt: "2026-12-19T23:59:59+07:00",
      status: "HUY",
      comboTitle: "New A",
    },
    { ...combo, createdAt: "2026-12-19T17:00:00Z" },
    {
      ...combo,
      createdAt: "2026-12-19T16:00:00Z",
      status: "MOI",
      comboId: "b",
    },
  ];
  const flight = {
    createdAt: "2026-12-19T00:35:00+07:00",
    estimatedTotal: 3600000,
  };
  const flights = [
    { ...flight, status: "DA_XUAT_VE" },
    { ...flight, status: "DA_LIEN_HE" },
  ];
  const report = dashboardReport(orders, flights, "day", "2026-12-19");
  assert.equal(report.total, 5);
  assert.equal(report.confirmed, 2);
  assert.equal(report.value, 5100000);
  assert.equal(report.cancelled, 1);
  assert.equal(report.range.bins[0].combos, 1);
  assert.equal(report.range.bins[0].flights, 2);
  assert.equal(report.range.bins[23].combos, 2);
  assert.deepEqual(report.topCombos[0], { id: "a", name: "New A", count: 2 });
  const week = dashboardReport(orders, flights, "week", "2026-12-19");
  assert.equal(week.range.bins[5].combos, 3);
  assert.equal(week.range.bins[5].flights, 2);
  assert.equal(week.total, 7);
  const month = dashboardReport(orders, flights, "month", "2026-12-19");
  assert.equal(month.range.bins[19].combos, 1);
});

test("Place ranking excludes zeros, sorts by saves and caps at five", () => {
  const places = Array.from({ length: 7 }, (_, id) => ({
    id,
    name: String(id),
    likesCount: id,
  }));
  assert.deepEqual(
    favoritePlaces(places).map((p) => p.count),
    [6, 5, 4, 3, 2],
  );
  assert.deepEqual(favoritePlaces(places.slice(0, 1)), []);
});

test("Completed orders still contribute to the confirmed value", () => {
  const item = {
    createdAt: "2026-12-10T15:00:00Z",
    status: "HOAN_THANH",
    estimatedTotal: 1000000,
  };
  const report = dashboardReport([], [item], "day", "2026-12-10");
  assert.equal(report.confirmed, 1);
  assert.equal(report.value, 1000000);
});
