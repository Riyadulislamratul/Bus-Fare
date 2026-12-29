/**
 * Bus Fare BD — Bus route database and stop matching utilities.
 *
 * IMPORTANT:
 * - Phase 1 covers Dhaka ↔ Gazipur local bus operators:
 *     1. Gazipur Paribahan
 *     2. VIP (VIP 27)
 *     3. Basumati Transport (Bosomuti)
 *     4. Obhijat Transport (needs verification for Gazipur extension)
 * - Existing BRTC intercity records are preserved as-is.
 * - Reverse-direction matching is enabled ONLY when bidirectional
 *   operation is supported by published references.
 * - Source URLs must be plain URLs, not Markdown links.
 */

export const busRoutes = [
  {
    id: "dhaka-gazipur-paribahan-motijheel-shibbari",
    operator: "Gazipur Paribahan",
    operatorAliases: ["গাজীপুর পরিবহন", "Gazipur Paribahan Local"],
    routeName: "Motijheel — Shib Bari",
    serviceType: "city",
    region: "Dhaka and Gazipur",
    direction: "Motijheel to Shib Bari",
    reverseDirectionLabel: "Shib Bari to Motijheel",
    allowReverseDirection: true,
    stops: [
      "Motijheel",
      "Paltan",
      "Kakrail",
      "Shantinagar",
      "Malibagh",
      "Mouchak",
      "Mogbazar",
      "Nabisco",
      "Mohakhali",
      "Chairman Bari",
      "Sainik Club",
      "Kakali",
      "Banani",
      "Staff Road",
      "MES",
      "Shewra",
      "Kuril",
      "Khilkhet",
      "Airport",
      "Jashimuddin",
      "Rajlakshmi",
      "Azampur",
      "House Building",
      "Abdullahpur",
      "Tongi",
      "Station Road",
      "Mill Gate",
      "Board Bazar",
      "Gazipur Chourasta",
      "Shib Bari",
    ],
    sourceUrl:
      "https://dhakabusservice.com/bus/gazipur-paribahan-bus-route/",
    verificationStatus: "unverified",
    notes:
      "Published route listing (Motijheel ⇄ Shib Bari via Mohakhali, Airport, Tongi, Board Bazar, Gazipur Chourasta). Reverse-direction service is documented in published route directories; verify current stops with the operator.",
  },

  {
    id: "dhaka-vip-azimpur-gazipur",
    operator: "VIP",
    operatorAliases: ["VIP 27", "ভিআইপি ২৭", "ভিআইপি পরিবহন"],
    routeName: "Azimpur — Gazipur Chourasta",
    serviceType: "city",
    region: "Dhaka and Gazipur",
    direction: "Azimpur to Gazipur Chourasta",
    reverseDirectionLabel: "Gazipur Chourasta to Azimpur",
    allowReverseDirection: true,
    stops: [
      "Azimpur",
      "Nilkhet",
      "New Market",
      "City College",
      "Kalabagan",
      "Banani",
      "Kakali",
      "MES",
      "Shewra",
      "Kuril",
      "Khilkhet",
      "Airport",
      "Jashimuddin",
      "Rajlakshmi",
      "Azampur",
      "House Building",
      "Abdullahpur",
      "Tongi",
      "Station Road",
      "Mill Gate",
      "Board Bazar",
      "Gazipur Chourasta",
    ],
    sourceUrl:
      "https://busmama.app/buses/vip-27",
    verificationStatus: "unverified",
    notes:
      "Listed as VIP 27 (Azimpur ⇄ Gazipur Chourasta). Reverse order is listed in published sources; verify intermediate stops between Kalabagan and Banani with the operator.",
  },

  {
    id: "dhaka-basumati-gabtoli-gazipur",
    operator: "Basumati Transport",
    operatorAliases: ["Bosomuti", "Boshumoti", "বসুমতি পরিবহন", "বসুমতি ট্রান্সপোর্ট"],
    routeName: "Gabtoli — Gazipur Chourasta",
    serviceType: "city",
    region: "Dhaka and Gazipur",
    direction: "Gabtoli to Gazipur Chourasta",
    reverseDirectionLabel: "Gazipur Chourasta to Gabtoli",
    allowReverseDirection: true,
    stops: [
      "Gabtoli",
      "Mirpur 1",
      "Sony Cinema Hall",
      "Mirpur 2",
      "Mirpur 10",
      "Mirpur 11",
      "Purobi",
      "Kalshi",
      "ECB Square",
      "MES",
      "Shewra",
      "Kuril",
      "Khilkhet",
      "Airport",
      "Jashimuddin",
      "Rajlakshmi",
      "Azampur",
      "House Building",
      "Abdullahpur",
      "Tongi",
      "Station Road",
      "Mill Gate",
      "Board Bazar",
      "Gazipur Chourasta",
    ],
    sourceUrl:
      "https://dhakabusservice.com/bus/basumati-transport-bus-route/",
    verificationStatus: "unverified",
    notes:
      "Published route listing (Gabtoli ⇄ Gazipur Chourasta via Mirpur, Kalshi, Airport, Tongi, Board Bazar). Locally also referred to as Bosomuti/Boshumoti. Confirm current stops and diversions with the operator.",
  },

  {
    id: "dhaka-obhijat-agargaon-abdullahpur",
    operator: "Obhijat Transport",
    operatorAliases: ["Obhijat", "Abhijat", "Avijat", "অভিজাত পরিবহন"],
    routeName: "Agargaon — Abdullahpur (Gazipur extension unverified)",
    serviceType: "city",
    region: "Dhaka and Gazipur",
    direction: "Agargaon to Abdullahpur",
    reverseDirectionLabel: null,
    allowReverseDirection: false,
    stops: [
      "Agargaon",
      "Mirpur 10",
      "Kalshi",
      "Kuril",
      "Airport",
      "Uttara",
      "Abdullahpur",
    ],
    sourceUrl:
      "https://politicsnews24.com/",
    verificationStatus: "needs_review",
    notes:
      "Needs verification: published Dhaka route references list Agargaon to Abdullahpur (via Mirpur 10, Kalshi, Kuril, Airport, Uttara). Some commuter sources mention trips extending toward Tongi/Gazipur, but a verified stop list beyond Abdullahpur and confirmed reverse service are not yet available.",
  },

  {
    id: "brtc-dhaka-khulna",
    operator: "Bangladesh Road Transport Corporation (BRTC)",
    routeName: "Dhaka — Khulna",
    serviceType: "intercity",
    region: "Dhaka and Khulna",
    direction: "Dhaka to Khulna",
    allowReverseDirection: false,
    stops: ["Dhaka", "Khulna"],
    sourceUrl:
      "https://brtc.gov.bd/pages/static-pages/6922e0e1933eb65569e29008",
    verificationStatus: "needs_review",
    notes:
      "Endpoint-only record. Intermediate stops and reverse service need verification.",
  },

  {
    id: "brtc-dhaka-lakshmipur",
    operator: "Bangladesh Road Transport Corporation (BRTC)",
    routeName: "Dhaka — Lakshmipur",
    serviceType: "intercity",
    region: "Dhaka and Lakshmipur",
    direction: "Dhaka to Lakshmipur",
    allowReverseDirection: false,
    stops: ["Dhaka", "Lakshmipur"],
    sourceUrl:
      "https://brtc.portal.gov.bd/pages/static-pages/যাত্রী-পরিবহন-সেবা-e84539-6922e0e1933eb65569e29008",
    verificationStatus: "needs_review",
    notes:
      "Endpoint-only record. Verify current service, intermediate stops and return journey.",
  },
];

