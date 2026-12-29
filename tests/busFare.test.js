import test from "node:test";
import assert from "node:assert/strict";

import {
  findDirectBuses,
  findMatchingStopName,
  resolveStopKey,
} from "../src/data/busRoutes.js";

import {
  calculateBusFare,
  roundUpToNearest,
} from "../src/data/fareRates.js";

test("forward matching: Dhaka to Gazipur returns expected operators and ordered stops", () => {
  const results = findDirectBuses("Motijheel", "Shib Bari");
  assert.equal(results.length, 1);
  assert.equal(results[0].operator, "Gazipur Paribahan");
  assert.equal(results[0].matchedDirection, "forward");
  assert.equal(results[0].boardingStop, "Motijheel");
  assert.equal(results[0].dropoffStop, "Shib Bari");
  assert.equal(results[0].stopsBetween[0], "Motijheel");
  assert.equal(
    results[0].stopsBetween[results[0].stopsBetween.length - 1],
    "Shib Bari"
  );

  const airportToChourasta = findDirectBuses("Airport", "Gazipur Chourasta");
  const operators = airportToChourasta.map((r) => r.operator);
  assert.ok(operators.includes("Gazipur Paribahan"));
  assert.ok(operators.includes("VIP"));
  assert.ok(operators.includes("Basumati Transport"));
  assert.ok(!operators.includes("Obhijat Transport"));
});

test("reverse matching: allowed only when allowReverseDirection is true", () => {
  const vipReverse = findDirectBuses("Gazipur Chourasta", "Azimpur");
  assert.equal(vipReverse.length, 1);
  assert.equal(vipReverse[0].operator, "VIP");
  assert.equal(vipReverse[0].matchedDirection, "reverse");
  assert.equal(vipReverse[0].boardingStop, "Gazipur Chourasta");
  assert.equal(vipReverse[0].dropoffStop, "Azimpur");

  const basumatiReverse = findDirectBuses("Gazipur Chourasta", "Gabtoli");
  assert.equal(basumatiReverse.length, 1);
  assert.equal(basumatiReverse[0].operator, "Basumati Transport");
  assert.equal(basumatiReverse[0].matchedDirection, "reverse");

  // Obhijat Transport has allowReverseDirection: false
  const obhijatForward = findDirectBuses("Agargaon", "Abdullahpur");
  assert.ok(obhijatForward.some((r) => r.operator === "Obhijat Transport"));

  const obhijatReverse = findDirectBuses("Abdullahpur", "Agargaon");
  assert.ok(!obhijatReverse.some((r) => r.operator === "Obhijat Transport"));

  // Intercity BRTC endpoint-only records also disallow reverse matching
  assert.equal(findDirectBuses("Khulna", "Dhaka").length, 0);
});

test("aliases and Bengali stop names resolve without false matches", () => {
  assert.equal(findMatchingStopName("মতিঝিল"), "Motijheel");
  assert.equal(findMatchingStopName("চান্দনা চৌরাস্তা"), "Gazipur Chourasta");
  assert.equal(findMatchingStopName("Kuril Bishwa Road"), "Kuril");

  const bnResults = findDirectBuses("গাবতলী", "গাজীপুর চৌরাস্তা");
  assert.equal(bnResults.length, 1);
  assert.equal(bnResults[0].operator, "Basumati Transport");

  // False match prevention: Mirpur 1 must NOT match Mirpur 10 or Mirpur 11
  assert.notEqual(resolveStopKey("Mirpur 1"), resolveStopKey("Mirpur 10"));
  assert.notEqual(resolveStopKey("Mirpur 1"), resolveStopKey("Mirpur 11"));
  assert.ok(findDirectBuses("Mirpur 1", "Mirpur 10").length >= 1);
  assert.equal(findDirectBuses("Mirpur 1", "Mirpur 1").length, 0);
});

test("ceiling rounding rounds upward to nearest 5 and 10", () => {
  assert.equal(roundUpToNearest(47.3, 5), 50);
  assert.equal(roundUpToNearest(47.3, 10), 50);
  assert.equal(roundUpToNearest(40, 5), 40);
  assert.equal(roundUpToNearest(40, 10), 40);
  assert.equal(roundUpToNearest(40.01, 5), 45);
  assert.equal(roundUpToNearest(40.01, 10), 50);
  assert.equal(roundUpToNearest(10.0, 5), 10);
});

test("student fare applies half fare to local buses only, before rounding", () => {
  // Choose distance so normal city fare = 47.304 (17.52 * 2.70 = 47.304)
  const normal = calculateBusFare({
    distanceKm: 17.52,
    serviceType: "city",
    isStudent: false,
  });
  assert.equal(normal.studentApplied, false);
  assert.ok(Math.abs(normal.actualFare - 47.304) < 1e-6);
  assert.equal(normal.roundedTo5, 50);
  assert.equal(normal.roundedTo10, 50);

  const student = calculateBusFare({
    distanceKm: 17.52,
    serviceType: "city",
    isStudent: true,
  });
  assert.equal(student.studentApplied, true);
  assert.ok(Math.abs(student.actualFare - 23.652) < 1e-6);
  assert.equal(student.roundedTo5, 25);
  assert.equal(student.roundedTo10, 30);

  // Intercity must NOT apply student discount
  const intercityStudent = calculateBusFare({
    distanceKm: 100,
    serviceType: "intercity",
    isStudent: true,
  });
  assert.equal(intercityStudent.studentApplied, false);
  assert.equal(intercityStudent.actualFare, 240);
  assert.equal(intercityStudent.roundedTo5, 240);
  assert.equal(intercityStudent.roundedTo10, 240);
});

test("minimum fare is applied before student half-fare discount", () => {
  const shortCity = calculateBusFare({
    distanceKm: 1,
    serviceType: "city",
    isStudent: true,
  });
  assert.equal(shortCity.normalFare, 10);
  assert.equal(shortCity.actualFare, 5);
  assert.equal(shortCity.roundedTo5, 5);
  assert.equal(shortCity.roundedTo10, 10);
});
