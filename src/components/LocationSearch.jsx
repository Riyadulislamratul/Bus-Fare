import { useRef, useState } from "react";
import { Search, MapPin, LoaderCircle } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { SearchListSkeleton } from "./Skeleton";

let lastSearchTime = 0;

export default function LocationSearch({ onSelectLocation }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [locationType, setLocationType] = useState("origin");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const cache = useRef(new Map());

  async function handleSearch(event) {
    event.preventDefault();

    const searchText = query.trim();

    if (!searchText) {
      setError(t.search.emptyError);
      return;
    }

    setLoading(true);
    setError("");
    setResults([]);

    try {
      const cacheKey = searchText.toLowerCase();

      let places = cache.current.get(cacheKey);

      if (!places) {
        // Respect the public Nominatim service's 1 request/second limit.
        const waitTime = Math.max(0, 1100 - (Date.now() - lastSearchTime));

        if (waitTime > 0) {
          await new Promise((resolve) => setTimeout(resolve, waitTime));
        }

        lastSearchTime = Date.now();

        const params = new URLSearchParams({
          q: `${searchText}, Bangladesh`,
          format: "jsonv2",
          limit: "5",
          countrycodes: "bd",
        });

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?${params}`
        );

        if (!response.ok) {
          throw new Error(t.search.unavailable);
        }

        places = await response.json();
        cache.current.set(cacheKey, places);
      }

      if (places.length === 0) {
        setError(t.search.noResults);
      } else {
        setResults(places);
      }
    } catch (err) {
      setError(err.message || t.search.unavailable);
    } finally {
      setLoading(false);
    }
  }

  function choosePlace(place) {
    onSelectLocation(locationType, {
      name: place.display_name,
      coordinates: [Number(place.lat), Number(place.lon)],
    });

    setQuery(place.display_name);
    setResults([]);
    setError("");
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-700/80 dark:bg-slate-900/60">
      <div className="flex items-center gap-2">
        <Search size={19} className="text-emerald-600 dark:text-emerald-400" />
        <h3 className="font-bold text-slate-900 dark:text-white">
          {t.search.title}
        </h3>
      </div>

      <p className="mt-1.5 text-sm leading-6 text-slate-500 dark:text-slate-400">
        {t.search.subtitle}
      </p>

      <form onSubmit={handleSearch} className="mt-4 grid gap-3 md:grid-cols-[200px_1fr_auto] md:items-end">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t.search.useAs}
          </span>

          <select
            value={locationType}
            onChange={(event) => {
              setLocationType(event.target.value);
              setResults([]);
              setError("");
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-emerald-500/20"
          >
            <option value="origin">{t.search.originOption}</option>
            <option value="destination">{t.search.destOption}</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t.search.placeName}
          </span>

          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.search.placeholder}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-emerald-500/20"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {loading ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              {t.search.searching}
            </>
          ) : (
            <>
              <Search size={17} />
              {t.search.button}
            </>
          )}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      {loading && <SearchListSkeleton />}

      {!loading && results.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {t.search.chooseResult}
          </p>

          {results.map((place) => (
            <button
              key={`${place.osm_type}-${place.osm_id}`}
              type="button"
              onClick={() => choosePlace(place)}
              className="flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-emerald-400 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-emerald-500 dark:hover:bg-slate-700/80"
            >
              <MapPin
                size={18}
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              />
              <span className="text-sm leading-5 text-slate-700 dark:text-slate-200">
                {place.display_name}
              </span>
            </button>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">
        {t.search.attribution}
      </p>
    </section>
  );
}
