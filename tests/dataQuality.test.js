import test from "node:test";
import assert from "node:assert/strict";

import {
  busRoutes,
  findDirectBuses,
  resolveStopKey,
} from "../src/data/busRoutes.js";

import {
  longDistanceOperators,
  getOperatorById,
} from "../src/data/longDistanceOperators.js";

import {
  longDistanceRoutes,
} from "../src/data/longDistanceRoutes.js";

import {
  fareRates,
  calculateBusFare,
} from "../src/data/fareRates.js";

test("data quality: no duplicate route IDs in local or long-distance datasets", () => {
  const localIds = busRoutes.map((r) => r.id);
  assert.equal(new Set(localIds).size, localIds.length, "duplicate local route ID");

  const ldIds = longDistanceRoutes.map((r) => r.id);
  assert.equal(new Set(ldIds).size, ldIds.length, "duplicate long-distance route ID");

  const opIds = longDistanceOperators.map((o) => o.id);
  assert.equal(new Set(opIds).size, opIds.length, "duplicate operator ID");
});

test("data quality: no duplicate stops within any single local route", () => {
  for (const route of busRoutes) {
    const keys = route.stops.map(resolveStopKey);
    assert.equal(
      new Set(keys).size,
      keys.length,
      `duplicate stop found in local route ${route.id}`
    );
  }
});

test("data quality: every local route has valid sourceUrl and verificationStatus", () => {
  const validStatuses = new Set(["verified", "unverified", "needs_review"]);
  for (const route of busRoutes) {
    assert.ok(route.sourceUrl && route.sourceUrl.startsWith("http"), `invalid sourceUrl on ${route.id}`);
    assert.ok(validStatuses.has(route.verificationStatus), `invalid status on ${route.id}`);
    assert.ok(route.stops.length >= 2, `fewer than 2 stops on ${route.id}`);
  }
});

test("data quality: every long-distance route links to an operator and valid URLs", () => {
  for (const route of longDistanceRoutes) {
    assert.ok(getOperatorById(route.operatorId), `unknown operator ${route.operatorId}`);
    assert.ok(route.sourceUrl.startsWith("http"), `invalid sourceUrl on ${route.id}`);
    assert.ok(route.bookingUrl.startsWith("http"), `invalid bookingUrl on ${route.id}`);
    assert.match(route.lastCheckedAt, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test("integration: every local route matches its own endpoints forward, and reverse only when allowed", () => {
  for (const route of busRoutes) {
    const first = route.stops[0];
    const last = route.stops[route.stops.length - 1];

    const forward = findDirectBuses(first, last, [route]);
    assert.equal(forward.length, 1, `forward match failed for ${route.id}`);
    assert.equal(forward[0].matchedDirection, "forward");

    const reverse = findDirectBuses(last, first, [route]);
    if (route.allowReverseDirection) {
      assert.equal(reverse.length, 1, `reverse match failed for ${route.id}`);
      assert.equal(reverse[0].matchedDirection, "reverse");
    } else {
      assert.equal(reverse.length, 0, `reverse match should be disallowed for ${route.id}`);
    }
  }
});

test("fare consistency: local categories allow student discount, intercity does not", () => {
  for (const rate of fareRates) {
    const normal = calculateBusFare({
      distanceKm: 20,
      serviceType: rate.id,
      isStudent: false,
    });
    const student = calculateBusFare({
      distanceKm: 20,
      serviceType: rate.id,
      isStudent: true,
    });

    if (rate.isLocal) {
      assert.equal(student.studentApplied, true);
      assert.equal(student.actualFare, normal.normalFare * 0.5);
    } else {
      assert.equal(student.studentApplied, false);
      assert.equal(student.actualFare, normal.normalFare);
    }
  }
});
