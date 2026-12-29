/**
 * Bus Fare BD — Long-distance routes database (Phase 2).
 *
 * IMPORTANT DATA ACCURACY RULES:
 * - No fabricated schedules, boarding points, or exact ticket prices.
 * - Live departure times and seat availability are NOT stored here; use the
 *   operator/partner booking URL for date-specific schedules and live fares.
 * - Every record includes sourceUrl, bookingUrl, verificationStatus, and
 *   lastCheckedAt.
 * - Verification statuses:
 *     "verified"           — directly supported by an operator or official booking source
 *     "partially_verified" — route is supported, but some details (exact schedule/stops/fare) are missing
 *     "needs_review"       — derived from secondary sources or has conflicting details
 *     "unavailable"        — no reliable information found
 * - This is a starter database, NOT every bus operator or route in Bangladesh.
 */

import {
  LAST_CHECKED_DATE,
  getOperatorById,
} from "./longDistanceOperators.js";

export const VERIFICATION_LABELS = {
  verified: "Verified",
  partially_verified: "Partially verified",
  needs_review: "Needs review",
  unavailable: "Unavailable",
};

/**
 * Major long-distance hubs covered in Phase 2.
 */
export const MAJOR_HUBS = [
  "Gazipur",
  "Dhaka",
  "Cox's Bazar",
  "Chattogram",
  "Sylhet",
  "Rangpur",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Kuakata",
  "Mymensingh",
];

/**
 * Helper to represent published approximate fare ranges without pretending
 * they are live fixed ticket prices.
 */
function fareRange(min, max = null, note = "Approximate published range; verify live price on booking portal.") {
  return {
    min,
    max: max ?? min,
    currency: "BDT",
    isEstimateRange: true,
    note,
  };
}

/**
 * Stable route records (independent of date-specific trip availability).
 */
