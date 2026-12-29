/**
 * Bus Fare BD — Unified local bus route adapter & search helpers.
 *
 * Re-exports the expanded database from localBusRoutes.js, operators.js,
 * routeAliases.js, and stops.js so all existing components and unit tests
 * continue working seamlessly.
 */

import { localBusRoutes } from "./localBusRoutes.js";
import { STOP_ALIASES } from "./routeAliases.js";
import {
  buildStopOptions,
  getStopBengaliLabel,
  normalizeStopName,
  resolveStopKey,
} from "./stops.js";

export { STOP_ALIASES, normalizeStopName, resolveStopKey, getStopBengaliLabel };
export const busRoutes = localBusRoutes;

// Cached stop options for default dataset to avoid recomputing on every render.
const DEFAULT_STOP_OPTIONS = buildStopOptions(localBusRoutes);
const DEFAULT_ALL_STOPS = DEFAULT_STOP_OPTIONS.map((option) => option.name);

export function getStopOptions(routes = busRoutes) {
  if (routes === busRoutes) return DEFAULT_STOP_OPTIONS;
  return buildStopOptions(routes);
}

export function getAllStops(routes = busRoutes) {
  if (routes === busRoutes) return DEFAULT_ALL_STOPS;
  return buildStopOptions(routes).map((option) => option.name);
}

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
export function findDirectBuses(origin, destination, routes = busRoutes) {
  const originKey = resolveStopKey(origin);
  const destinationKey = resolveStopKey(destination);

  if (!originKey || !destinationKey || originKey === destinationKey) {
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

      if (destinationIndex > originIndex) {
        return {
          ...route,
          boardingStop: route.stops[originIndex],
          dropoffStop: route.stops[destinationIndex],
          stopsBetween: route.stops.slice(originIndex, destinationIndex + 1),
          stopCount: destinationIndex - originIndex + 1,
          matchedDirection: "forward",
          matchedDirectionLabel: route.direction,
        };
      }

      if (route.allowReverseDirection === true) {
        const reverseStops = [...route.stops].reverse();
        const reverseKeys = reverseStops.map(resolveStopKey);
        const reverseOriginIndex = reverseKeys.indexOf(originKey);
        const reverseDestinationIndex = reverseKeys.indexOf(destinationKey);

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
            stopCount: reverseDestinationIndex - reverseOriginIndex + 1,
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
