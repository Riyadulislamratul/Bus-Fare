/**
 * Bus Fare BD — Stop normalization, alias resolution, and duplicate detection.
 */

import { STOP_ALIASES } from "./routeAliases.js";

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

// Fast lookup map: normalized alias or canonical -> canonical name
const ALIAS_TO_CANONICAL = new Map();

for (const [canonical, aliases] of Object.entries(STOP_ALIASES)) {
  ALIAS_TO_CANONICAL.set(normalizeStopName(canonical), canonical);
  for (const alias of aliases) {
    ALIAS_TO_CANONICAL.set(normalizeStopName(alias), canonical);
  }
}

/**
 * Resolve an English stop name, alias, or Bengali name to its canonical key.
 * Exact lookup only — prevents false partial matches like "Mirpur 1" vs "Mirpur 10".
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
 * Detect duplicate stops inside an ordered stop array.
 */
export function findDuplicateStops(stops = []) {
  const seen = new Set();
  const duplicates = [];

  for (const stop of stops) {
    const key = resolveStopKey(stop);
    if (seen.has(key)) {
      duplicates.push(stop);
    } else {
      seen.add(key);
    }
  }

  return duplicates;
}

/**
 * Build searchable metadata for every unique stop across routes.
 */
export function buildStopOptions(routes = []) {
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
