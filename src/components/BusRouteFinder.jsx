import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  Bus,
  CircleAlert,
  Clock,
  GraduationCap,
  MapPin,
  Route,
  Search,
  Wallet,
} from "lucide-react";

import {
  findDirectBuses,
  findMatchingStopName,
  getStopOptions,
  normalizeStopName,
} from "../data/busRoutes";

import {
  calculateBusFare,
  formatTaka,
} from "../data/fareRates";

import {
  calculateRouteSegmentDistance,
} from "../utils/routeDistance";

const STATUS_LABELS = {
  verified: "Verified route",
  unverified: "Needs verification",
  needs_review: "Needs review",
};

function formatDuration(minutes) {
  if (!Number.isFinite(minutes) || minutes < 0) {
    return "Unavailable";
  }

  const totalMinutes = Math.round(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  if (hours === 0) return `${remainingMinutes} min`;

  return remainingMinutes
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`;
}

function ResultMetric({ icon: Icon, label, value, note }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
      <Icon size={20} className="mb-3 text-emerald-600" />
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-words text-xl font-bold text-slate-900">
        {value}
      </p>
      {note && (
        <p className="mt-1 text-xs leading-5 text-slate-500">{note}</p>
      )}
    </div>
  );
}

function StopAutocomplete({
  id,
  label,
  iconColor,
  placeholder,
  value,
  options,
  onChange,
}) {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const query = normalizeStopName(value);
    if (!query) return options.slice(0, 12);

    return options
      .filter((opt) => {
        if (normalizeStopName(opt.name).includes(query)) return true;
        if (normalizeStopName(opt.bengaliName).includes(query)) return true;
        return opt.aliases.some((alias) =>
          normalizeStopName(alias).includes(query)
        );
      })
      .slice(0, 12);
  }, [value, options]);

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
        <MapPin size={16} className={iconColor} />
        {label}
      </label>

      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />

      {open && filtered.length > 0 && (
        <ul
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {filtered.map((opt) => (
            <li key={opt.name}>
              <button
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault();
                  onChange(opt.name);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition hover:bg-emerald-50"
              >
                <span className="font-medium text-slate-800">{opt.name}</span>
                {opt.bengaliName && (
                  <span className="text-xs text-slate-500">{opt.bengaliName}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function BusRouteFinder() {
  const stopOptions = useMemo(() => getStopOptions(), []);

  const [originInput, setOriginInput] = useState("");
  const [destinationInput, setDestinationInput] = useState("");
  const [isStudent, setIsStudent] = useState(false);

  const [searchOrigin, setSearchOrigin] = useState("");
  const [searchDestination, setSearchDestination] = useState("");
  const [searched, setSearched] = useState(false);
  const [validationError, setValidationError] = useState("");

  const [routeDistances, setRouteDistances] = useState({});
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [distanceError, setDistanceError] = useState("");

  const results = useMemo(() => {
    if (!searched) return [];
    return findDirectBuses(searchOrigin, searchDestination);
  }, [searchOrigin, searchDestination, searched]);

  // Calculate road distance along ONLY the selected segment's stops.
  useEffect(() => {
    if (!searched || results.length === 0) {
      return undefined;
    }

    const controller = new AbortController();

    async function calculateDistances() {
      setLoadingRoutes(true);
      setRouteDistances({});
      setDistanceError("");

      const distances = {};
      const errors = [];

      for (const busRoute of results) {
        if (controller.signal.aborted) return;

        try {
          const result = await calculateRouteSegmentDistance(
            busRoute.stopsBetween,
            controller.signal,
            busRoute.region || "Dhaka and Gazipur"
          );

          distances[busRoute.id] = {
            distanceKm: result.distanceKm,
            durationMinutes: result.durationMinutes,
            waypointCount: result.waypointCount,
            coordinates: result.coordinates,
            isEstimate: result.isEstimate,
            coordinatesVerified: result.coordinatesVerified,
          };

          setRouteDistances({ ...distances });
        } catch (error) {
          if (error.name === "AbortError") return;

          distances[busRoute.id] = {
            error:
              error.message ||
              "Could not calculate this bus route's road distance.",
          };

          setRouteDistances({ ...distances });
          errors.push(busRoute.operator);
        }
      }

      if (!controller.signal.aborted && errors.length > 0) {
        setDistanceError(
          "Some route distances could not be calculated. Check the affected cards below or confirm the stop locations."
        );
      }

      if (!controller.signal.aborted) {
        setLoadingRoutes(false);
      }
    }

    calculateDistances();

    return () => controller.abort();
  }, [searched, searchOrigin, searchDestination, results]);

  function handleSearch(event) {
    event.preventDefault();
    setValidationError("");

    const matchedOrigin = findMatchingStopName(originInput);
    const matchedDestination = findMatchingStopName(destinationInput);

    if (!matchedOrigin || !matchedDestination) {
      setValidationError(
        "Please choose recognized stops from the suggestions (English names, aliases, or Bengali names)."
      );
      setSearched(false);
      return;
    }

    if (matchedOrigin === matchedDestination) {
      setValidationError(
        "Starting stop and destination must be two different stops."
      );
      setSearched(false);
      return;
    }

    setOriginInput(matchedOrigin);
    setDestinationInput(matchedDestination);
    setSearchOrigin(matchedOrigin);
    setSearchDestination(matchedDestination);
    setSearched(true);
  }

  function changeStop(setter, value) {
    setter(value);
    setSearched(false);
    setValidationError("");
    setRouteDistances({});
    setDistanceError("");
  }

  function swapStops() {
    setOriginInput(destinationInput);
    setDestinationInput(originInput);
    setSearched(false);
    setValidationError("");
    setRouteDistances({});
    setDistanceError("");
  }

  return (
    <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      {/* Header */}
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <Bus size={23} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Dhaka ↔ Gazipur local bus finder
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Search English, alias, or Bengali stop names to find direct local
            buses, segment road distances, normal/student fares, and rounded-up
            amounts.
          </p>
        </div>
      </div>

      {/* Stop selection */}
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <StopAutocomplete
            id="bus-origin-input"
            label="Boarding stop"
            iconColor="text-emerald-600"
            placeholder="e.g. Motijheel, মতিঝিল, Mirpur 1"
            value={originInput}
            options={stopOptions}
            onChange={(val) => changeStop(setOriginInput, val)}
          />

          <button
            type="button"
            onClick={swapStops}
            aria-label="Swap boarding stop and destination"
            title="Swap stops"
            className="flex h-11 w-11 items-center justify-center justify-self-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100"
          >
            <ArrowDownUp size={18} />
          </button>

          <StopAutocomplete
            id="bus-destination-input"
            label="Destination stop"
            iconColor="text-rose-500"
            placeholder="e.g. Gazipur Chourasta, চৌরাস্তা"
            value={destinationInput}
            options={stopOptions}
            onChange={(val) => changeStop(setDestinationInput, val)}
          />
        </div>

        {/* Student fare option */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <GraduationCap size={19} className="text-emerald-700" />
              <span className="text-sm font-semibold text-slate-800">
                Are you a student?
              </span>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1" role="radiogroup" aria-label="Are you a student?">
              <button
                type="button"
                role="radio"
                aria-checked={!isStudent}
                onClick={() => setIsStudent(false)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                  !isStudent
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                No
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={isStudent}
                onClick={() => setIsStudent(true)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                  isStudent
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Yes
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Applies half fare to local bus estimates only (never intercity
            tickets). Student concession eligibility and applicable rules must
            be verified with the operator and relevant authority; this is not a
            confirmed legal entitlement.
          </p>
        </div>

        {validationError && (
          <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <p>{validationError}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loadingRoutes}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Search size={18} />
          Find buses and fares
        </button>
      </form>

      {/* Data disclaimer */}
      <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm leading-5 text-amber-900">
        <CircleAlert size={18} className="mt-0.5 shrink-0" />
        <p>
          Route listings and geocoded stop coordinates are estimates under
          ongoing verification. Verify the exact boarding point, route, and fare
          with the operator before travelling.
        </p>
      </div>

      {/* Search results */}
      {searched && (
        <div className="mt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900">Search results</h3>
            <span className="text-sm text-slate-500">
              {results.length} matching route
              {results.length === 1 ? "" : "s"}
            </span>
          </div>

          {loadingRoutes && (
            <div role="status" className="mb-5 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
              Calculating segment distance along each matching route...
            </div>
          )}

          {distanceError && (
            <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
              <CircleAlert size={18} className="mt-0.5 shrink-0" />
              <p>{distanceError}</p>
            </div>
          )}

          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-8 text-center">
              <Bus className="mx-auto mb-3 text-slate-400" size={30} />
              <p className="font-semibold text-slate-800">
                No matching direct bus in the current dataset
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Both stops must appear on the same route in the supported
                direction. Some operators still require verification or return
                service confirmation.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((busRoute) => {
                const distance = routeDistances[busRoute.id];
                const fareInfo =
                  distance && !distance.error
                    ? calculateBusFare({
                        distanceKm: distance.distanceKm,
                        serviceType: busRoute.serviceType,
                        isStudent,
                      })
                    : null;

                return (
                  <article
                    key={busRoute.id}
                    className="rounded-2xl border border-slate-200 p-4 sm:p-5"
                  >
                    {/* Operator details */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-slate-900">
                          {busRoute.operator}
                        </h4>
                        <p className="mt-1 text-sm text-slate-600">
                          {busRoute.routeName}
                        </p>
                        <p className="mt-1 text-xs font-medium text-emerald-700">
                          Direction: {busRoute.matchedDirectionLabel} (
                          {busRoute.matchedDirection === "reverse"
                            ? "reverse"
                            : "forward"}
                          )
                        </p>
                      </div>

                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                        {STATUS_LABELS[busRoute.verificationStatus] ??
                          "Needs review"}
                      </span>
                    </div>

                    {/* Boarding and drop-off */}
                    <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                      <div>
                        <p className="text-xs text-slate-500">Board at</p>
                        <p className="mt-1 font-semibold text-slate-900">
                          {busRoute.boardingStop}
                        </p>
                      </div>

                      <ArrowRight className="text-emerald-600" size={20} />

                      <div className="text-right">
                        <p className="text-xs text-slate-500">Get off at</p>
                        <p className="mt-1 font-semibold text-slate-900">
                          {busRoute.dropoffStop}
                        </p>
                      </div>
                    </div>

                    {/* Distance and time */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <ResultMetric
                        icon={Route}
                        label="Estimated road distance (segment)"
                        value={
                          distance?.error
                            ? "Unavailable"
                            : distance
                              ? `${distance.distanceKm.toFixed(2)} km`
                              : "Calculating..."
                        }
                        note={
                          distance?.waypointCount
                            ? `Estimate across ${distance.waypointCount} selected stops (geocoded)`
                            : "Only calculates the selected boarding-to-destination segment"
                        }
                      />

                      <ResultMetric
                        icon={Clock}
                        label="Estimated driving time"
                        value={
                          distance?.error
                            ? "Unavailable"
                            : distance
                              ? formatDuration(distance.durationMinutes)
                              : "Calculating..."
                        }
                        note="OSRM road estimate, not a bus timetable"
                      />
                    </div>

                    {/* Fare breakdown */}
                    <div className="mt-3 rounded-xl bg-emerald-50 p-4">
                      <div className="flex items-start gap-3">
                        <Wallet
                          size={21}
                          className="mt-0.5 shrink-0 text-emerald-700"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-emerald-900">
                              {fareInfo?.studentApplied
                                ? "Student fare (50% of normal fare)"
                                : "Normal fare estimate"}
                            </p>

                            {fareInfo && (
                              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                                {fareInfo.rateLabel} · ৳
                                {fareInfo.ratePerKm.toFixed(2)}/km
                              </span>
                            )}
                          </div>

                          {!fareInfo ? (
                            <p className="mt-2 text-sm text-emerald-800">
                              {distance?.error
                                ? "Distance calculation failed. No fare estimate is shown."
                                : "Waiting for segment distance..."}
                            </p>
                          ) : (
                            <>
                              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                                <div className="rounded-xl bg-white p-3">
                                  <p className="text-xs text-slate-500">
                                    Actual calculated fare
                                  </p>
                                  <p className="mt-1 text-xl font-extrabold text-slate-900">
                                    {formatTaka(fareInfo.actualFare, 2)}
                                  </p>
                                </div>

                                <div className="rounded-xl bg-white p-3">
                                  <p className="text-xs text-slate-500">
                                    Round up to ৳5
                                  </p>
                                  <p className="mt-1 text-xl font-extrabold text-emerald-700">
                                    {formatTaka(fareInfo.roundedTo5, 0)}
                                  </p>
                                </div>

                                <div className="rounded-xl bg-white p-3">
                                  <p className="text-xs text-slate-500">
                                    Round up to ৳10
                                  </p>
                                  <p className="mt-1 text-xl font-extrabold text-emerald-700">
                                    {formatTaka(fareInfo.roundedTo10, 0)}
                                  </p>
                                </div>
                              </div>

                              <p className="mt-2 text-xs leading-5 text-emerald-800">
                                {fareInfo.isLocal && isStudent
                                  ? `Normal fare ${formatTaka(fareInfo.normalFare, 2)} × 0.5 = ${formatTaka(fareInfo.actualFare, 2)}, then rounded upward (ceiling) to ৳5 and ৳10.`
                                  : `Minimum fare applied: ${formatTaka(fareInfo.minimumFare, 0)}. Ceiling rounding applied upward to ৳5 and ৳10.`}
                                {!fareInfo.isLocal && isStudent
                                  ? " Student discount is not applied to intercity routes."
                                  : ""}
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Intermediate stops */}
                    <details className="mt-4 rounded-xl bg-slate-50 p-3">
                      <summary className="cursor-pointer text-sm font-semibold text-slate-700">
                        Show {busRoute.stopsBetween.length} stops on this
                        segment
                      </summary>

                      <ol className="mt-3 list-decimal space-y-1.5 pl-6 text-sm text-slate-600">
                        {busRoute.stopsBetween.map((stop, index) => (
                          <li key={`${busRoute.id}-${stop}-${index}`}>
                            {stop}
                          </li>
                        ))}
                      </ol>
                    </details>

                    {busRoute.notes && (
                      <p className="mt-3 text-xs leading-5 text-slate-500">
                        {busRoute.notes}
                      </p>
                    )}

                    {busRoute.sourceUrl && (
                      <a
                        href={busRoute.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-sm font-semibold text-emerald-700 underline underline-offset-4"
                      >
                        View route source
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <p className="mt-6 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-400">
        All fare calculations use the shared rate configuration in
        src/data/fareRates.js. Stop coordinates are geocoded via OpenStreetMap
        Nominatim and validated against Dhaka–Gazipur corridor bounds; they
        remain estimates until officially verified.
      </p>
    </section>
  );
}