/**
 * Explicit alias map: canonical stop name -> accepted English & Bengali variants.
 * Using exact lookup against this map avoids false matches such as
 * "Mirpur 1" matching "Mirpur 10" or "Mirpur 11".
 */
export const STOP_ALIASES = {
  Motijheel: ["মতিঝিল", "Motijhil"],
  Paltan: ["পল্টন", "Purana Paltan", "Paltan More"],
  Kakrail: ["কাকরাইল", "Kakrail More"],
  Shantinagar: ["শান্তিনগর", "Shanti Nagar"],
  Malibagh: ["মালিবাগ", "Malibagh Moor", "Malibagh More", "Malibag"],
  Mouchak: ["মৌচাক", "Mouchak More"],
  Mogbazar: ["মগবাজার", "Moghbazar"],
  Nabisco: ["নাবিস্কো", "Nabisco More"],
  Mohakhali: ["মহাখালী", "Mohakhali Bus Terminal"],
  "Chairman Bari": ["চেয়ারম্যান বাড়ি", "Chairmanbari"],
  "Sainik Club": ["সৈনিক ক্লাব", "Soinik Club"],
  Kakali: ["কাকলী", "Kakoli", "Kakoli More"],
  Banani: ["বনানী"],
  "Staff Road": ["স্টাফ রোড"],
  MES: ["এমইএস", "M.E.S"],
  Shewra: ["শেওড়া", "Sheora"],
  Kuril: ["কুড়িল", "কুড়িল বিশ্বরোড", "Kuril Bishwa Road", "Kuril Biswaroad", "Kuril Bishwaroad"],
  Khilkhet: ["খিলক্ষেত"],
  Airport: ["এয়ারপোর্ট", "বিমানবন্দর", "Hazrat Shahjalal Airport", "Dhaka Airport"],
  Jashimuddin: ["জসিমউদ্দিন", "Jasimuddin", "Jashimuddin Uttara", "Uttara Jashimuddin"],
  Rajlakshmi: ["রাজলক্ষ্মী", "Rajlokkhi", "Rajlakshmi Uttara"],
  Azampur: ["আজমপুর", "Azampur Uttara"],
  "House Building": ["হাউজ বিল্ডিং", "Housebuilding", "Uttara House Building"],
  Uttara: ["উত্তরা"],
  Abdullahpur: ["আব্দুল্লাহপুর", "Abdulahpur"],
  Tongi: ["টঙ্গী", "Tongi Bazar", "Tongi College Gate"],
  "Station Road": ["স্টেশন রোড", "Tongi Station Road"],
  "Mill Gate": ["মিল গেট", "Milgate"],
  "Board Bazar": ["বোর্ড বাজার", "Boardbazar"],
  "Gazipur Chourasta": [
    "গাজীপুর চৌরাস্তা",
    "চান্দনা চৌরাস্তা",
    "Gazipur Chowrasta",
    "Chandana Chowrasta",
    "Chandna Chowrasta",
    "Chourasta",
    "Chowrasta",
  ],
  "Shib Bari": ["শিব বাড়ি", "শিববাড়ি", "Shibbari", "Joydebpur Shib Bari"],
  Gabtoli: ["গাবতলী", "Gabtoli Bus Terminal"],
  "Mirpur 1": ["মিরপুর ১", "Mirpur-1", "Mirpur 01", "Mirpur One"],
  "Sony Cinema Hall": ["সনি সিনেমা হল", "Sony Square"],
  "Mirpur 2": ["মিরপুর ২", "Mirpur-2", "Mirpur 02", "Mirpur Two"],
  "Mirpur 10": ["মিরপুর ১০", "Mirpur-10", "Mirpur Ten"],
  "Mirpur 11": ["মিরপুর ১১", "Mirpur-11", "Mirpur Eleven"],
  Purobi: ["পূরবী", "Purobi Cinema Hall"],
  Kalshi: ["কালশী", "Kalshi More"],
  "ECB Square": ["ইসিবি চত্বর", "ECB Chattor", "ECB"],
  Agargaon: ["আগারগাঁও", "Agargaon IDB"],
  Azimpur: ["আজিমপুর", "Azimpur Bus Stand"],
  Nilkhet: ["নীলক্ষেত"],
  "New Market": ["নিউ মার্কেট", "Newmarket"],
  "City College": ["সিটি কলেজ", "Dhaka City College"],
  Kalabagan: ["কলাবাগান"],
  Dhaka: ["ঢাকা"],
  Khulna: ["খুলনা"],
  Lakshmipur: ["লক্ষ্মীপুর", "Laxmipur"],
};

