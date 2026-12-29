const CACHE_KEY = "bus-fare-bd-stop-coordinates-v3";
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const OSRM_URL = "https://router.project-osrm.org/route/v1/driving";

/**
 * Rough geographic bounds used to catch ambiguous geocoding results
 * (e.g., a stop name resolving to a town in another district).
 */
const REGION_BOUNDS = {
  "dhaka and gazipur": {
    minLat: 23.6,
    maxLat: 24.15,
    minLon: 90.2,
    maxLon: 90.65,
  },
};

function normalizeName(name) {
  return String(name)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[–—-]/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isWithinRegionBounds(lat, lon, region) {
  const bounds = REGION_BOUNDS[normalizeName(region)];
  if (!bounds) return true;

  return (
    lat >= bounds.minLat &&
    lat <= bounds.maxLat &&
    lon >= bounds.minLon &&
    lon <= bounds.maxLon
  );
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Continue without caching if storage is unavailable.
  }
}

let lastRequestTime = 0;

async function geocodeStop(name, region, signal) {
  const cache = readCache();
  const key = `${normalizeName(name)}|${normalizeName(region)}`;

  if (cache[key]) {
    return cache[key];
  }

  const elapsed = Date.now() - lastRequestTime;

  if (elapsed < 1100) {
    await new Promise((resolve) =>
      setTimeout(resolve, 1100 - elapsed)
    );
  }

  if (signal?.aborted) {
    throw new DOMException("Request cancelled", "AbortError");
  }

  lastRequestTime = Date.now();

  const searchQuery = `${name}, ${region}, Bangladesh`;
  const params = new URLSearchParams({
    q: searchQuery,
    format: "jsonv2",
    limit: "5",
    countrycodes: "bd",
    addressdetails: "1",
  });

  const response = await fetch(`${NOMINATIM_URL}?${params}`, {
    signal,
    headers: { "Accept-Language": "en" },
  });

  if (!response.ok) {
    throw new Error(`Could not look up "${name}".`);
  }

  const results = await response.json();

  if (!results.length) {
    throw new Error(
      `No location found for "${name}" in ${region}.`
    );
  }

  // Prefer a result inside Bangladesh AND inside the expected corridor bounds.
  const validResults = results.filter((item) => {
    const isBd = item.address?.country_code?.toLowerCase() === "bd";
    const lat = Number(item.lat);
    const lon = Number(item.lon);
    return (
      isBd &&
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      isWithinRegionBounds(lat, lon, region)
    );
  });

  if (!validResults.length) {
    throw new Error(
      `Ambiguous or out-of-area location returned for "${name}" (${region}). Coordinates need confirmation.`
    );
  }

  const result = validResults[0];

  const location = {
    name,
    lat: Number(result.lat),
    lon: Number(result.lon),
    displayName: result.display_name,
    coordinatesVerified: false,
  };

  cache[key] = location;
  saveCache(cache);

  return location;
}

async function fetchRoadDistance(from, to, signal) {
  const url =
    `${OSRM_URL}/${from.lon},${from.lat};${to.lon},${to.lat}` +
    "?overview=false&steps=false";

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error("Road-routing service is unavailable.");
  }

  const data = await response.json();

  if (data.code !== "Ok" || !data.routes?.length) {
    throw new Error("Could not calculate road distance.");
  }

  return {
    distanceKm: data.routes[0].distance / 1000,
    durationMinutes: data.routes[0].duration / 60,
  };
}

/**
 * Estimate road distance along the selected segment's listed stops in order.
 * Only pass the boarding-to-destination slice (stopsBetween), never the
 * whole route when the user chose a partial journey.
 */
export async function calculateRouteSegmentDistance(
  stops,
  signal,
  region = "Dhaka and Gazipur"
) {
  if (!Array.isArray(stops) || stops.length < 2) {
    throw new Error("At least two stops are required.");
  }

  const locations = [];

  // Geocode stops sequentially to respect Nominatim rate limits.
  for (const stop of stops) {
    if (signal?.aborted) {
      throw new DOMException("Request cancelled", "AbortError");
    }

    locations.push(await geocodeStop(stop, region, signal));
  }

  let totalDistanceKm = 0;
  let totalDurationMinutes = 0;
  const segments = [];

  const isLocalCorridor = Boolean(REGION_BOUNDS[normalizeName(region)]);

  for (let i = 0; i < locations.length - 1; i++) {
    if (signal?.aborted) {
      throw new DOMException("Request cancelled", "AbortError");
    }

    const from = locations[i];
    const to = locations[i + 1];

    const segment = await fetchRoadDistance(from, to, signal);

    // Reject implausible gaps between consecutive local stops to avoid
    // showing misleading fares caused by bad geocoding.
    if (
      !Number.isFinite(segment.distanceKm) ||
      segment.distanceKm <= 0 ||
      (isLocalCorridor && segment.distanceKm > 25)
    ) {
      throw new Error(
        `Suspicious distance (${segment.distanceKm.toFixed(1)} km) between "${from.name}" and "${to.name}". ` +
          "Please confirm stop locations."
      );
    }

    totalDistanceKm += segment.distanceKm;
    totalDurationMinutes += segment.durationMinutes;

    segments.push({
      from: from.name,
      to: to.name,
      distanceKm: segment.distanceKm,
      durationMinutes: segment.durationMinutes,
      fromCoordinates: [from.lat, from.lon],
      toCoordinates: [to.lat, to.lon],
    });
  }

  return {
    distanceKm: totalDistanceKm,
    durationMinutes: totalDurationMinutes,
    waypointCount: locations.length,
    coordinates: locations.map(({ lat, lon }) => [lat, lon]),
    segments,
    isEstimate: true,
    coordinatesVerified: false,
  };
}
