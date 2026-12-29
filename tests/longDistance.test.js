import test from "node:test";
import assert from "node:assert/strict";

import {
  getOperatorById,
  longDistanceOperators,
} from "../src/data/longDistanceOperators.js";

import {
  findLongDistanceRoutes,
  formatLongDistanceFare,
  getTripAvailabilityPlaceholder,
  longDistanceRoutes,
} from "../src/data/longDistanceRoutes.js";

test("all routes reference valid operators and required metadata", () => {
  const validStatuses = new Set([
    "verified",
    "partially_verified",
    "needs_review",
    "unavailable",
  ]);

  assert.ok(longDistanceOperators.length >= 7);
  assert.ok(longDistanceRoutes.length >= 20);

  for (const route of longDistanceRoutes) {
    assert.ok(route.id, "route id is required");
    assert.ok(getOperatorById(route.operatorId), `missing operator ${route.operatorId}`);
    assert.ok(route.sourceUrl, `missing sourceUrl on ${route.id}`);
    assert.ok(route.bookingUrl, `missing bookingUrl on ${route.id}`);
    assert.ok(route.lastCheckedAt, `missing lastCheckedAt on ${route.id}`);
    assert.ok(
      validStatuses.has(route.verificationStatus),
      `invalid verificationStatus on ${route.id}`
    );
  }
});

test("bidirectional Gazipur and Dhaka corridors return expected operators", () => {
  const gzToCox = findLongDistanceRoutes({
    origin: "Gazipur",
    destination: "Cox's Bazar",
  });
  const gzToCoxOperators = gzToCox.map((r) => r.operatorId);
  assert.ok(gzToCoxOperators.includes("ena-transport"));
  assert.ok(gzToCoxOperators.includes("alpha-express"));
  assert.ok(gzToCoxOperators.includes("hanif-enterprise"));

  const coxToGz = findLongDistanceRoutes({
    origin: "Cox's Bazar",
    destination: "Gazipur",
  });
  assert.equal(coxToGz.length, gzToCox.length);
  assert.ok(coxToGz.every((r) => r.matchedDirection === "reverse"));
  assert.ok(coxToGz.every((r) => r.matchedOrigin === "Cox's Bazar"));
  assert.ok(coxToGz.every((r) => r.matchedDestination === "Gazipur"));

  const gzToCtg = findLongDistanceRoutes({
    origin: "Gazipur",
    destination: "Chattogram",
  });
  assert.ok(gzToCtg.length >= 3);
});

test("AC and verification status filters work properly", () => {
  const acOnly = findLongDistanceRoutes({
    origin: "Dhaka",
    destination: "Cox's Bazar",
    acFilter: "ac-only",
  });
  assert.ok(acOnly.length >= 1);
  assert.ok(acOnly.every((r) => r.acType === "AC"));
  assert.ok(acOnly.every((r) => r.operatorId === "green-line"));

  const needsReview = findLongDistanceRoutes({
    verificationFilter: "needs_review",
  });
  assert.ok(needsReview.length >= 1);
  assert.ok(needsReview.every((r) => r.verificationStatus === "needs_review"));
});

test("trip availability placeholder does not fabricate live trips", () => {
  const avail = getTripAvailabilityPlaceholder("gl-dhaka-coxsbazar", "2027-01-15");
  assert.equal(avail.status, "unavailable");
  assert.deepEqual(avail.trips, []);
  assert.equal(avail.bookingUrl, "https://greenlinebd.com/");
});

test("fare formatter handles ranges, starting fares, and missing fares", () => {
  assert.equal(formatLongDistanceFare({ min: 1600, max: 2400 }), "৳1,600 – ৳2,400");
  assert.equal(formatLongDistanceFare({ min: 1100, max: 1100 }), "From ৳1,100");
  assert.equal(formatLongDistanceFare(null), "Fare unavailable");
});
