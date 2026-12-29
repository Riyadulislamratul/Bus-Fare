import { useState } from "react";
import { ArrowRight, Bus, Compass, MapPinned, Sparkles, Ticket } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

const POPULAR_LOCAL = [
  { label: "Motijheel → Gazipur Chourasta", href: "#local-bus" },
  { label: "Gazipur Chourasta → Azimpur", href: "#local-bus" },
  { label: "Gabtoli → Gazipur Chourasta", href: "#local-bus" },
];

const POPULAR_LONG = [
  { label: "Dhaka → Cox's Bazar", href: "#long-distance" },
  { label: "Gazipur → Cox's Bazar", href: "#long-distance" },
  { label: "Dhaka → Chattogram", href: "#long-distance" },
  { label: "Dhaka → Sylhet", href: "#long-distance" },
];

export default function HeroSection() {
  const { t } = useLanguage();
  const [mode, setMode] = useState("local");

  const shortcuts = mode === "local" ? POPULAR_LOCAL : POPULAR_LONG;

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Subtle decorative shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-slate-900/5 blur-3xl dark:bg-amber-500/10"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: Headline & CTAs */}
          <div className="animate-fade-in-up lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
              <Sparkles size={14} />
              {t.hero.badge}
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.15] dark:text-white">
              {t.hero.titleLine1}
              <br />
              <span className="text-emerald-600 dark:text-emerald-400">
                {t.hero.titleLine2}
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
              {t.hero.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#local-bus"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {t.hero.ctaPrimary}
                <ArrowRight size={17} />
              </a>

              <a
                href="#routes"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Compass size={17} />
                {t.hero.ctaSecondary}
              </a>
            </div>

            {/* Key stats */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Bus size={15} className="text-emerald-600 dark:text-emerald-400" />
                {t.hero.statLocalOps}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Ticket size={15} className="text-amber-600 dark:text-amber-400" />
                {t.hero.statIntercityOps}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPinned size={15} className="text-blue-600 dark:text-blue-400" />
                {t.hero.statMapPowered}
              </span>
            </div>
          </div>

          {/* Right: Quick search card */}
          <div className="animate-fade-in-up lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-lg shadow-slate-900/5 sm:p-6 dark:border-slate-700/80 dark:bg-slate-800/90">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {t.hero.quickCardTitle}
              </p>

              {/* Mode toggle */}
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setMode("local")}
                  className={`rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                    mode === "local"
                      ? "bg-slate-900 text-white shadow-sm dark:bg-emerald-600"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {t.hero.quickTabLocal}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("long")}
                  className={`rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                    mode === "long"
                      ? "bg-slate-900 text-white shadow-sm dark:bg-emerald-600"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {t.hero.quickTabLong}
                </button>
              </div>

              <p className="mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.hero.popularLabel}
              </p>

              <div className="mt-2 space-y-2">
                {shortcuts.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-emerald-400 hover:bg-emerald-50/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-emerald-500 dark:hover:bg-slate-800"
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={15} className="text-emerald-600 dark:text-emerald-400" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
