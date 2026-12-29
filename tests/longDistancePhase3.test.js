import test from "node:test";
import assert from "node:assert/strict";

import {
  MAJOR_HUBS,
  findLongDistanceRoutes,
  formatLongDistanceFare,
  sortLongDistanceRoutes,
} from "../src/data/longDistanceRoutes.js";

import { getCityCoordinates } from "../src/utils/cityCoordinates.js";
import { calculateBusFare } from "../src/data/fareRates.js";

test("all major hubs have valid reference coordinates", () => {
  for (const hub of MAJOR_HUBS) {
    const coords = getCityCoordinates(hub);
    assert.ok(Array.isArray(coords) && coords.length === 2, `missing coords for ${hub}`);
    assert.ok(coords[0] >= 20 && coords[0] <= 27, `unexpected lat for ${hub}`);
    assert.ok(coords[1] >= 88 && coords[1] <= 93, `unexpected lon for ${hub}`);
  }
});

test("searching by boarding counter name finds matching routes", () => {
  const fromRajarbagh = findLongDistanceRoutes({
    origin: "Rajarbagh",
    destination: "Cox's Bazar",
  });
  assert.ok(fromRajarbagh.length >= 1);
  assert.ok(fromRajarbagh.every((r) => r.operatorId === "green-line"));

  const fromShibbari = findLongDistanceRoutes({
    origin: "Shibbari",
    destination: "Cox's Bazar",
  });
  assert.ok(fromShibbari.some((r) => r.operatorId === "alpha-express"));

  const fromChandra = findLongDistanceRoutes({
    origin: "Chandra",
    destination: "Chattogram",
  });
  assert.ok(fromChandra.some((r) => r.operatorId === "shyamoli-paribahan"));
});

test("sorting puts missing fares and missing departures last", () => {
  const gzToCox = findLongDistanceRoutes({
    origin: "Gazipur",
    destination: "Cox's Bazar",
  });

  const byFare = sortLongDistanceRoutes(gzToCox, "lowest_fare");
  assert.ok(Number.isFinite(byFare[0].fare?.min));
  assert.equal(byFare[byFare.length - 1].fare, null);

  const synthetic = [
    { id: "a", operatorName: "No Time Op", departureTime: null, acType: "Non-AC", coachType: "Standard" },
    { id: "b", operatorName: "Late Op", departureTime: "22:30", acType: "AC", coachType: "Business" },
    { id: "c", operatorName: "Early Op", departureTime: "07:00", acType: "AC & Non-AC", coachType: "Economy" },
  ];

  const byDeparture = sortLongDistanceRoutes(synthetic, "earliest_departure");
  assert.deepEqual(
    byDeparture.map((r) => r.id),
    ["c", "b", "a"]
  );

  const byAc = sortLongDistanceRoutes(synthetic, "ac");
  assert.deepEqual(
    byAc.map((r) => r.id),
    ["b", "c", "a"]
  );
});

test("missing fare formats as 'Fare unavailable'", () => {
  assert.equal(formatLongDistanceFare(null), "Fare unavailable");
  assert.equal(formatLongDistanceFare({}), "Fare unavailable");
});

test("distance-based intercity estimate never applies student discount", () => {
  const estimate = calculateBusFare({
    distanceKm: 390,
    serviceType: "intercity",
    isStudent: true,
  });
  assert.equal(estimate.studentApplied, false);
  assert.equal(estimate.actualFare, 390 * 2.4);
});
