import { useEffect, useState } from "react";
import {
  Bus,
  Check,
  GraduationCap,
  TrendingUp,
  Info,
  MapPin,
} from "lucide-react";
import {
  fareRates,
  calculateFare,
  calculateBusFare,
  formatTaka,
  LONG_DISTANCE_CATEGORY,
  LONG_DISTANCE_LIMIT_KM,
} from "../data/fareRates";
import { useLanguage } from "../i18n/LanguageContext";

export default function FareSummary({
  distanceKm,
  selectedCategory,
  onCategoryChange,
}) {
  const { t } = useLanguage();
  const [isStudent, setIsStudent] = useState(false);

  const canCalculate = Number.isFinite(distanceKm) && distanceKm > 0;
  const isLongDistance = canCalculate && distanceKm > LONG_DISTANCE_LIMIT_KM;

  const availableRates = isLongDistance
    ? fareRates.filter((bus) => bus.id === LONG_DISTANCE_CATEGORY)
    : fareRates;

  useEffect(() => {
    if (isLongDistance && selectedCategory !== LONG_DISTANCE_CATEGORY) {
      onCategoryChange(LONG_DISTANCE_CATEGORY);
    }
  }, [isLongDistance, selectedCategory, onCategoryChange]);

  const effectiveCategory = isLongDistance
    ? LONG_DISTANCE_CATEGORY
    : selectedCategory;

  const selectedBus = availableRates.find(
    (bus) => bus.id === effectiveCategory
  );

  const fareBreakdown =
    canCalculate && selectedBus
      ? calculateBusFare({
          distanceKm,
          serviceType: selectedBus.id,
          isStudent,
        })
      : null;

  const previousFare =
    canCalculate && selectedBus
      ? calculateFare(distanceKm, selectedBus.previousRate)
      : null;

  const difference =
    fareBreakdown !== null && previousFare !== null
      ? fareBreakdown.normalFare - previousFare
      : null;

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Bus size={22} />
          </div>
          <div>
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {t.fareSummary.title}
            </h3>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {t.fareSummary.subtitle}
            </p>
          </div>
        </div>

        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {canCalculate
            ? `${distanceKm.toFixed(2)} ${t.fareSummary.kmJourney}`
            : t.fareSummary.waitingRoute}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {!canCalculate ? (
          <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center dark:border-slate-700">
            <MapPin size={26} className="mx-auto text-slate-400" />
            <p className="mt-3 font-bold text-slate-800 dark:text-slate-200">
              {t.fareSummary.emptyTitle}
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
              {t.fareSummary.emptyBody}
            </p>
          </div>
        ) : (
          <>
            {isLongDistance && (
              <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
                <Info size={19} className="mt-0.5 shrink-0 text-amber-700 dark:text-amber-400" />
                <div>
                  <p className="text-sm font-bold text-amber-900 dark:text-amber-300">
                    {t.fareSummary.longDistanceTitle}
                  </p>
                  <p className="mt-1 text-sm leading-5 text-amber-800 dark:text-amber-200/90">
                    {t.fareSummary.longDistanceBody}
                  </p>
                </div>
              </div>
            )}

            {!isLongDistance && (
              <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <GraduationCap size={19} className="text-emerald-700 dark:text-emerald-400" />
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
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
            )}

            {/* Highlight summary card */}
            <div className="rounded-2xl bg-slate-900 p-5 text-white dark:border dark:border-slate-700 dark:bg-slate-950">
              <div className="sm:flex sm:items-center sm:justify-between sm:gap-5">
                <div>
                  <div className="flex items-center gap-2 text-emerald-300">
                    <Check size={16} />
                    <p className="text-sm font-semibold">
                      {isLongDistance
                        ? t.fareSummary.requiredCategory
                        : fareBreakdown?.studentApplied
                          ? `${t.fareSummary.selectedCategory} ${t.fareSummary.studentSuffix}`
                          : t.fareSummary.selectedCategory}
                    </p>
                  </div>

                  <p className="mt-2 text-base font-bold">
                    {selectedBus?.name}
                  </p>
                </div>

                <div className="mt-4 sm:mt-0 sm:text-right">
                  <p className="text-3xl font-extrabold tracking-tight">
                    {fareBreakdown
                      ? formatTaka(fareBreakdown.actualFare, 2)
                      : "—"}
                  </p>

                  {difference !== null && (
                    <p className="mt-1 text-xs text-emerald-300">
                      {t.fareSummary.vsPrev}: {difference >= 0 ? "+" : ""}
                      {formatTaka(difference, 2)}
                    </p>
                  )}
                </div>
              </div>

              {fareBreakdown && (
                <div className="mt-4 grid gap-3 border-t border-slate-700/80 pt-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-400">
                      {t.fareSummary.actualFare}
                    </p>
                    <p className="mt-1 text-lg font-bold">
                      {formatTaka(fareBreakdown.actualFare, 2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">
                      {t.fareSummary.round5}
                    </p>
                    <p className="mt-1 text-lg font-bold text-emerald-300">
                      {formatTaka(fareBreakdown.roundedTo5, 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">
                      {t.fareSummary.round10}
                    </p>
                    <p className="mt-1 text-lg font-bold text-emerald-300">
                      {formatTaka(fareBreakdown.roundedTo10, 0)}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Category cards */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {availableRates.map((bus) => {
                const isSelected = bus.id === effectiveCategory;
                const cardFare = calculateBusFare({
                  distanceKm,
                  serviceType: bus.id,
                  isStudent,
                });
                const oldFare = calculateFare(distanceKm, bus.previousRate);
                const fareDifference =
                  cardFare && oldFare !== null
                    ? cardFare.normalFare - oldFare
                    : 0;

                return (
                  <button
                    key={bus.id}
                    type="button"
                    onClick={() => onCategoryChange(bus.id)}
                    aria-pressed={isSelected}
                    className={`relative flex min-w-0 flex-col rounded-2xl border p-4 text-left transition duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50/70 shadow-sm ring-1 ring-emerald-500 dark:bg-emerald-500/10"
                        : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-sm dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-emerald-500"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                          isSelected
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <Bus size={16} />
                      </span>

                      {isSelected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                          <Check size={11} />
                          {t.progress.selected}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 min-h-10 text-sm font-bold leading-5 text-slate-900 dark:text-white">
                      {bus.name}
                    </p>

                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                      {cardFare?.studentApplied
                        ? t.fareSummary.studentEstimate
                        : t.fareSummary.currentEstimate}
                    </p>
                    <p className="mt-1 break-words text-xl font-extrabold text-slate-950 dark:text-white">
                      {cardFare ? formatTaka(cardFare.actualFare, 2) : "—"}
                    </p>

                    {cardFare && (
                      <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        ↑৳5: {formatTaka(cardFare.roundedTo5, 0)} · ↑৳10:{" "}
                        {formatTaka(cardFare.roundedTo10, 0)}
                      </p>
                    )}

                    <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {t.fareSummary.previousEstimate}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-300">
                        {formatTaka(oldFare, 2)}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <TrendingUp size={13} />
                      {fareDifference >= 0 ? "+" : ""}
                      {formatTaka(fareDifference, 2)}
                    </div>

                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      {formatTaka(bus.currentRate, 2)} {t.fareSummary.perKm}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
              <Info size={17} className="mt-0.5 shrink-0 text-slate-500 dark:text-slate-400" />
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {t.fareSummary.howTitle}
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                  {t.fareSummary.howBody}
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
