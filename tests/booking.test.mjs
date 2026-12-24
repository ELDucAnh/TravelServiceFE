import test from "node:test";
import assert from "node:assert/strict";
import { scheduledFlight } from "../src/lib/booking.ts";

const flight = {
  tripType: "ROUND_TRIP",
  outbound: { departTime: "08:00" },
  schedules: [
    {
      date: "2027-03-01",
      seatsLeft: 2,
      cabinPrices: { ECONOMY: 100, BUSINESS: 0 },
    },
    {
      date: "2027-03-02",
      seatsLeft: 0,
      cabinPrices: { ECONOMY: 100, BUSINESS: 200 },
    },
    {
      date: "2027-03-03",
      seatsLeft: 3,
      cabinPrices: { ECONOMY: 150, BUSINESS: 300 },
    },
  ],
};
const now = Date.parse("2027-03-01T00:59:00Z");
test("Flight date, fare, seat count and return filter use the same schedule", () => {
  const find = (date, back = "", count = 1, cabin = "ECONOMY") =>
    scheduledFlight(flight, date, back, count, cabin, now);
  for (const date of ["2027-03-02", "2027-03-04"])
    assert.deepEqual(find(date), []);
  assert.deepEqual(find("2027-03-01", "", 3), []);
  assert.deepEqual(find("2027-03-01", "", 1, "BUSINESS"), []);
  assert.deepEqual(find("2027-03-03", "2027-03-02"), []);
  assert.deepEqual(
    scheduledFlight(
      { ...flight, tripType: "ONE_WAY" },
      "",
      "2027-03-04",
      1,
      "ECONOMY",
      now,
    ),
    [],
  );
  const [item] = find("2027-03-03", "2027-03-04", 3, "BUSINESS");
  assert.equal(item.cabinPrices.BUSINESS, 300);
  assert.equal(item.seatsLeft, 3);
  assert.deepEqual(item.departureDates, ["2027-03-03"]);
  assert.equal(flight.schedules.length, 3);
});
test("Flights close exactly at local departure, including same-day schedules", () => {
  assert.deepEqual(
    scheduledFlight(flight, "", "", 1, "ECONOMY", now)[0].departureDates,
    ["2027-03-01", "2027-03-03"],
  );
  assert.deepEqual(
    scheduledFlight(flight, "", "", 1, "ECONOMY", now + 60000)[0]
      .departureDates,
    ["2027-03-03"],
  );
});
