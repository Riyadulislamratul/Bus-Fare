/**
 * Bus Fare BD — Shared fare rates and calculation utilities.
 *
 * All components must import rates and fare helpers from this module
 * so fare logic stays consistent across the application.
 *
 * NOTE: Rates and minimum fares below are prototype configuration values.
 * Verify applicable government fare rules and operator ticket prices
 * before presenting them as official fares.
 */

export const LONG_DISTANCE_LIMIT_KM = 45;
export const LONG_DISTANCE_CATEGORY = "intercity";
export const STUDENT_DISCOUNT_MULTIPLIER = 0.5;

export const fareRates = [
  {
    id: "city",
    name: "Dhaka & Chattogram City Bus",
    shortName: "City bus",
    previousRate: 2.53,
    currentRate: 2.7,
    minimumFare: 10,
    isLocal: true,
  },
  {
    id: "minibus",
    name: "Minibus (City Areas)",
    shortName: "Minibus",
    previousRate: 2.42,
    currentRate: 2.59,
    minimumFare: 8,
    isLocal: true,
  },
  {
    id: "intercity",
    name: "Inter-District / Long-Distance Bus",
    shortName: "Inter-district",
    previousRate: 2.23,
    currentRate: 2.4,
    minimumFare: 0,
    isLocal: false,
  },
  {
    id: "dtca",
    name: "DTCA Area (Dhaka Surroundings)",
    shortName: "DTCA area",
    previousRate: 2.43,
    currentRate: 2.6,
    minimumFare: 10,
    isLocal: true,
  },
];

export function getFareRateById(serviceType) {
  return fareRates.find((rate) => rate.id === serviceType) ?? null;
}

export function isLocalService(serviceType) {
  const rule = getFareRateById(serviceType);
  return Boolean(rule?.isLocal);
}

/**
 * Basic linear fare calculation (distance * rate).
 * Kept for compatibility with existing comparisons.
 */
export function calculateFare(distanceKm, ratePerKm) {
  if (
    !Number.isFinite(distanceKm) ||
    !Number.isFinite(ratePerKm) ||
    distanceKm <= 0 ||
    ratePerKm <= 0
  ) {
    return null;
  }

  return distanceKm * ratePerKm;
}

/**
 * Ceiling-based rounding to the nearest positive step (e.g., 5 or 10).
 * Uses a tiny epsilon tolerance to avoid floating-point artefacts
 * such as 40.00000000000001 rounding up to 45.
 */
export function roundUpToNearest(amount, step) {
  if (!Number.isFinite(amount) || !Number.isFinite(step) || step <= 0) {
    return null;
  }

  if (amount <= 0) return 0;

  return Math.ceil((amount - 1e-9) / step) * step;
}

/**
 * Full bus fare calculation using the shared rate table.
 *
 * Order of operations:
 * 1. Compute normal fare = distanceKm * currentRate (applying minimumFare if configured).
 * 2. If isStudent is true AND serviceType is a local bus, take half of the normal fare.
 * 3. Compute ceiling-rounded values (৳5 and ৳10) from the resulting actual fare.
 */
export function calculateBusFare({
  distanceKm,
  serviceType,
  isStudent = false,
}) {
  const rule = getFareRateById(serviceType);

  if (
    !rule ||
    !Number.isFinite(distanceKm) ||
    distanceKm <= 0
  ) {
    return null;
  }

  const rawNormalFare = distanceKm * rule.currentRate;
  const minimumFare = Number.isFinite(rule.minimumFare)
    ? rule.minimumFare
    : 0;
  const normalFare = Math.max(rawNormalFare, minimumFare);

  const studentApplied = Boolean(isStudent && rule.isLocal);
  const actualFare = studentApplied
    ? normalFare * STUDENT_DISCOUNT_MULTIPLIER
    : normalFare;

  const roundedTo5 = roundUpToNearest(actualFare, 5);
  const roundedTo10 = roundUpToNearest(actualFare, 10);

  return {
    distanceKm,
    serviceType: rule.id,
    rateLabel: rule.shortName,
    ratePerKm: rule.currentRate,
    minimumFare,
    isLocal: rule.isLocal,
    rawNormalFare,
    normalFare,
    studentApplied,
    actualFare,
    roundedTo5,
    roundedTo10,
  };
}

export function formatTaka(amount, fractionDigits = 2) {
  if (!Number.isFinite(amount)) return "—";

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
    .format(amount)
    .replace("BDT", "৳");
}
