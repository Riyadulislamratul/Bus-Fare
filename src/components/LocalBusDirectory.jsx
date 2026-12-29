import { useMemo, useState } from "react";
import { Bus, Clock, ExternalLink, Search, ShieldCheck } from "lucide-react";
import { localBusRoutes } from "../data/localBusRoutes";
import { localOperators } from "../data/operators";
import { useLanguage } from "../i18n/LanguageContext";

export default function LocalBusDirectory() {
  const { language } = useLanguage();
  const [query, setQuery] = useState("");
  const [operatorFilter, setOperatorFilter] = useState("all");
  const [seatingFilter, setSeatingFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);

  const cityRoutes = useMemo(
    () => localBusRoutes.filter((r) => r.serviceType === "city"),
    []
  );

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();

    return cityRoutes.filter((route) => {
      if (operatorFilter !== "all" && route.operatorId !== operatorFilter) {
        return false;
      }

      if (seatingFilter !== "all") {
        const seating = (route.seatingType || "").toLowerCase();
        if (seatingFilter === "listed" && !seating) return false;
        if (seatingFilter === "semi" && !seating.includes("semi")) return false;
        if (seatingFilter === "sitting" && !seating.includes("sitting") && !seating.includes("seating")) return false;
      }

      if (!q) return true;

      return (
        route.operator.toLowerCase().includes(q) ||
        (route.operatorNameBn || "").toLowerCase().includes(q) ||
        route.routeName.toLowerCase().includes(q) ||
        route.stops.some((stop) => stop.toLowerCase().includes(q)) ||
        route.stopsBn.some((stop) => (stop || "").toLowerCase().includes(q))
      );
    });
  }, [cityRoutes, query, operatorFilter, seatingFilter]);

  const cityOperators = useMemo(() => {
    const ids = new Set(cityRoutes.map((r) => r.operatorId));
    return localOperators.filter((op) => ids.has(op.id));
  }, [cityRoutes]);

  const hasFilter = Boolean(
    query.trim() || operatorFilter !== "all" || seatingFilter !== "all"
  );

  return (
    <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-emerald-400">
          <Bus size={22} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {language === "bn"
              ? "ঢাকা লোকাল বাস ডিরেক্টরি"
              : "Dhaka Local Bus Directory"}
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {language === "bn"
              ? `${cityOperators.length}টি অপারেটর ও ${cityRoutes.length}টি রুট। অপারেটর, বাসের নাম বা স্টপ লিখে খুঁজুন।`
              : `Browse ${cityOperators.length} operators and ${cityRoutes.length} distinct local routes. Search by bus name, operator, or stop.`}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 md:grid-cols-[1fr_220px_200px]">
        <label className="relative block">
          <span className="sr-only">Search local bus directory</span>
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === "bn"
                ? "বাস বা স্টপের নাম লিখুন (যেমন: Balaka, মিরপুর, Rampura)"
                : "Search bus or stop (e.g. Balaka, Bikash, Rampura)"
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-emerald-500/20"
          />
        </label>

        <select
          value={operatorFilter}
          onChange={(e) => setOperatorFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="all">
            {language === "bn" ? "সব অপারেটর" : "All operators"}
          </option>
          {cityOperators.map((op) => (
            <option key={op.id} value={op.id}>
              {op.name}
            </option>
          ))}
        </select>

        <select
          value={seatingFilter}
          onChange={(e) => setSeatingFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="all">
            {language === "bn" ? "সব সার্ভিস ধরন" : "All service types"}
          </option>
          <option value="semi">Semi-Seating</option>
          <option value="sitting">Sitting / Seating</option>
          <option value="listed">
            {language === "bn" ? "তথ্যযুক্ত রুট" : "Service type listed"}
          </option>
        </select>
      </div>

      {/* Results list */}
      {hasFilter && (
        <div className="mt-5 space-y-3">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {filteredRoutes.length}{" "}
            {language === "bn" ? "টি রুট পাওয়া গেছে" : "routes matched"}
          </p>

          {filteredRoutes.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              {language === "bn"
                ? "কোনো রুট পাওয়া যায়নি।"
                : "No local routes matched your filter."}
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredRoutes.map((route) => {
                const isOpen = expandedId === route.id;
                return (
                  <article
                    key={route.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/70"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">
                          {route.operator}{" "}
                          {route.operatorNameBn && (
                            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                              ({route.operatorNameBn})
                            </span>
                          )}
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                          {route.routeName}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                        <ShieldCheck size={11} />
                        {route.verificationStatus}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                      {route.seatingType && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 font-medium text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          {route.seatingType}
                        </span>
                      )}
                      {route.operatingHours && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                          <Clock size={11} />
                          {route.operatingHours.start} – {route.operatingHours.end}
                        </span>
                      )}
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                        {route.stops.length} stops
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : route.id)}
                        className="text-xs font-semibold text-emerald-700 underline underline-offset-4 hover:text-emerald-600 dark:text-emerald-400"
                      >
                        {isOpen
                          ? language === "bn"
                            ? "স্টপ তালিকা লুকান"
                            : "Hide stops"
                          : language === "bn"
                            ? "স্টপ তালিকা দেখুন"
                            : "View stops"}
                      </button>

                      {route.sourceUrl && (
                        <a
                          href={route.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                        >
                          {route.sourceName || "Source"}
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>

                    {isOpen && (
                      <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                        <ol className="list-decimal space-y-1 pl-5 text-xs text-slate-700 dark:text-slate-300">
                          {route.stops.map((stop, idx) => (
                            <li key={`${route.id}-${idx}`}>
                              {stop}
                              {route.stopsBn[idx] && (
                                <span className="ml-1.5 text-slate-500 dark:text-slate-400">
                                  ({route.stopsBn[idx]})
                                </span>
                              )}
                            </li>
                          ))}
                        </ol>
                        {route.operatingHours && (
                          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                            Operating hours may vary depending on traffic and service conditions.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