/**
 * Normalize stop names so differences in capitalization, punctuation,
 * dashes, and extra spacing do not prevent exact alias matching.
 */
export function normalizeStopName(value = "") {
  return String(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[–—-]/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Build fast lookup: normalized alias/canonical -> canonical name
const ALIAS_TO_CANONICAL = new Map();

for (const [canonical, aliases] of Object.entries(STOP_ALIASES)) {
  ALIAS_TO_CANONICAL.set(normalizeStopName(canonical), canonical);
  for (const alias of aliases) {
    ALIAS_TO_CANONICAL.set(normalizeStopName(alias), canonical);
  }
}

/**
 * Resolve an English stop name, alias, or Bengali name to its
 * canonical key. Returns normalized input if no alias is registered.
 */
export function resolveStopKey(value = "") {
  const normalized = normalizeStopName(value);
  if (!normalized) return "";

  const canonical = ALIAS_TO_CANONICAL.get(normalized);
  return canonical ? normalizeStopName(canonical) : normalized;
}

/**
 * Get the Bengali label for a canonical stop name if available.
 */
export function getStopBengaliLabel(stopName) {
  const aliases = STOP_ALIASES[stopName];
  if (!aliases) return "";
  return aliases.find((alias) => /[\u0980-\u09FF]/.test(alias)) ?? "";
}

/**
 * Get searchable metadata for every unique stop in the route list.
 */
export function getStopOptions(routes = busRoutes) {
  const uniqueStops = new Map();

  for (const route of routes) {
    for (const stop of route.stops) {
      const key = resolveStopKey(stop);

      if (key && !uniqueStops.has(key)) {
        uniqueStops.set(key, {
          name: stop,
          bengaliName: getStopBengaliLabel(stop),
          aliases: STOP_ALIASES[stop] ?? [],
        });
      }
    }
  }

  return [...uniqueStops.values()].sort((a, b) =>
    a.name.localeCompare(b.name, "en")
  );
}

/**
 * Return unique canonical stop names for selectors.
 */
export function getAllStops(routes = busRoutes) {
  return getStopOptions(routes).map((option) => option.name);
}

/**
 * Match a stop query (English, alias, or Bengali) strictly against
 * canonical names and registered aliases to avoid false matches.
 */
export function findMatchingStopName(query, routes = busRoutes) {
  const targetKey = resolveStopKey(query);
  if (!targetKey) return null;

  for (const stop of getAllStops(routes)) {
    if (resolveStopKey(stop) === targetKey) {
      return stop;
    }
  }

  return null;
}

/**
 * Find direct routes serving both origin and destination in the
 * correct travel order.
 *
 * - Exact canonical/alias matching only (prevents "Mirpur 1" matching "Mirpur 10").
 * - Reverse matching is permitted ONLY when allowReverseDirection === true.
 * - stopsBetween always follows the user's selected boarding -> drop-off order.
 */
export function findDirectBuses(
  origin,
  destination,
  routes = busRoutes
) {
  const originKey = resolveStopKey(origin);
  const destinationKey = resolveStopKey(destination);

  if (
    !originKey ||
    !destinationKey ||
    originKey === destinationKey
  ) {
    return [];
  }

  return routes
    .map((route) => {
      const resolvedStops = route.stops.map(resolveStopKey);

      const originIndex = resolvedStops.indexOf(originKey);
      const destinationIndex = resolvedStops.indexOf(destinationKey);

      if (originIndex === -1 || destinationIndex === -1) {
        return null;
      }

      // Forward direction: destination appears strictly after origin.
      if (destinationIndex > originIndex) {
        return {
          ...route,
          boardingStop: route.stops[originIndex],
          dropoffStop: route.stops[destinationIndex],
          stopsBetween: route.stops.slice(
            originIndex,
            destinationIndex + 1
          ),
          stopCount: destinationIndex - originIndex + 1,
          matchedDirection: "forward",
          matchedDirectionLabel: route.direction,
        };
      }

      // Reverse direction: allowed only when supported by route metadata.
      if (route.allowReverseDirection === true) {
        const reverseStops = [...route.stops].reverse();
        const reverseKeys = reverseStops.map(resolveStopKey);

        const reverseOriginIndex = reverseKeys.indexOf(originKey);
        const reverseDestinationIndex =
          reverseKeys.indexOf(destinationKey);

        if (
          reverseOriginIndex !== -1 &&
          reverseDestinationIndex > reverseOriginIndex
        ) {
          return {
            ...route,
            boardingStop: reverseStops[reverseOriginIndex],
            dropoffStop: reverseStops[reverseDestinationIndex],
            stopsBetween: reverseStops.slice(
              reverseOriginIndex,
              reverseDestinationIndex + 1
            ),
            stopCount:
              reverseDestinationIndex - reverseOriginIndex + 1,
            matchedDirection: "reverse",
            matchedDirectionLabel:
              route.reverseDirectionLabel ??
              `${reverseStops[0]} to ${reverseStops[reverseStops.length - 1]}`,
          };
        }
      }

      return null;
    })
    .filter(Boolean)
    .sort((a, b) => a.stopCount - b.stopCount);
}
