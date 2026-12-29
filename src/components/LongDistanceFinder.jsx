import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpDown,
  Bus,
  Calendar,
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

import { calculateBusFare, formatTaka } from "../data/fareRates";
import { useLanguage } from "../i18n/LanguageContext";

const STATUS_BADGE_STYLES = {
  verified:
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  partially_verified:
    "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
  needs_review:
    "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  unavailable:
    "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

const QUICK_CORRIDORS = [
  { label: "Gazipur → Cox's Bazar", origin: "Gazipur", destination: "Cox's Bazar" },
  { label: "Cox's Bazar → Gazipur", origin: "Cox's Bazar", destination: "Gazipur" },
  { label: "Dhaka → Cox's Bazar", origin: "Dhaka", destination: "Cox's Bazar" },
  { label: "Cox's Bazar → Dhaka", origin: "Cox's Bazar", destination: "Dhaka" },
  { label: "Gazipur → Chattogram", origin: "Gazipur", destination: "Chattogram" },
  { label: "Dhaka → Sylhet", origin: "Dhaka", destination: "Sylhet" },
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
  if (!Number.isFinite(minutes) || minutes < 0) return "—";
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
  const { t } = useLanguage();
  const searchTerms = useMemo(() => getLongDistanceSearchTerms(), []);

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [acFilter, setAcFilter] = useState("all");
  const [operatorFilter, setOperatorFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [sortBy, setSortBy] = useState("lowest_fare");

  const hasActiveSearch = Boolean(
    origin.trim() ||
      destination.trim() ||
      operatorFilter !== "all" ||
      acFilter !== "all" ||
      verificationFilter !== "all"
  );

  const results = useMemo(() => {
    if (!hasActiveSearch) return [];
    const filtered = findLongDistanceRoutes({
      origin,
      destination,
      acFilter,
      operatorFilter,
      verificationFilter,
    });
    return sortLongDistanceRoutes(filtered, sortBy);
  }, [
    hasActiveSearch,
    origin,
    destination,
    acFilter,
    operatorFilter,
    verificationFilter,
    sortBy,
  ]);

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

  const statusLabels = {
    verified: t.longDistance.verified,
    partially_verified: t.longDistance.partiallyVerified,
    needs_review: t.longDistance.needsReview,
    unavailable: t.longDistance.appEstimateUnavailable,
  };

  function swapCities() {
    setOrigin(destination);
    setDestination(origin);
  }

  function formatFareDisplay(fare) {
    const result = formatLongDistanceFare(fare);
    return result === "Fare unavailable" ? t.longDistance.fareUnavailable : result;
  }

  const selectedAvailability =
    selectedTrip && travelDate
      ? getTripAvailabilityPlaceholder(selectedTrip.id, travelDate)
      : null;

  return (
    <section
      id="long-distance"
      className="mb-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Header */}
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400">
          <Ticket size={23} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
            {t.longDistance.title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {t.longDistance.subtitle}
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
              onClick={() => {
                setOrigin(corridor.origin);
                setDestination(corridor.destination);
              }}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-blue-500"
              }`}
            >
              {corridor.label}
            </button>
          );
        })}
      </div>

      {/* Search form */}
      <datalist id="ld-search-terms">
        {searchTerms.map((term) => (
          <option key={term} value={term} />
        ))}
      </datalist>

      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <MapPin size={15} className="text-emerald-600 dark:text-emerald-400" />
            {t.longDistance.originLabel}
          </span>
          <input
            type="text"
            list="ld-search-terms"
            value={origin}
            onChange={(event) => setOrigin(event.target.value)}
            placeholder={t.longDistance.originPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-blue-500/20"
          />
        </label>

        <button
          type="button"
          onClick={swapCities}
          aria-label={t.journey.swap}
          title={t.journey.swap}
          className="flex h-10 w-10 items-center justify-center justify-self-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <ArrowDownUp size={17} />
        </button>

        <label className="block">
          <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <MapPin size={15} className="text-rose-500 dark:text-rose-400" />
            {t.longDistance.destLabel}
          </span>
          <input
            type="text"
            list="ld-search-terms"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder={t.longDistance.destPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-blue-500/20"
          />
        </label>
      </div>

      {/* Filters & sorting */}
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <Calendar size={13} />
            {t.longDistance.dateLabel}
          </span>
          <input
            type="date"
            value={travelDate}
            onChange={(event) => setTravelDate(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t.longDistance.operatorLabel}
          </span>
          <select
            value={operatorFilter}
            onChange={(event) => setOperatorFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">{t.longDistance.allOperators}</option>
            {longDistanceOperators.map((op) => (
              <option key={op.id} value={op.id}>
                {op.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t.longDistance.acLabel}
          </span>
          <select
            value={acFilter}
            onChange={(event) => setAcFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">{t.longDistance.allCoaches}</option>
            <option value="ac">{t.longDistance.includesAc}</option>
            <option value="ac-only">{t.longDistance.acOnly}</option>
            <option value="non-ac">{t.longDistance.includesNonAc}</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t.longDistance.verifyLabel}
          </span>
          <select
            value={verificationFilter}
            onChange={(event) => setVerificationFilter(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">{t.longDistance.allStatuses}</option>
            <option value="verified">{t.longDistance.verified}</option>
            <option value="partially_verified">{t.longDistance.partiallyVerified}</option>
            <option value="needs_review">{t.longDistance.needsReview}</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <ArrowUpDown size={13} />
            {t.longDistance.sortLabel}
          </span>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="lowest_fare">{t.longDistance.sortLowestFare}</option>
            <option value="earliest_departure">{t.longDistance.sortEarliest}</option>
            <option value="coach_type">{t.longDistance.sortCoach}</option>
            <option value="ac">{t.longDistance.sortAc}</option>
            <option value="operator">{t.longDistance.sortOperator}</option>
          </select>
        </label>
      </div>

      {/* Selected trip side-by-side comparison */}
      {selectedTrip && (
        <div className="mt-6 rounded-2xl border-2 border-blue-200 bg-blue-50/40 p-4 sm:p-5 dark:border-blue-500/40 dark:bg-blue-500/10">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                {t.longDistance.selectedTitle}
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                {selectedTrip.operatorName} — {selectedTrip.matchedOrigin} →{" "}
                {selectedTrip.matchedDestination}
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                {selectedTrip.coachType} · {selectedTrip.acType}
                {travelDate ? ` · ${travelDate}` : ""}
              </p>
            </div>

            {selectedTrip.bookingUrl && (
              <a
                href={selectedTrip.bookingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
              >
                {t.longDistance.openBooking}
                <ExternalLink size={13} />
              </a>
            )}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Ticket size={14} className="text-blue-600 dark:text-blue-400" />
                {t.longDistance.operatorFareTitle}
              </div>
              <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {formatFareDisplay(selectedTrip.fare)}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                {t.longDistance.operatorFareNote}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Wallet size={14} className="text-emerald-600 dark:text-emerald-400" />
                {t.longDistance.appEstimateTitle}
              </div>
              <p className="mt-2 text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {routeStatus === "loading"
                  ? "..."
                  : distanceEstimate
                    ? formatTaka(distanceEstimate.actualFare, 2)
                    : t.longDistance.appEstimateUnavailable}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                {distanceEstimate
                  ? `${distanceEstimate.distanceKm.toFixed(1)} km × ৳${distanceEstimate.ratePerKm.toFixed(2)}/km`
                  : t.longDistance.appEstimateNeedRoute}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Route size={14} className="text-violet-600 dark:text-violet-400" />
                {t.longDistance.roadEstimateTitle}
              </div>
              <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {routeStatus === "loading"
                  ? "..."
                  : routeStatus === "success" && Number.isFinite(distanceKm)
                    ? `${distanceKm.toFixed(1)} km`
                    : t.longDistance.appEstimateUnavailable}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                {routeStatus === "success" && Number.isFinite(durationMinutes)
                  ? formatDuration(durationMinutes)
                  : routeError || ""}
              </p>
            </div>
          </div>

          <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300">
            {t.longDistance.importantNote}
          </p>

          {selectedTrip.intermediateStops?.length > 0 && (
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-white">
                {t.longDistance.viaStops}:
              </span>{" "}
              {selectedTrip.intermediateStops.join(" → ")}
            </p>
          )}

          {selectedAvailability && (
            <p className="mt-2 text-xs text-amber-800 dark:text-amber-300">
              {selectedAvailability.message}
            </p>
          )}
        </div>
      )}

      {/* Results (shown only after the user searches or applies a filter) */}
      {hasActiveSearch && (
        <>
          <div className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 dark:text-white">
              {t.longDistance.resultsTitle}
            </h3>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {results.length} {t.longDistance.foundSuffix}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center dark:border-slate-700">
              <Bus className="mx-auto mb-3 text-slate-400" size={30} />
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {t.longDistance.emptyTitle}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                {t.longDistance.emptyBody}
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
                        ? "border-blue-500 bg-blue-50/30 ring-1 ring-blue-500 dark:bg-blue-500/10"
                        : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-blue-500"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-extrabold text-white dark:bg-slate-700">
                            {operatorInitials(route.operatorName)}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 dark:text-white">
                              {route.operatorName}
                            </h4>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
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
                          {statusLabels[route.verificationStatus] ??
                            t.longDistance.needsReview}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                        <span>{route.matchedOrigin}</span>
                        <ArrowRight size={16} className="text-blue-600 dark:text-blue-400" />
                        <span>{route.matchedDestination}</span>
                        <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                          {route.serviceType === "direct"
                            ? t.longDistance.direct
                            : t.longDistance.viaBadge}
                        </span>
                      </div>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {t.longDistance.publishedFare}
                          </p>
                          <p className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
                            {formatFareDisplay(route.fare)}
                          </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
                          <p className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <Clock size={12} />
                            {t.longDistance.departureLabel}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {route.departureTime ?? t.longDistance.checkPortal}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                        {route.boardingPoints?.length > 0 && (
                          <p>
                            <span className="font-semibold text-slate-800 dark:text-slate-100">
                              {t.longDistance.boarding} ({route.origin}):
                            </span>{" "}
                            {route.boardingPoints.join(", ")}
                          </p>
                        )}
                        {route.intermediateStops?.length > 0 && (
                          <p>
                            <span className="font-semibold text-slate-800 dark:text-slate-100">
                              {t.longDistance.viaStops}:
                            </span>{" "}
                            {route.intermediateStops.join(", ")}
                          </p>
                        )}
                        {operator?.helpline && (
                          <p>
                            <span className="font-semibold text-slate-800 dark:text-slate-100">
                              {t.longDistance.helpline}:
                            </span>{" "}
                            {operator.helpline}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
                      <div className="flex flex-col">
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          {t.longDistance.checked}: {route.lastCheckedAt}
                        </span>
                        {route.sourceUrl && (
                          <a
                            href={route.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] font-semibold text-slate-600 underline underline-offset-2 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                          >
                            {t.longDistance.source}
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectTrip?.(route)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25"
                        >
                          <MapPinned size={13} />
                          {isSelected
                            ? t.longDistance.showingOnMap
                            : t.longDistance.viewOnMap}
                        </button>

                        {route.bookingUrl && (
                          <a
                            href={route.bookingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
                          >
                            {t.longDistance.book}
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
        </>
      )}
    </section>
  );
}
