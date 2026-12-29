import { useEffect, useState } from "react";
import {
  MapPin,
  Navigation,
  RotateCcw,
  MousePointer2,
  Route,
  Clock3,
  MapPinned,
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  History,
  Trash2,
  ArrowUpRight,
  BookmarkCheck,
  ShieldCheck,
  Calculator,
  Info,
  Mail,
} from "lucide-react";

import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import { MetricSkeleton } from "./components/Skeleton";
import MapView from "./components/MapView";
import LocationSearch from "./components/LocationSearch";
import FareSummary from "./components/FareSummary";
import BusRouteFinder from "./components/BusRouteFinder";
import LocalBusDirectory from "./components/LocalBusDirectory";
import LongDistanceFinder from "./components/LongDistanceFinder";

import { fareRates, calculateFare, formatTaka } from "./data/fareRates";
import { getCityCoordinates } from "./utils/cityCoordinates";
import { useLanguage } from "./i18n/LanguageContext";

const HISTORY_KEY = "bus-fare-bd-journey-history";
const MAX_HISTORY = 10;

function loadJourneyHistory() {
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const { language, t } = useLanguage();

  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [focusPoint, setFocusPoint] = useState(null);

  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [distanceKm, setDistanceKm] = useState(null);
  const [durationMinutes, setDurationMinutes] = useState(null);
  const [routeStatus, setRouteStatus] = useState("idle");
  const [routeError, setRouteError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState(
    fareRates[0]?.id ?? ""
  );

  const [journeyHistory, setJourneyHistory] = useState(loadJourneyHistory);
  const [selectedLongDistanceTrip, setSelectedLongDistanceTrip] = useState(null);
  const [toast, setToast] = useState(null);

  function showToast(message, type = "info") {
    setToast({ message, type });
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  function resetRouteState() {
    setRouteCoordinates([]);
    setDistanceKm(null);
    setDurationMinutes(null);
    setRouteStatus("idle");
    setRouteError("");
  }

  function saveJourneyToHistory(
    journeyOrigin,
    journeyDestination,
    km,
    minutes,
    category
  ) {
    const bus = fareRates.find((item) => item.id === category);
    if (
      !bus ||
      !journeyOrigin ||
      !journeyDestination ||
      !Number.isFinite(km) ||
      km <= 0
    ) {
      return;
    }

    const journeyId = [
      journeyOrigin.coordinates.join(","),
      journeyDestination.coordinates.join(","),
    ].join("|");

    const currentJourney = {
      id: journeyId,
      origin: journeyOrigin,
      destination: journeyDestination,
      distanceKm: km,
      durationMinutes: minutes,
      selectedCategory: category,
      fare: calculateFare(km, bus.currentRate),
      savedAt: new Date().toISOString(),
    };

    setJourneyHistory((previous) => {
      const updated = [
        currentJourney,
        ...previous.filter((journey) => journey.id !== journeyId),
      ].slice(0, MAX_HISTORY);

      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }

      return updated;
    });
  }

  function handleCategoryChange(categoryId) {
    setSelectedCategory(categoryId);
    if (
      routeStatus === "success" &&
      origin &&
      destination &&
      Number.isFinite(distanceKm)
    ) {
      saveJourneyToHistory(
        origin,
        destination,
        distanceKm,
        durationMinutes,
        categoryId
      );
    }
  }

  // Calculate OSRM road route whenever origin and destination change.
  useEffect(() => {
    if (!origin || !destination) {
      return undefined;
    }

    const sameLocation =
      origin.coordinates[0] === destination.coordinates[0] &&
      origin.coordinates[1] === destination.coordinates[1];

    const controller = new AbortController();

    async function fetchRoute() {
      if (sameLocation) {
        setRouteCoordinates([]);
        setDistanceKm(null);
        setDurationMinutes(null);
        setRouteStatus("error");
        setRouteError(t.localBus.sameStopError);
        return;
      }

      setRouteStatus("loading");
      setRouteError("");
      setRouteCoordinates([]);
      setDistanceKm(null);
      setDurationMinutes(null);

      try {
        const [originLat, originLng] = origin.coordinates;
        const [destinationLat, destinationLng] = destination.coordinates;

        const url =
          "https://router.project-osrm.org/route/v1/driving/" +
          `${originLng},${originLat};${destinationLng},${destinationLat}` +
          "?overview=full&geometries=geojson";

        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(t.journey.overviewErrorTitle);
        }

        const data = await response.json();

        if (data.code !== "Ok" || !data.routes?.length) {
          throw new Error(t.journey.overviewErrorTitle);
        }

        const route = data.routes[0];
        const points = route.geometry.coordinates.map(
          ([longitude, latitude]) => [latitude, longitude]
        );
        const km = route.distance / 1000;
        const minutes = route.duration / 60;

        setRouteCoordinates(points);
        setDistanceKm(km);
        setDurationMinutes(minutes);
        setRouteStatus("success");
        saveJourneyToHistory(origin, destination, km, minutes, selectedCategory);
      } catch (error) {
        if (error.name === "AbortError") return;

        setRouteCoordinates([]);
        setDistanceKm(null);
        setDurationMinutes(null);
        setRouteStatus("error");
        setRouteError(error.message || t.journey.overviewErrorTitle);
      }
    }

    fetchRoute();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin, destination]);

  function handleMapClick(coordinates) {
    const point = {
      name: language === "bn" ? "ম্যাপ থেকে নির্বাচিত" : "Map-selected point",
      coordinates,
    };

    if (!origin || destination) {
      setOrigin(point);
      setDestination(null);
      resetRouteState();
    } else {
      setDestination(point);
    }

    setSelectedLongDistanceTrip(null);
    setFocusPoint(coordinates);
  }

  function handleSearchSelection(type, location) {
    if (type === "origin") setOrigin(location);
    else setDestination(location);

    setSelectedLongDistanceTrip(null);
    setFocusPoint(location.coordinates);
  }

  function handleSelectLongDistanceTrip(route) {
    const originCoords = getCityCoordinates(route.matchedOrigin);
    const destCoords = getCityCoordinates(route.matchedDestination);

    setSelectedLongDistanceTrip(route);

    if (originCoords && destCoords) {
      setOrigin({
        name: `${route.matchedOrigin}`,
        coordinates: originCoords,
      });
      setDestination({
        name: `${route.matchedDestination}`,
        coordinates: destCoords,
      });
      setFocusPoint(originCoords);
      showToast(t.toasts.tripSelected, "success");

      const mapSection = document.getElementById("routes");
      mapSection?.scrollIntoView({ behavior: "smooth" });
    }
  }

  function swapLocations() {
    if (!origin || !destination) return;
    setOrigin(destination);
    setDestination(origin);
    setFocusPoint(destination.coordinates);
    showToast(t.toasts.swapped, "info");
  }

  function resetLocations() {
    setOrigin(null);
    setDestination(null);
    setFocusPoint(null);
    setSelectedLongDistanceTrip(null);
    resetRouteState();
  }

  function restoreJourney(journey) {
    setOrigin(journey.origin);
    setDestination(journey.destination);
    setFocusPoint(journey.origin.coordinates);
    if (journey.selectedCategory) {
      setSelectedCategory(journey.selectedCategory);
    }
    showToast(t.history.restoredMsg, "success");
    document.getElementById("routes")?.scrollIntoView({ behavior: "smooth" });
  }

  function clearHistory() {
    setJourneyHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore storage errors
    }
    showToast(t.toasts.historyCleared, "info");
  }

  function formatCoordinates(location) {
    if (!location) return t.journey.waiting;
    const [lat, lng] = location.coordinates;
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }

  function formatDate(value) {
    const date = new Date(value);
    if (!value || Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString(language === "bn" ? "bn-BD" : "en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  const journeyReady = Boolean(origin && destination);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <Header />

      <HeroSection />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Local Bus Finder (Phase 1) */}
        <BusRouteFinder />

        {/* Dhaka Local Bus Directory */}
        <LocalBusDirectory />

        {/* Long-Distance Bus Search & Comparison (Phase 2 & 3) */}
        <LongDistanceFinder
          onSelectTrip={handleSelectLongDistanceTrip}
          selectedTrip={selectedLongDistanceTrip}
          distanceKm={distanceKm}
          durationMinutes={durationMinutes}
          routeStatus={routeStatus}
          routeError={routeError}
        />

        {/* Routes & Interactive Map Dashboard */}
        <div id="routes" className="scroll-mt-24 space-y-6">
          {/* Progress row */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                title: t.progress.origin,
                value: origin ? t.progress.selected : t.progress.notSelected,
                icon: MapPin,
                style:
                  "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
              },
              {
                title: t.progress.destination,
                value: destination ? t.progress.selected : t.progress.notSelected,
                icon: Navigation,
                style:
                  "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",
              },
              {
                title: t.progress.route,
                value:
                  routeStatus === "success"
                    ? t.progress.calculated
                    : routeStatus === "loading"
                      ? t.progress.calculating
                      : routeStatus === "error"
                        ? t.progress.unavailable
                        : t.progress.awaiting,
                icon: Route,
                style:
                  "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400",
              },
            ].map(({ title, value, icon: Icon, style }) => (
              <div
                key={title}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${style}`}
                >
                  <Icon size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </section>

          {/* Search card */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2.5">
              <Navigation size={20} className="text-emerald-600 dark:text-emerald-400" />
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {t.search.planTitle}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.search.planSubtitle}
                </p>
              </div>
            </div>
            <LocationSearch onSelectLocation={handleSearchSelection} />
          </section>

          {/* Map card */}
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <MapPinned size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {t.map.title}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {t.map.subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={resetLocations}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw size={15} />
                {t.map.reset}
              </button>
            </div>

            <div className="relative px-3 sm:px-5">
              {routeStatus === "loading" && (
                <div className="absolute left-6 top-3 z-20 inline-flex items-center gap-2 rounded-xl bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-emerald-400 border-t-transparent" />
                  {t.map.loading}
                </div>
              )}
              <MapView
                origin={origin}
                destination={destination}
                focusPoint={focusPoint}
                routeCoordinates={routeCoordinates}
                onMapClick={handleMapClick}
              />
            </div>

            <div className="flex items-start gap-2 px-5 py-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
              <MousePointer2 size={15} className="mt-0.5 shrink-0" />
              {t.map.attribution}
            </div>
          </section>

          {/* Journey details & Route overview */}
          <section className="grid items-start gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {t.journey.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                    {t.journey.subtitle}
                  </p>
                </div>
                <Route size={21} className="text-slate-400" />
              </div>

              <div className="mt-5 space-y-3">
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    {t.journey.from}
                  </p>
                  <p className="mt-1.5 break-words text-sm font-semibold text-slate-900 dark:text-white">
                    {origin?.name ?? t.journey.notSelected}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {formatCoordinates(origin)}
                  </p>
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={swapLocations}
                    disabled={!journeyReady}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-emerald-500"
                  >
                    <ArrowUpDown size={16} />
                    {t.journey.swap}
                  </button>
                </div>

                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-500/30 dark:bg-blue-500/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300">
                    {t.journey.to}
                  </p>
                  <p className="mt-1.5 break-words text-sm font-semibold text-slate-900 dark:text-white">
                    {destination?.name ?? t.journey.notSelected}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {formatCoordinates(destination)}
                  </p>
                </div>
              </div>

              {journeyReady && (
                <button
                  type="button"
                  onClick={resetLocations}
                  className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {t.journey.clear}
                </button>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <Navigation size={20} className="text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {t.journey.overviewTitle}
                </h3>
              </div>

              {routeStatus === "idle" && (
                <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                  {t.journey.overviewIdle}
                </p>
              )}

              {routeStatus === "loading" && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {t.journey.overviewLoading}
                  </p>
                  <MetricSkeleton />
                </div>
              )}

              {routeStatus === "error" && (
                <div
                  role="alert"
                  className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10"
                >
                  <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                    {t.journey.overviewErrorTitle}
                  </p>
                  <p className="mt-1 text-sm text-rose-600 dark:text-rose-200">
                    {routeError}
                  </p>
                </div>
              )}

              {routeStatus === "success" && (
                <>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
                      <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        {t.journey.distanceLabel}
                      </p>
                      <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                        {distanceKm.toFixed(2)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t.journey.kmUnit}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-blue-50 p-4 dark:bg-blue-500/10">
                      <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                        {t.journey.timeLabel}
                      </p>
                      <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
                        {Math.round(durationMinutes)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t.journey.minUnit}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 size={17} />
                    {t.journey.successMsg}
                  </div>
                </>
              )}

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <Clock3 size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {t.journey.estimateNote}
                </p>
              </div>
            </div>

            <div className="lg:col-span-2">
              <FareSummary
                distanceKm={routeStatus === "success" ? distanceKm : null}
                selectedCategory={selectedCategory}
                onCategoryChange={handleCategoryChange}
              />
            </div>
          </section>

          {/* Recent journeys */}
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-6 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400">
                  <History size={22} />
                </div>
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {t.history.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                    {t.history.subtitle}
                  </p>
                </div>
              </div>

              {journeyHistory.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                >
                  <Trash2 size={15} />
                  {t.history.clear}
                </button>
              )}
            </div>

            <div className="p-5 sm:p-6">
              {journeyHistory.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center dark:border-slate-700">
                  <BookmarkCheck size={25} className="mx-auto text-slate-400" />
                  <h4 className="mt-3 font-bold text-slate-800 dark:text-slate-200">
                    {t.history.emptyTitle}
                  </h4>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {t.history.emptyBody}
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {journeyHistory.map((journey) => {
                    const bus = fareRates.find(
                      (item) => item.id === journey.selectedCategory
                    );

                    return (
                      <article
                        key={journey.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm dark:border-slate-700 dark:bg-slate-800/70"
                      >
                        <p className="text-xs text-slate-400">
                          {formatDate(journey.savedAt)}
                        </p>

                        <div className="mt-3 flex items-start gap-2">
                          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-600" />
                          <p className="break-words text-sm font-semibold leading-5 text-slate-900 dark:text-white">
                            {journey.origin?.name}
                          </p>
                        </div>

                        <div className="ml-1 mt-1.5 border-l border-dashed border-slate-300 pl-4 dark:border-slate-600">
                          <ArrowRight size={14} className="text-slate-400" />
                        </div>

                        <div className="mt-1 flex items-start gap-2">
                          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                          <p className="break-words text-sm font-semibold leading-5 text-slate-900 dark:text-white">
                            {journey.destination?.name}
                          </p>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 dark:border-slate-700">
                          <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {t.history.distance}
                            </p>
                            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                              {Number(journey.distanceKm).toFixed(2)} km
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {t.history.estimate}
                            </p>
                            <p className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                              {formatTaka(journey.fare, 2)}
                            </p>
                          </div>
                        </div>

                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          {t.history.category}: {bus?.shortName ?? "Bus"}
                        </p>

                        <button
                          type="button"
                          onClick={() => restoreJourney(journey)}
                          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                        >
                          {t.history.restore}
                          <ArrowUpRight size={16} />
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* About Us Section */}
        <section
          id="about"
          className="mt-12 scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t.about.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
            {t.about.subtitle}
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[Calculator, ShieldCheck, MapPinned].map((Icon, idx) => (
              <div
                key={t.about.cards[idx].title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/70"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <Icon size={20} />
                </div>
                <h3 className="mt-4 font-bold text-slate-900 dark:text-white">
                  {t.about.cards[idx].title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {t.about.cards[idx].body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Section */}
        <section
          id="contact"
          className="mt-8 scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
              <Mail size={21} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {t.contact.title}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                {t.contact.subtitle}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/70">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                <Info size={18} className="text-blue-600 dark:text-blue-400" />
                {t.contact.noteTitle}
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {t.contact.noteBody}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
              <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300">
                <ShieldCheck size={18} />
                {t.contact.disclaimerTitle}
              </div>
              <p className="mt-2 text-sm leading-6 text-amber-800 dark:text-amber-200/90">
                {t.contact.disclaimerBody}
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
