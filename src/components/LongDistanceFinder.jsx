import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpDown,
  Bus,
  Calendar,
  CircleAlert,
  Clock,
  ExternalLink,
  MapPin,
  MapPinned,
  Route,
  ShieldCheck,
  Ticket,
  Wallet,
} from "lucide-react";

import {
  VERIFICATION_LABELS,
  findLongDistanceRoutes,
  formatLongDistanceFare,
  getLongDistanceSearchTerms,
  getTripAvailabilityPlaceholder,
  sortLongDistanceRoutes,
} from "../data/longDistanceRoutes";

import {
  getOperatorById,
  longDistanceOperators,
} from "../data/longDistanceOperators";

import {
  calculateBusFare,
  formatTaka,
} from "../data/fareRates";

const STATUS_BADGE_STYLES = {
  verified: "bg-emerald-50 text-emerald-800 border-emerald-200",
  partially_verified: "bg-blue-50 text-blue-800 border-blue-200",
  needs_review: "bg-amber-50 text-amber-800 border-amber-200",
  unavailable: "bg-slate-100 text-slate-600 border-slate-200",
};

const QUICK_CORRIDORS = [
  { label: "Gazipur → Cox's Bazar", origin: "Gazipur", destination: "Cox's Bazar" },
  { label: "Cox's Bazar → Gazipur", origin: "Cox's Bazar", destination: "Gazipur" },
  { label: "Dhaka → Cox's Bazar", origin: "Dhaka", destination: "Cox's Bazar" },
  { label: "Cox's Bazar → Dhaka", origin: "Cox's Bazar", destination: "Dhaka" },
  { label: "Gazipur → Chattogram", origin: "Gazipur", destination: "Chattogram" },
  { label: "Chattogram → Gazipur", origin: "Chattogram", destination: "Gazipur" },
];

function operatorInitials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDuration(minutes) {
  if (!Number.isFinite(minutes) || minutes < 0) return "Unavailable";
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  if (hours === 0) return `${mins} min`;
  return mins ? `${hours} hr ${mins} min` : `${hours} hr`;
}

