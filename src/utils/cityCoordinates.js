/**
 * Approximate city-center coordinates used to place long-distance trip
 * origin and destination markers on the Leaflet map and request road
 * routing from OSRM.
 *
 * NOTE: These are city-level reference coordinates, not exact bus counter
 * coordinates. Road distance returned by OSRM is marked as an estimate.
 */

export const CITY_COORDINATES = {
  Dhaka: [23.8103, 90.4125],
  Gazipur: [23.9999, 90.4203],
  "Cox's Bazar": [21.4272, 92.0058],
  Chattogram: [22.3569, 91.7832],
  Sylhet: [24.8949, 91.8687],
  Rangpur: [25.7439, 89.2752],
  Rajshahi: [24.3745, 88.6042],
  Khulna: [22.8456, 89.5403],
  Barishal: [22.701, 90.3535],
  Kuakata: [21.8211, 90.1213],
  Mymensingh: [24.7471, 90.4203],
};

function normalize(value = "") {
  return String(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function getCityCoordinates(cityName) {
  if (!cityName) return null;
  const target = normalize(cityName);

  for (const [name, coordinates] of Object.entries(CITY_COORDINATES)) {
    if (normalize(name) === target) {
      return coordinates;
    }
  }

  return null;
}
