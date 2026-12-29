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
import { calculateBusFare, formatTaka } from "../data/fareRates";
import { calculateRouteSegmentDistance } from "../utils/routeDistance";
import { useLanguage } from "../i18n/LanguageContext";
import { RouteCardSkeleton } from "./Skeleton";

function formatDuration(minutes) {
  if (!Number.isFinite(minutes) || minutes < 0) return "—";
  const totalMinutes = Math.round(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  if (hours === 0) return `${remainingMinutes} min`;
  return remainingMinutes ? `${hours} hr ${remainingMinutes} min` : `${hours} hr`;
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
      <label
        htmlFor={id}
        className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
      >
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
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-emerald-500/20"
      />

      {open && filtered.length > 0 && (
        <ul
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-slate-700 dark:bg-slate-800"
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
                className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm transition hover:bg-emerald-50 dark:hover:bg-slate-700"
              >
                <span className="font-medium text-slate-800 dark:text-slate-100">
                  {opt.name}
                </span>
                {opt.bengaliName && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {opt.bengaliName}
                  </span>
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
  const { t } = useLanguage();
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
            error: error.message || t.localBus.distanceFailed,
          };

          setRouteDistances({ ...distances });
          errors.push(busRoute.operator);
        }
      }

      if (!controller.signal.aborted && errors.length > 0) {
        setDistanceError(t.localBus.distanceFailed);
      }

      if (!controller.signal.aborted) {
        setLoadingRoutes(false);
      }
    }

    calculateDistances();

    return () => controller.abort();
  }, [searched, searchOrigin, searchDestination, results, t.localBus.distanceFailed]);

  function handleSearch(event) {
    event.preventDefault();
    setValidationError("");

    const matchedOrigin = findMatchingStopName(originInput);
    const matchedDestination = findMatchingStopName(destinationInput);

    if (!matchedOrigin || !matchedDestination) {
      setValidationError(t.localBus.validationError);
      setSearched(false);
      return;
    }

    if (matchedOrigin === matchedDestination) {
      setValidationError(t.localBus.sameStopError);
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

  const statusLabels = {
    verified: t.localBus.statusVerified,
    unverified: t.localBus.statusUnverified,
    needs_review: t.localBus.statusNeedsReview,
  };

  return (
    <section
      id="local-bus"
      className="mb-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Header */}
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
          <Bus size={23} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
            {t.localBus.title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {t.localBus.subtitle}
          </p>
        </div>
      </div>

      {/* Stop selection form */}
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <StopAutocomplete
            id="bus-origin-input"
            label={t.localBus.boardingLabel}
            iconColor="text-emerald-600 dark:text-emerald-400"
            placeholder={t.localBus.boardingPlaceholder}
            value={originInput}
            options={stopOptions}
            onChange={(val) => changeStop(setOriginInput, val)}
          />

          <button
            type="button"
            onClick={swapStops}
            aria-label={t.localBus.swapAria}
            title={t.localBus.swapAria}
            className="flex h-11 w-11 items-center justify-center justify-self-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-500 dark:hover:bg-slate-700"
          >
            <ArrowDownUp size={18} />
          </button>

          <StopAutocomplete
            id="bus-destination-input"
            label={t.localBus.destLabel}
            iconColor="text-rose-500 dark:text-rose-400"
            placeholder={t.localBus.destPlaceholder}
            value={destinationInput}
            options={stopOptions}
            onChange={(val) => changeStop(setDestinationInput, val)}
          />
        </div>

        {/* Student fare toggle */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <GraduationCap size={19} className="text-emerald-700 dark:text-emerald-400" />
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {t.localBus.studentQuestion}
              </span>
            </div>

            <div
              className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
              role="radiogroup"
              aria-label={t.localBus.studentQuestion}
            >
              <button
                type="button"
                role="radio"
                aria-checked={!isStudent}
                onClick={() => setIsStudent(false)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                  !isStudent
                    ? "bg-slate-900 text-white dark:bg-slate-700"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {t.localBus.no}
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={isStudent}
                onClick={() => setIsStudent(true)}
                className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${
                  isStudent
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {t.localBus.yes}
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
            {t.localBus.studentNote}
          </p>
        </div>

        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
          >
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <p>{validationError}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loadingRoutes}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          <Search size={18} />
          {t.localBus.searchButton}
        </button>
      </form>

      {/* Disclaimer */}
      <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        <CircleAlert size={16} className="mt-0.5 shrink-0" />
        <p>{t.localBus.disclaimer}</p>
      </div>

      {/* Results */}
      {searched && (
        <div className="mt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 dark:text-white">
              {t.localBus.resultsTitle}
            </h3>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {results.length} {t.localBus.matchingRoutes}
            </span>
          </div>

          {loadingRoutes && results.length > 0 && (
            <div className="mb-4 space-y-3">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {t.localBus.loadingDistances}
              </p>
              <RouteCardSkeleton />
            </div>
          )}

          {distanceError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <CircleAlert size={18} className="mt-0.5 shrink-0" />
              <p>{distanceError}</p>
            </div>
          )}

          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center dark:border-slate-700">
              <Bus className="mx-auto mb-3 text-slate-400" size={30} />
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {t.localBus.emptyTitle}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                {t.localBus.emptyBody}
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
                    className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm sm:p-5 dark:border-slate-700 dark:bg-slate-800/70"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white">
                          {busRoute.operator}
                          {busRoute.operatorNameBn && (
                            <span className="ml-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                              ({busRoute.operatorNameBn})
                            </span>
                          )}
                        </h4>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                          {busRoute.routeName}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-medium text-emerald-700 dark:text-emerald-400">
                            {t.localBus.direction}: {busRoute.matchedDirectionLabel} (
                            {busRoute.matchedDirection === "reverse"
                              ? t.localBus.reverse
                              : t.localBus.forward}
                            )
                          </span>
                          {busRoute.seatingType && (
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                              {busRoute.seatingType}
                            </span>
                          )}
                          {busRoute.operatingHours && (
                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                              {busRoute.operatingHours.start} – {busRoute.operatingHours.end}
                            </span>
                          )}
                        </div>
                        {busRoute.operatingHours && (
                          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            Operating hours may vary depending on traffic and service conditions.
                          </p>
                        )}
                      </div>

                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                        {statusLabels[busRoute.verificationStatus] ??
                          t.localBus.statusNeedsReview}
                      </span>
                    </div>

                    <div className="my-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t.localBus.boardAt}
                        </p>
                        <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                          {busRoute.boardingStop}
                        </p>
                      </div>
                      <ArrowRight className="text-emerald-600 dark:text-emerald-400" size={20} />
                      <div className="text-right">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t.localBus.getOffAt}
                        </p>
                        <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                          {busRoute.dropoffStop}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                        <Route size={19} className="mb-2 text-emerald-600 dark:text-emerald-400" />
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t.localBus.segmentDistance}
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                          {distance?.error
                            ? "—"
                            : distance
                              ? `${distance.distanceKm.toFixed(2)} km`
                              : "..."}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {t.localBus.segmentNote}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                        <Clock size={19} className="mb-2 text-blue-600 dark:text-blue-400" />
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {t.localBus.drivingTime}
                        </p>
                        <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                          {distance?.error
                            ? "—"
                            : distance
                              ? formatDuration(distance.durationMinutes)
                              : "..."}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {t.localBus.drivingNote}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
                      <div className="flex items-start gap-3">
                        <Wallet size={20} className="mt-0.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                              {fareInfo?.studentApplied
                                ? t.localBus.studentFareLabel
                                : t.localBus.normalFareLabel}
                            </p>
                            {fareInfo && (
                              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-slate-800 dark:text-emerald-300">
                                ৳{fareInfo.ratePerKm.toFixed(2)}/km
                              </span>
                            )}
                          </div>

                          {!fareInfo ? (
                            <p className="mt-2 text-sm text-emerald-800 dark:text-emerald-200">
                              {distance?.error
                                ? t.localBus.distanceFailed
                                : t.localBus.waitingDistance}
                            </p>
                          ) : (
                            <div className="mt-3 grid gap-3 sm:grid-cols-3">
                              <div className="rounded-xl bg-white p-3 dark:bg-slate-900">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {t.localBus.actualFare}
                                </p>
                                <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                                  {formatTaka(fareInfo.actualFare, 2)}
                                </p>
                              </div>
                              <div className="rounded-xl bg-white p-3 dark:bg-slate-900">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {t.localBus.round5}
                                </p>
                                <p className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                                  {formatTaka(fareInfo.roundedTo5, 0)}
                                </p>
                              </div>
                              <div className="rounded-xl bg-white p-3 dark:bg-slate-900">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {t.localBus.round10}
                                </p>
                                <p className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                                  {formatTaka(fareInfo.roundedTo10, 0)}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <details className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
                      <summary className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {t.localBus.showStops} ({busRoute.stopsBetween.length}{" "}
                        {t.localBus.stopsSuffix})
                      </summary>
                      <ol className="mt-3 list-decimal space-y-1.5 pl-6 text-sm text-slate-600 dark:text-slate-300">
                        {busRoute.stopsBetween.map((stop, index) => (
                          <li key={`${busRoute.id}-${stop}-${index}`}>{stop}</li>
                        ))}
                      </ol>
                    </details>

                    {busRoute.notes && (
                      <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        {busRoute.notes}
                      </p>
                    )}

                    {busRoute.sourceUrl && (
                      <a
                        href={busRoute.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-sm font-semibold text-emerald-700 underline underline-offset-4 hover:text-emerald-600 dark:text-emerald-400"
                      >
                        {t.localBus.sourceLink}
                      </a>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <p className="mt-6 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-400 dark:border-slate-800 dark:text-slate-500">
        {t.localBus.footerNote}
      </p>
    </section>
  );
}