export default function LongDistanceFinder({
  onSelectTrip,
  selectedTrip = null,
  distanceKm = null,
  durationMinutes = null,
  routeStatus = "idle",
  routeError = "",
}) {
  const searchTerms = useMemo(() => getLongDistanceSearchTerms(), []);

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [acFilter, setAcFilter] = useState("all");
  const [operatorFilter, setOperatorFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [sortBy, setSortBy] = useState("lowest_fare");

  const results = useMemo(() => {
    const filtered = findLongDistanceRoutes({
      origin,
      destination,
      acFilter,
      operatorFilter,
      verificationFilter,
    });
    return sortLongDistanceRoutes(filtered, sortBy);
  }, [origin, destination, acFilter, operatorFilter, verificationFilter, sortBy]);

  const distanceEstimate =
    selectedTrip &&
    routeStatus === "success" &&
    Number.isFinite(distanceKm) &&
    distanceKm > 0
      ? calculateBusFare({
          distanceKm,
          serviceType: "intercity",
          isStudent: false,
        })
      : null;

  function swapCities() {
    setOrigin(destination);
    setDestination(origin);
  }

  function applyQuickCorridor(corridor) {
    setOrigin(corridor.origin);
    setDestination(corridor.destination);
  }

  function handleSelectTrip(route) {
    if (onSelectTrip) {
      onSelectTrip(route);
    }
  }

  const selectedAvailability =
    selectedTrip && travelDate
      ? getTripAvailabilityPlaceholder(selectedTrip.id, travelDate)
      : null;

  return (
    <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      {/* Header */}
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <Ticket size={23} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Long-distance bus search &amp; comparison
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Search by city or boarding counter, compare operators and published
            fares, and select a trip to view its OSRM road route and
            distance-based estimate on the map.
          </p>
        </div>
      </div>

      {/* Quick corridor buttons */}
      <div className="mb-5 flex flex-wrap gap-2">
        {QUICK_CORRIDORS.map((corridor) => {
          const active =
            origin === corridor.origin && destination === corridor.destination;
          return (
            <button
              key={corridor.label}
              type="button"
              onClick={() => applyQuickCorridor(corridor)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50"
              }`}
            >
              {corridor.label}
            </button>
          );
        })}
      </div>

      {/* Route search form */}
      <datalist id="ld-search-terms">
        {searchTerms.map((term) => (
          <option key={term} value={term} />
        ))}
      </datalist>

      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <MapPin size={15} className="text-emerald-600" />
            Origin city or boarding point
          </span>
          <input
            type="text"
            list="ld-search-terms"
            value={origin}
            onChange={(event) => setOrigin(event.target.value)}
            placeholder="e.g. Gazipur, Dhaka, Rajarbagh, Chandra"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </label>

        <button
          type="button"
          onClick={swapCities}
          aria-label="Swap origin and destination"
          title="Swap origin and destination"
          className="flex h-10 w-10 items-center justify-center justify-self-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100"
        >
          <ArrowDownUp size={17} />
        </button>

        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <MapPin size={15} className="text-rose-500" />
            Destination city or counter
          </span>
          <input
            type="text"
            list="ld-search-terms"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="e.g. Cox's Bazar, Chattogram, Sylhet"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </label>
      </div>

      {/* Filters and sorting */}
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Calendar size={13} />
            Journey date
          </span>
          <input
            type="date"
            value={travelDate}
            onChange={(event) => setTravelDate(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">
            Operator
          </span>
          <select
            value={operatorFilter}
            onChange={(event) => setOperatorFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All operators</option>
            {longDistanceOperators.map((op) => (
              <option key={op.id} value={op.id}>
                {op.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">
            AC / Non-AC
          </span>
          <select
            value={acFilter}
            onChange={(event) => setAcFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All coaches</option>
            <option value="ac">Includes AC</option>
            <option value="ac-only">AC only</option>
            <option value="non-ac">Includes Non-AC</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">
            Verification
          </span>
          <select
            value={verificationFilter}
            onChange={(event) => setVerificationFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All statuses</option>
            <option value="verified">Verified</option>
            <option value="partially_verified">Partially verified</option>
            <option value="needs_review">Needs review</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <ArrowUpDown size={13} />
            Sort by
          </span>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="lowest_fare">Lowest published fare</option>
            <option value="earliest_departure">Earliest departure</option>
            <option value="coach_type">Coach type</option>
            <option value="ac">AC / Non-AC</option>
            <option value="operator">Operator (A–Z)</option>
          </select>
        </label>
      </div>

      {/* Selected trip side-by-side fare comparison */}
      {selectedTrip && (
        <div className="mt-6 rounded-2xl border-2 border-blue-200 bg-blue-50/40 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Selected trip comparison
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                {selectedTrip.operatorName} — {selectedTrip.matchedOrigin} →{" "}
                {selectedTrip.matchedDestination}
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                {selectedTrip.coachType} · {selectedTrip.acType}
                {travelDate ? ` · Date: ${travelDate}` : ""}
              </p>
            </div>

            {selectedTrip.bookingUrl && (
              <a
                href={selectedTrip.bookingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Open operator booking
                <ExternalLink size={13} />
              </a>
            )}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Ticket size={14} className="text-blue-600" />
                Operator ticket fare
              </div>
              <p className="mt-2 text-xl font-extrabold text-slate-900">
                {formatLongDistanceFare(selectedTrip.fare)}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-slate-500">
                Published operator range. Does not change automatically.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Wallet size={14} className="text-emerald-600" />
                Bus Fare BD estimate
              </div>
              <p className="mt-2 text-xl font-extrabold text-emerald-700">
                {routeStatus === "loading"
                  ? "Calculating..."
                  : distanceEstimate
                    ? formatTaka(distanceEstimate.actualFare, 2)
                    : "Unavailable"}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-slate-500">
                {distanceEstimate
                  ? `${distanceEstimate.distanceKm.toFixed(1)} km × ৳${distanceEstimate.ratePerKm.toFixed(2)}/km (intercity)`
                  : "Requires a valid OSRM road route."}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Route size={14} className="text-violet-600" />
                OSRM road estimate
              </div>
              <p className="mt-2 text-xl font-extrabold text-slate-900">
                {routeStatus === "loading"
                  ? "Calculating..."
                  : routeStatus === "success" && Number.isFinite(distanceKm)
                    ? `${distanceKm.toFixed(1)} km`
                    : "Unavailable"}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-slate-500">
                {routeStatus === "success" && Number.isFinite(durationMinutes)
                  ? `Approx. ${formatDuration(durationMinutes)} driving (city centers)`
                  : routeStatus === "error"
                    ? routeError || "Road routing failed (no straight-line fallback)."
                    : "Shown on the Leaflet map above."}
              </p>
            </div>
          </div>

          <p className="mt-3 text-xs leading-5 text-slate-600">
            <strong>Important:</strong> The distance-based estimate is{" "}
            <em>not</em> the operator&apos;s ticket price and does not replace
            the published ticket fare. Bus Fare BD cannot reserve seats directly;
            use the operator&apos;s official booking portal.
          </p>

          {selectedTrip.intermediateStops?.length > 0 && (
            <p className="mt-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">
                Intermediate stops:
              </span>{" "}
              {selectedTrip.intermediateStops.join(" → ")}
            </p>
          )}

          {selectedAvailability && (
            <p className="mt-2 text-xs text-amber-800">
              {selectedAvailability.message}
            </p>
          )}
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">
        <CircleAlert size={16} className="mt-0.5 shrink-0" />
        <p>
          No public open API is exposed by these operators. Live seat
          availability and exact departure times are not fabricated. Student
          concession does not apply to intercity tickets.
        </p>
      </div>

      {/* Results summary */}
      <div className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-slate-900">Search results</h3>
        <span className="text-sm text-slate-500">
          {results.length} route{results.length === 1 ? "" : "s"} found
        </span>
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-8 text-center">
          <Bus className="mx-auto mb-3 text-slate-400" size={30} />
          <p className="font-semibold text-slate-800">
            No matching long-distance routes found
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Try clearing filters or searching another city or counter. This
            starter database does not include every operator in Bangladesh.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {results.map((route) => {
            const operator = getOperatorById(route.operatorId);
            const isSelected =
              selectedTrip?.id === route.id &&
              selectedTrip?.matchedDirection === route.matchedDirection;

            return (
              <article
                key={`${route.id}-${route.matchedDirection}`}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition sm:p-5 ${
                  isSelected
                    ? "border-blue-500 bg-blue-50/30 ring-1 ring-blue-500"
                    : "border-slate-200 hover:border-blue-200 hover:shadow-sm"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-extrabold text-white">
                        {operatorInitials(route.operatorName)}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">
                          {route.operatorName}
                        </h4>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {route.coachType} · {route.acType}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE_STYLES[route.verificationStatus] ??
                        STATUS_BADGE_STYLES.needs_review
                      }`}
                    >
                      <ShieldCheck size={12} />
                      {VERIFICATION_LABELS[route.verificationStatus] ??
                        "Needs review"}
                    </span>
                  </div>

                  {/* Origin -> Destination */}
                  <div className="mt-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                    <span>{route.matchedOrigin}</span>
                    <ArrowRight size={16} className="text-blue-600" />
                    <span>{route.matchedDestination}</span>
                    <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                      {route.serviceType === "direct" ? "Direct" : "Via stops"}
                    </span>
                  </div>

                  {/* Fare & Schedule */}
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[11px] text-slate-500">
                        Published ticket fare
                      </p>
                      <p className="mt-0.5 text-base font-extrabold text-slate-900">
                        {formatLongDistanceFare(route.fare)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock size={12} />
                        Departure / Availability
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-700">
                        {route.departureTime ?? "Check booking portal"}
                      </p>
                      {route.arrivalTime && (
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Arrival: {route.arrivalTime}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Counters & Intermediate stops */}
                  <div className="mt-3 space-y-1 text-xs text-slate-600">
                    {route.boardingPoints?.length > 0 && (
                      <p>
                        <span className="font-semibold text-slate-700">
                          Boarding ({route.origin}):
                        </span>{" "}
                        {route.boardingPoints.join(", ")}
                      </p>
                    )}
                    {route.intermediateStops?.length > 0 && (
                      <p>
                        <span className="font-semibold text-slate-700">
                          Via:
                        </span>{" "}
                        {route.intermediateStops.join(", ")}
                      </p>
                    )}
                    {operator?.helpline && (
                      <p>
                        <span className="font-semibold text-slate-700">
                          Helpline:
                        </span>{" "}
                        {operator.helpline}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex flex-col">
                    <span className="text-[11px] text-slate-400">
                      Checked: {route.lastCheckedAt}
                    </span>
                    {route.sourceUrl && (
                      <a
                        href={route.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-semibold text-slate-600 underline underline-offset-2 hover:text-slate-900"
                      >
                        Source link
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectTrip(route)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                    >
                      <MapPinned size={13} />
                      {isSelected ? "Showing on map" : "View on map"}
                    </button>

                    {route.bookingUrl && (
                      <a
                        href={route.bookingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Book
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
