/**
 * Bus Fare BD — Long-distance bus operators registry (Phase 2).
 *
 * Keeps operator metadata separate from route definitions and date-specific
 * trip availability.
 *
 * IMPORTANT:
 * This is a curated, source-backed starter registry — NOT a complete list
 * of every bus operator in Bangladesh.
 */

export const LAST_CHECKED_DATE = "2026-12-29";

export const longDistanceOperators = [
  {
    id: "green-line",
    name: "Green Line Paribahan",
    serviceTier: "AC Luxury Intercity",
    acTypes: ["AC"],
    coachCategories: ["Economy", "Business", "Scania", "Volvo", "Sleeper"],
    websiteUrl: "https://greenlinebd.com/",
    bookingUrl: "https://greenlinebd.com/",
    helpline: null,
    notes:
      "Operates exclusively AC coaches connecting Dhaka to major divisions and Cox's Bazar. Official booking site requires checking live seat availability and exact departure times per date.",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "shyamoli-paribahan",
    name: "Shyamoli Paribahan",
    serviceTier: "AC & Non-AC Intercity",
    acTypes: ["AC", "Non-AC"],
    coachCategories: ["Standard Non-AC", "AC"],
    websiteUrl: "https://shyamolitickets.com/",
    bookingUrl: "https://shyamolitickets.com/",
    helpline: null,
    notes:
      "Extensive AC and Non-AC nationwide intercity network including Dhaka, Gazipur, Chattogram, Cox's Bazar, Sylhet, Rajshahi, Khulna, and Rangpur.",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "hanif-enterprise",
    name: "Hanif Enterprise",
    serviceTier: "AC & Non-AC Intercity",
    acTypes: ["AC", "Non-AC"],
    coachCategories: ["Non-AC Chair Coach", "AC Super", "Luxury AC"],
    websiteUrl: "https://www.hanifbus.com/",
    bookingUrl: "https://bdtickets.com/",
    helpline: "16460 (via bdtickets)",
    notes:
      "One of Bangladesh's largest intercity operators. Official schedules and live fares vary by date and counter; book via authorized ticketing partners (bdtickets / Shohoz) or local counters.",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "ena-transport",
    name: "Ena Transport (Pvt.) Ltd.",
    serviceTier: "AC & Non-AC Intercity",
    acTypes: ["AC", "Non-AC"],
    coachCategories: ["Non-AC", "AC Hyundai", "AC Scania"],
    websiteUrl: "https://ena.shohoz.com/",
    bookingUrl: "https://www.shohoz.com/bus-tickets",
    helpline: "16374 (via Shohoz)",
    notes:
      "Major operator across Dhaka, Gazipur, Mymensingh, Sylhet, Chattogram, and Cox's Bazar corridors. Tickets are sold via Shohoz.",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "alpha-express",
    name: "Alpha Express",
    serviceTier: "AC & Non-AC Intercity",
    acTypes: ["AC", "Non-AC"],
    coachCategories: ["Non-AC", "AC"],
    websiteUrl: "https://alphaexpressbd.com/",
    bookingUrl: "https://alphaexpressbd.com/",
    helpline: null,
    notes:
      "Listed across Gazipur (Shibbari / Mawna), Dhaka, Chattogram, and Cox's Bazar / Teknaf corridors. Verify live departure times and exact fares on the booking portal.",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "sakura-paribahan",
    name: "Sakura Paribahan",
    serviceTier: "AC & Non-AC Intercity (Southern / Padma Bridge)",
    acTypes: ["AC", "Non-AC"],
    coachCategories: ["Non-AC", "AC"],
    websiteUrl: "https://sakuraparibahanbd.com/",
    bookingUrl: "https://sakuraparibahanbd.com/",
    helpline: null,
    notes:
      "Specializes in Dhaka–Barishal–Patuakhali–Kuakata routes via the Padma Bridge, with connections reported from Abdullahpur and Gazipur.",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
  {
    id: "sp-golden-line",
    name: "SP Golden Line",
    serviceTier: "AC & Non-AC Intercity (Southwestern & Southern)",
    acTypes: ["AC", "Non-AC"],
    coachCategories: ["Non-AC", "AC", "Sleeper"],
    websiteUrl: "https://www.spgoldenline.com/",
    bookingUrl: "https://www.spgoldenline.com/",
    helpline: null,
    notes:
      "Operates routes connecting Dhaka to southwestern and southern districts including Barishal and Kuakata via the Padma Bridge.",
    lastCheckedAt: LAST_CHECKED_DATE,
  },
];

export function getOperatorById(operatorId) {
  return (
    longDistanceOperators.find((operator) => operator.id === operatorId) ?? null
  );
}