export const longDistanceRoutes = [
  // =========================================================================
  // GREEN LINE PARIBAHAN (https://greenlinebd.com/)
  // =========================================================================
  {
    id: "gl-dhaka-coxsbazar",
    operatorId: "green-line",
    operatorName: "Green Line Paribahan",
    origin: "Dhaka",
    destination: "Cox's Bazar",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Rajarbagh", "Fakirapool", "Kallyanpur"],
    droppingPoints: ["Cox's Bazar"],
    coachType: "Economy / Business / Luxury AC / Sleeper",
    acType: "AC",
    fare: fareRange(1600, 2400),
    currency: "BDT",
    scheduleInfo: "Check live departures on greenlinebd.com",
    sourceUrl: "https://greenlinebd.com/",
    bookingUrl: "https://greenlinebd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
    notes:
      "Official site confirms Dhaka–Cox's Bazar–Dhaka AC service. Exact departures and per-class fares vary by date.",
  },
  {
    id: "gl-dhaka-chattogram",
    operatorId: "green-line",
    operatorName: "Green Line Paribahan",
    origin: "Dhaka",
    destination: "Chattogram",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Rajarbagh", "Fakirapool", "Kallyanpur"],
    droppingPoints: ["Chattogram"],
    coachType: "Economy / Business / Scania / Volvo AC",
    acType: "AC",
    fare: fareRange(1300, 1700),
    currency: "BDT",
    scheduleInfo: "Check live departures on greenlinebd.com",
    sourceUrl: "https://greenlinebd.com/",
    bookingUrl: "https://greenlinebd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
    notes:
      "Official site confirms Dhaka–Chattogram–Dhaka AC service. Exact departures and per-class fares vary by date.",
  },
  {
    id: "gl-dhaka-sylhet",
    operatorId: "green-line",
    operatorName: "Green Line Paribahan",
    origin: "Dhaka",
    destination: "Sylhet",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Rajarbagh", "Fakirapool", "Kallyanpur"],
    droppingPoints: ["Sylhet"],
    coachType: "AC Coach",
    acType: "AC",
    fare: fareRange(1500, 1700),
    currency: "BDT",
    scheduleInfo: "Check live departures on greenlinebd.com",
    sourceUrl: "https://greenlinebd.com/",
    bookingUrl: "https://greenlinebd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
    notes:
      "Official site confirms Dhaka–Sylhet–Dhaka AC service. Exact departures and per-class fares vary by date.",
  },
  {
    id: "gl-dhaka-khulna",
    operatorId: "green-line",
    operatorName: "Green Line Paribahan",
    origin: "Dhaka",
    destination: "Khulna",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Rajarbagh", "Fakirapool", "Kallyanpur"],
    droppingPoints: ["Khulna"],
    coachType: "AC Coach",
    acType: "AC",
    fare: fareRange(1500, null, "Starting approximate fare reported; verify live fare on greenlinebd.com."),
    currency: "BDT",
    scheduleInfo: "Check live departures on greenlinebd.com",
    sourceUrl: "https://greenlinebd.com/",
    bookingUrl: "https://greenlinebd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "gl-dhaka-rajshahi",
    operatorId: "green-line",
    operatorName: "Green Line Paribahan",
    origin: "Dhaka",
    destination: "Rajshahi",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Kallyanpur", "Gabtoli"],
    droppingPoints: ["Rajshahi"],
    coachType: "AC Coach",
    acType: "AC",
    fare: null,
    currency: "BDT",
    scheduleInfo: "Check live departures on greenlinebd.com",
    sourceUrl: "https://greenlinebd.com/",
    bookingUrl: "https://greenlinebd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
    notes: "Route listed by Green Line; live fare and exact boarding counters must be checked on greenlinebd.com.",
  },
  {
    id: "gl-dhaka-rangpur",
    operatorId: "green-line",
    operatorName: "Green Line Paribahan",
    origin: "Dhaka",
    destination: "Rangpur",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Kallyanpur", "Gabtoli"],
    droppingPoints: ["Rangpur"],
    coachType: "AC Coach",
    acType: "AC",
    fare: null,
    currency: "BDT",
    scheduleInfo: "Check live departures on greenlinebd.com",
    sourceUrl: "https://greenlinebd.com/",
    bookingUrl: "https://greenlinebd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
    notes: "Route listed by Green Line; live fare and exact boarding counters must be checked on greenlinebd.com.",
  },

  // =========================================================================
  // SHYAMOLI PARIBAHAN (https://shyamolitickets.com/)
  // =========================================================================
  {
    id: "shy-dhaka-coxsbazar",
    operatorId: "shyamoli-paribahan",
    operatorName: "Shyamoli Paribahan",
    origin: "Dhaka",
    destination: "Cox's Bazar",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Chattogram"],
    boardingPoints: ["Gabtoli", "Kallyanpur", "Panthapath", "Fakirapool", "Sayedabad"],
    droppingPoints: ["Cox's Bazar"],
    coachType: "Non-AC & AC Coach",
    acType: "AC & Non-AC",
    fare: fareRange(1000, 2200, "Approx. Non-AC ৳1,000–1,200; AC ৳1,600–2,200+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shyamolitickets.com",
    sourceUrl: "https://shyamolitickets.com/",
    bookingUrl: "https://shyamolitickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "shy-dhaka-chattogram",
    operatorId: "shyamoli-paribahan",
    operatorName: "Shyamoli Paribahan",
    origin: "Dhaka",
    destination: "Chattogram",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Gabtoli", "Kallyanpur", "Fakirapool", "Sayedabad"],
    droppingPoints: ["Chattogram"],
    coachType: "Non-AC & AC Coach",
    acType: "AC & Non-AC",
    fare: fareRange(550, 1400, "Approx. Non-AC ৳550–650; AC ৳1,000–1,400+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shyamolitickets.com",
    sourceUrl: "https://shyamolitickets.com/",
    bookingUrl: "https://shyamolitickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "shy-gazipur-chattogram",
    operatorId: "shyamoli-paribahan",
    operatorName: "Shyamoli Paribahan",
    origin: "Gazipur",
    destination: "Chattogram",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: [],
    boardingPoints: ["Chandra", "Konabari", "Mawna"],
    droppingPoints: ["Chattogram"],
    coachType: "Non-AC & AC Coach",
    acType: "AC & Non-AC",
    fare: fareRange(550, 1400, "Approx. Non-AC ৳550–650; AC ৳1,000–1,400+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shyamolitickets.com",
    sourceUrl: "https://shyamolitickets.com/",
    bookingUrl: "https://shyamolitickets.com/",
    verificationStatus: "needs_review",
    lastCheckedAt: LAST_CHECKED_DATE,
    notes: "Gazipur regional pickup counters connect to Chattogram services; confirm exact counter availability per date.",
  },
  {
    id: "shy-dhaka-sylhet",
    operatorId: "shyamoli-paribahan",
    operatorName: "Shyamoli Paribahan",
    origin: "Dhaka",
    destination: "Sylhet",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Gabtoli", "Kallyanpur", "Fakirapool", "Sayedabad", "Abdullahpur"],
    droppingPoints: ["Sylhet"],
    coachType: "Non-AC & AC Coach",
    acType: "AC & Non-AC",
    fare: fareRange(750, 1600, "Approx. Non-AC ৳750–800; AC ৳1,400–1,600. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shyamolitickets.com",
    sourceUrl: "https://shyamolitickets.com/",
    bookingUrl: "https://shyamolitickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "shy-dhaka-rajshahi",
    operatorId: "shyamoli-paribahan",
    operatorName: "Shyamoli Paribahan",
    origin: "Dhaka",
    destination: "Rajshahi",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Gabtoli", "Kallyanpur", "Abdullahpur"],
    droppingPoints: ["Rajshahi"],
    coachType: "Non-AC & AC Coach",
    acType: "AC & Non-AC",
    fare: fareRange(600, 1800, "Approx. Non-AC ৳600–800; AC ৳1,200–1,800. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shyamolitickets.com",
    sourceUrl: "https://shyamolitickets.com/",
    bookingUrl: "https://shyamolitickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "shy-dhaka-khulna",
    operatorId: "shyamoli-paribahan",
    operatorName: "Shyamoli Paribahan",
    origin: "Dhaka",
    destination: "Khulna",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Gabtoli", "Kallyanpur", "Sayedabad"],
    droppingPoints: ["Khulna"],
    coachType: "Non-AC & AC Coach",
    acType: "AC & Non-AC",
    fare: fareRange(600, 1800, "Approx. Non-AC ৳600–800; AC ৳1,200–1,800. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shyamolitickets.com",
    sourceUrl: "https://shyamolitickets.com/",
    bookingUrl: "https://shyamolitickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "shy-dhaka-rangpur",
    operatorId: "shyamoli-paribahan",
    operatorName: "Shyamoli Paribahan",
    origin: "Dhaka",
    destination: "Rangpur",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Gabtoli", "Kallyanpur", "Abdullahpur"],
    droppingPoints: ["Rangpur"],
    coachType: "Non-AC & AC Coach",
    acType: "AC & Non-AC",
    fare: fareRange(600, 1800, "Approx. Non-AC ৳600–800; AC ৳1,200–1,800. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shyamolitickets.com",
    sourceUrl: "https://shyamolitickets.com/",
    bookingUrl: "https://shyamolitickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },

  // =========================================================================
  // HANIF ENTERPRISE (https://www.hanifbus.com/)
  // =========================================================================
  {
    id: "hanif-dhaka-coxsbazar",
    operatorId: "hanif-enterprise",
    operatorName: "Hanif Enterprise",
    origin: "Dhaka",
    destination: "Cox's Bazar",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Chattogram"],
    boardingPoints: ["Gabtoli", "Sayedabad", "Abdullahpur"],
    droppingPoints: ["Cox's Bazar"],
    coachType: "Non-AC Chair Coach / AC Super",
    acType: "AC & Non-AC",
    fare: fareRange(1000, 2500, "Approx. Non-AC ৳1,000–1,200; AC ৳1,800–2,500+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on bdtickets / counters",
    sourceUrl: "https://www.hanifbus.com/",
    bookingUrl: "https://bdtickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "hanif-dhaka-chattogram",
    operatorId: "hanif-enterprise",
    operatorName: "Hanif Enterprise",
    origin: "Dhaka",
    destination: "Chattogram",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Gabtoli", "Sayedabad", "Abdullahpur"],
    droppingPoints: ["Chattogram"],
    coachType: "Non-AC Chair Coach / AC Super",
    acType: "AC & Non-AC",
    fare: fareRange(550, 1500, "Approx. Non-AC ৳550–700; AC ৳1,000–1,500+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on bdtickets / counters",
    sourceUrl: "https://www.hanifbus.com/",
    bookingUrl: "https://bdtickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "hanif-gazipur-coxsbazar",
    operatorId: "hanif-enterprise",
    operatorName: "Hanif Enterprise",
    origin: "Gazipur",
    destination: "Cox's Bazar",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Chattogram"],
    boardingPoints: ["Gazipur Chowrasta", "Chandra"],
    droppingPoints: ["Cox's Bazar"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: null,
    currency: "BDT",
    scheduleInfo: "Verify counter departures via bdtickets / Gazipur counter",
    sourceUrl: "https://www.hanifbus.com/",
    bookingUrl: "https://bdtickets.com/",
    verificationStatus: "needs_review",
    lastCheckedAt: LAST_CHECKED_DATE,
    notes: "Gazipur acts as a transit pickup point on selected trips; verify seat availability and return service directly with the operator.",
  },
  {
    id: "hanif-dhaka-sylhet",
    operatorId: "hanif-enterprise",
    operatorName: "Hanif Enterprise",
    origin: "Dhaka",
    destination: "Sylhet",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Sayestaganj", "Sherpur"],
    boardingPoints: ["Sayedabad", "Gabtoli", "Abdullahpur"],
    droppingPoints: ["Sylhet"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(500, 1500, "Approx. Non-AC ৳500–800; AC ৳1,000–1,500+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on bdtickets / counters",
    sourceUrl: "https://www.hanifbus.com/",
    bookingUrl: "https://bdtickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "hanif-dhaka-rajshahi",
    operatorId: "hanif-enterprise",
    operatorName: "Hanif Enterprise",
    origin: "Dhaka",
    destination: "Rajshahi",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Natore"],
    boardingPoints: ["Gabtoli", "Abdullahpur"],
    droppingPoints: ["Rajshahi"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(500, 1500, "Approx. Non-AC ৳500–800; AC ৳1,000–1,500+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on bdtickets / counters",
    sourceUrl: "https://www.hanifbus.com/",
    bookingUrl: "https://bdtickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "hanif-dhaka-khulna",
    operatorId: "hanif-enterprise",
    operatorName: "Hanif Enterprise",
    origin: "Dhaka",
    destination: "Khulna",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Gabtoli", "Sayedabad"],
    droppingPoints: ["Khulna"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(500, 1500, "Approx. Non-AC ৳500–800; AC ৳1,000–1,500+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on bdtickets / counters",
    sourceUrl: "https://www.hanifbus.com/",
    bookingUrl: "https://bdtickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "hanif-dhaka-rangpur",
    operatorId: "hanif-enterprise",
    operatorName: "Hanif Enterprise",
    origin: "Dhaka",
    destination: "Rangpur",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Bogura"],
    boardingPoints: ["Gabtoli", "Abdullahpur"],
    droppingPoints: ["Rangpur"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(1000, 2500, "Approx. range reported across coach tiers; check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on bdtickets / counters",
    sourceUrl: "https://www.hanifbus.com/",
    bookingUrl: "https://bdtickets.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },

  // =========================================================================
  // ENA TRANSPORT (https://ena.shohoz.com/)
  // =========================================================================
  {
    id: "ena-dhaka-coxsbazar",
    operatorId: "ena-transport",
    operatorName: "Ena Transport (Pvt.) Ltd.",
    origin: "Dhaka",
    destination: "Cox's Bazar",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Feni", "Chattogram"],
    boardingPoints: ["Mohakhali", "Maniknagar", "Abdullahpur"],
    droppingPoints: ["Cox's Bazar"],
    coachType: "Non-AC / AC Hyundai / Scania",
    acType: "AC & Non-AC",
    fare: fareRange(1000, 2700, "Approx. Non-AC ৳1,000–1,200; AC Hyundai/Scania ৳2,000–2,700+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shohoz.com",
    sourceUrl: "https://ena.shohoz.com/",
    bookingUrl: "https://www.shohoz.com/bus-tickets",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "ena-gazipur-coxsbazar",
    operatorId: "ena-transport",
    operatorName: "Ena Transport (Pvt.) Ltd.",
    origin: "Gazipur",
    destination: "Cox's Bazar",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Chattogram"],
    boardingPoints: ["Gazipur"],
    droppingPoints: ["Cox's Bazar"],
    coachType: "Non-AC / AC Hyundai",
    acType: "AC & Non-AC",
    fare: fareRange(1000, 2700, "Approx. range based on Dhaka–Cox's Bazar corridor; verify exact Gazipur fare on Shohoz."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shohoz.com",
    sourceUrl: "https://ena.shohoz.com/",
    bookingUrl: "https://www.shohoz.com/bus-tickets",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "ena-dhaka-chattogram",
    operatorId: "ena-transport",
    operatorName: "Ena Transport (Pvt.) Ltd.",
    origin: "Dhaka",
    destination: "Chattogram",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Feni"],
    boardingPoints: ["Mohakhali", "Maniknagar", "Abdullahpur"],
    droppingPoints: ["Chattogram"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(600, 1500, "Approx. Non-AC ৳600–800; AC ৳1,100–1,500+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shohoz.com",
    sourceUrl: "https://ena.shohoz.com/",
    bookingUrl: "https://www.shohoz.com/bus-tickets",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "ena-gazipur-chattogram",
    operatorId: "ena-transport",
    operatorName: "Ena Transport (Pvt.) Ltd.",
    origin: "Gazipur",
    destination: "Chattogram",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Feni"],
    boardingPoints: ["Gazipur"],
    droppingPoints: ["Chattogram"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(600, 1500, "Approx. Non-AC ৳600–800; AC ৳1,100–1,500+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shohoz.com",
    sourceUrl: "https://ena.shohoz.com/",
    bookingUrl: "https://www.shohoz.com/bus-tickets",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "ena-dhaka-sylhet",
    operatorId: "ena-transport",
    operatorName: "Ena Transport (Pvt.) Ltd.",
    origin: "Dhaka",
    destination: "Sylhet",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Mohakhali", "Abdullahpur"],
    droppingPoints: ["Sylhet"],
    coachType: "Non-AC / AC Hyundai",
    acType: "AC & Non-AC",
    fare: fareRange(750, 1600, "Approx. Non-AC ৳750–800; AC ৳1,400–1,600+. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on shohoz.com",
    sourceUrl: "https://ena.shohoz.com/",
    bookingUrl: "https://www.shohoz.com/bus-tickets",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "ena-gazipur-sylhet",
    operatorId: "ena-transport",
    operatorName: "Ena Transport (Pvt.) Ltd.",
    origin: "Gazipur",
    destination: "Sylhet",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: [],
    boardingPoints: ["Gazipur"],
    droppingPoints: ["Sylhet"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: null,
    currency: "BDT",
    scheduleInfo: "Check live departures on shohoz.com",
    sourceUrl: "https://ena.shohoz.com/",
    bookingUrl: "https://www.shohoz.com/bus-tickets",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "ena-dhaka-mymensingh",
    operatorId: "ena-transport",
    operatorName: "Ena Transport (Pvt.) Ltd.",
    origin: "Dhaka",
    destination: "Mymensingh",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: [],
    boardingPoints: ["Mohakhali", "Abdullahpur"],
    droppingPoints: ["Mymensingh"],
    coachType: "Non-AC Express Seating",
    acType: "Non-AC",
    fare: null,
    currency: "BDT",
    scheduleInfo: "Check counter / Shohoz for live departures",
    sourceUrl: "https://ena.shohoz.com/",
    bookingUrl: "https://www.shohoz.com/bus-tickets",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
    notes: "Frequent corridor between Dhaka and Mymensingh; confirm exact fare on booking portal or at Mohakhali counter.",
  },

  // =========================================================================
  // ALPHA EXPRESS (https://alphaexpressbd.com/)
  // =========================================================================
  {
    id: "alpha-gazipur-coxsbazar",
    operatorId: "alpha-express",
    operatorName: "Alpha Express",
    origin: "Gazipur",
    destination: "Cox's Bazar",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Chattogram"],
    boardingPoints: ["Shibbari", "Mawna", "Cherag Ali"],
    droppingPoints: ["Cox's Bazar"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(1100, null, "Non-AC approx. starting around ৳1,100 reported by secondary source; verify live fare on alphaexpressbd.com."),
    currency: "BDT",
    scheduleInfo: "Check live departures on alphaexpressbd.com",
    sourceUrl: "https://alphaexpressbd.com/",
    bookingUrl: "https://alphaexpressbd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "alpha-dhaka-coxsbazar",
    operatorId: "alpha-express",
    operatorName: "Alpha Express",
    origin: "Dhaka",
    destination: "Cox's Bazar",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Chattogram"],
    boardingPoints: ["Sayedabad", "Abdullahpur"],
    droppingPoints: ["Cox's Bazar"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(1100, null, "Non-AC approx. starting around ৳1,100; verify live fare on alphaexpressbd.com."),
    currency: "BDT",
    scheduleInfo: "Check live departures on alphaexpressbd.com",
    sourceUrl: "https://alphaexpressbd.com/",
    bookingUrl: "https://alphaexpressbd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "alpha-gazipur-chattogram",
    operatorId: "alpha-express",
    operatorName: "Alpha Express",
    origin: "Gazipur",
    destination: "Chattogram",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Cherag Ali"],
    boardingPoints: ["Shibbari", "Mawna", "Cherag Ali"],
    droppingPoints: ["Chattogram"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: null,
    currency: "BDT",
    scheduleInfo: "Check live departures on alphaexpressbd.com",
    sourceUrl: "https://alphaexpressbd.com/",
    bookingUrl: "https://alphaexpressbd.com/",
    verificationStatus: "needs_review",
    lastCheckedAt: LAST_CHECKED_DATE,
    notes: "Interconnecting regional counter listed; verify live availability and fare directly on alphaexpressbd.com.",
  },

  // =========================================================================
  // SAKURA PARIBAHAN (https://sakuraparibahanbd.com/)
  // =========================================================================
  {
    id: "sakura-dhaka-barishal",
    operatorId: "sakura-paribahan",
    operatorName: "Sakura Paribahan",
    origin: "Dhaka",
    destination: "Barishal",
    bidirectional: true,
    serviceType: "direct",
    intermediateStops: ["Padma Bridge"],
    boardingPoints: ["Sayedabad", "Abdullahpur"],
    droppingPoints: ["Barishal"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(500, 650, "Approx. Non-AC ৳500–650 reported; verify live fare on sakuraparibahanbd.com."),
    currency: "BDT",
    scheduleInfo: "Check live departures on sakuraparibahanbd.com",
    sourceUrl: "https://sakuraparibahanbd.com/",
    bookingUrl: "https://sakuraparibahanbd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "sakura-dhaka-kuakata",
    operatorId: "sakura-paribahan",
    operatorName: "Sakura Paribahan",
    origin: "Dhaka",
    destination: "Kuakata",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Padma Bridge", "Barishal", "Patuakhali"],
    boardingPoints: ["Sayedabad", "Abdullahpur"],
    droppingPoints: ["Kuakata"],
    coachType: "Non-AC / AC",
    acType: "AC & Non-AC",
    fare: fareRange(750, 1100, "Approx. Non-AC ~৳750; AC up to ~৳1,100 reported. Check live pricing."),
    currency: "BDT",
    scheduleInfo: "Check live departures on sakuraparibahanbd.com",
    sourceUrl: "https://sakuraparibahanbd.com/",
    bookingUrl: "https://sakuraparibahanbd.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },

  // =========================================================================
  // SP GOLDEN LINE (https://www.spgoldenline.com/)
  // =========================================================================
  {
    id: "spgl-dhaka-barishal",
    operatorId: "sp-golden-line",
    operatorName: "SP Golden Line",
    origin: "Dhaka",
    destination: "Barishal",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Padma Bridge"],
    boardingPoints: ["Gabtoli", "Abdullahpur", "Gulistan", "Sayedabad"],
    droppingPoints: ["Barishal"],
    coachType: "Non-AC / AC / Sleeper",
    acType: "AC & Non-AC",
    fare: null,
    currency: "BDT",
    scheduleInfo: "Check live departures on spgoldenline.com",
    sourceUrl: "https://www.spgoldenline.com/",
    bookingUrl: "https://www.spgoldenline.com/",
    verificationStatus: "partially_verified",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "spgl-dhaka-kuakata",
    operatorId: "sp-golden-line",
    operatorName: "SP Golden Line",
    origin: "Dhaka",
    destination: "Kuakata",
    bidirectional: true,
    serviceType: "intermediate",
    intermediateStops: ["Padma Bridge", "Barishal", "Amtoli"],
    boardingPoints: ["Gabtoli", "Abdullahpur", "Gulistan", "Sayedabad"],
    droppingPoints: ["Kuakata"],
    coachType: "Non-AC / AC / Sleeper",
    acType: "AC & Non-AC",
    fare: fareRange(700, 1200, "General southern route starting range; verify exact price on spgoldenline.com."),
    currency: "BDT",
    scheduleInfo: "Check live departures on spgoldenline.com",
    sourceUrl: "https://www.spgoldenline.com/",
    bookingUrl: "https://www.spgoldenline.com/",
    verificationStatus: "needs_review",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
];

/**
 * Placeholder structure separating stable route definitions from
 * date-specific trip availability. Because operators do not expose a
 * public open API, no fake live trips are generated.
 */
export function getTripAvailabilityPlaceholder(routeId, travelDate) {
  const route = longDistanceRoutes.find((r) => r.id === routeId) ?? null;
  const operator = route ? getOperatorById(route.operatorId) : null;

  return {
    routeId,
    travelDate: travelDate || null,
    status: "unavailable",
    message:
      "Live date-specific seat availability and departure times are not exposed via a public API. Use the official booking link to check this date.",
    bookingUrl: route?.bookingUrl ?? operator?.bookingUrl ?? null,
    trips: [],
  };
}

function normalizeCity(value = "") {
  return String(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Return sorted list of unique origin/destination cities and boarding
 * counters for searchable autocomplete.
 */
export function getLongDistanceCities(routes = longDistanceRoutes) {
  const cities = new Set(MAJOR_HUBS);
  for (const route of routes) {
    cities.add(route.origin);
    cities.add(route.destination);
  }
  return [...cities].sort((a, b) => a.localeCompare(b, "en"));
}

export function getLongDistanceSearchTerms(routes = longDistanceRoutes) {
  const terms = new Set(getLongDistanceCities(routes));
  for (const route of routes) {
    for (const point of route.boardingPoints ?? []) {
      terms.add(point);
    }
    for (const point of route.droppingPoints ?? []) {
      terms.add(point);
    }
  }
  return [...terms].sort((a, b) => a.localeCompare(b, "en"));
}

function matchesLocation(queryKey, city, counters = []) {
  if (!queryKey) return true;
  if (normalizeCity(city) === queryKey) return true;
  return counters.some((point) => normalizeCity(point) === queryKey);
}

/**
 * Search long-distance routes by origin/destination city or boarding/dropping
 * counter, plus AC, operator, and verification status filters.
 * Bidirectional routes match in both directions with displayed endpoints
 * oriented to the user's search.
 */
export function findLongDistanceRoutes({
  origin = "",
  destination = "",
  acFilter = "all",
  operatorFilter = "all",
  verificationFilter = "all",
  routes = longDistanceRoutes,
} = {}) {
  const originKey = normalizeCity(origin);
  const destinationKey = normalizeCity(destination);

  return routes
    .map((route) => {
      if (originKey && destinationKey && originKey === destinationKey) {
        return null;
      }

      if (operatorFilter !== "all" && route.operatorId !== operatorFilter) {
        return null;
      }

      if (acFilter !== "all") {
        const acLower = route.acType.toLowerCase();
        if (acFilter === "ac" && !acLower.includes("ac")) return null;
        if (acFilter === "ac-only" && acLower !== "ac") return null;
        if (acFilter === "non-ac" && !acLower.includes("non-ac")) return null;
      }

      if (
        verificationFilter !== "all" &&
        route.verificationStatus !== verificationFilter
      ) {
        return null;
      }

      // Forward match (origin matches city or boardingPoints; destination matches city or droppingPoints)
      const forwardMatch =
        matchesLocation(originKey, route.origin, route.boardingPoints) &&
        matchesLocation(destinationKey, route.destination, route.droppingPoints);

      if (forwardMatch) {
        return {
          ...route,
          matchedOrigin: route.origin,
          matchedDestination: route.destination,
          matchedDirection: "forward",
        };
      }

      // Reverse match (only when route.bidirectional === true)
      if (route.bidirectional === true) {
        const reverseMatch =
          matchesLocation(originKey, route.destination, route.droppingPoints) &&
          matchesLocation(destinationKey, route.origin, route.boardingPoints);

        if (reverseMatch) {
          return {
            ...route,
            matchedOrigin: route.destination,
            matchedDestination: route.origin,
            matchedDirection: "reverse",
          };
        }
      }

      return null;
    })
    .filter(Boolean);
}

const AC_SORT_RANK = {
  ac: 0,
  "ac & non-ac": 1,
  "non-ac": 2,
};

/**
 * Sort long-distance route results safely.
 * Missing fares or missing departure times always sort to the end —
 * never fabricated.
 */
export function sortLongDistanceRoutes(routes = [], sortBy = "lowest_fare") {
  const copy = [...routes];

  switch (sortBy) {
    case "lowest_fare":
      return copy.sort((a, b) => {
        const fareA = Number.isFinite(a.fare?.min) ? a.fare.min : Infinity;
        const fareB = Number.isFinite(b.fare?.min) ? b.fare.min : Infinity;
        if (fareA !== fareB) return fareA - fareB;
        return a.operatorName.localeCompare(b.operatorName, "en");
      });

    case "earliest_departure":
      return copy.sort((a, b) => {
        const timeA = a.departureTime ?? "\uffff";
        const timeB = b.departureTime ?? "\uffff";
        if (timeA !== timeB) return timeA.localeCompare(timeB);
        return a.operatorName.localeCompare(b.operatorName, "en");
      });

    case "coach_type":
      return copy.sort((a, b) => {
        const cmp = (a.coachType ?? "").localeCompare(b.coachType ?? "", "en");
        return cmp !== 0
          ? cmp
          : a.operatorName.localeCompare(b.operatorName, "en");
      });

    case "ac":
      return copy.sort((a, b) => {
        const rankA = AC_SORT_RANK[a.acType?.toLowerCase()] ?? 3;
        const rankB = AC_SORT_RANK[b.acType?.toLowerCase()] ?? 3;
        if (rankA !== rankB) return rankA - rankB;
        return a.operatorName.localeCompare(b.operatorName, "en");
      });

    case "operator":
    default:
      return copy.sort((a, b) =>
        a.operatorName.localeCompare(b.operatorName, "en")
      );
  }
}

/**
 * Format a published fare object cleanly for display.
 * Returns "Fare unavailable" when no published price exists.
 */
export function formatLongDistanceFare(fare) {
  if (!fare || !Number.isFinite(fare.min)) {
    return "Fare unavailable";
  }

  const fmt = (value) =>
    `৳${new Intl.NumberFormat("en-BD", {
      maximumFractionDigits: 0,
    }).format(value)}`;

  if (fare.max && fare.max > fare.min) {
    return `${fmt(fare.min)} – ${fmt(fare.max)}`;
  }

  return `From ${fmt(fare.min)}`;
}
