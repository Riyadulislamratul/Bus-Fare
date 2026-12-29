import { Bus } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-14 border-t border-slate-200 bg-slate-900 text-slate-300 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Bus size={21} />
              </div>
              <span className="text-lg font-extrabold text-white">
                Bus Fare <span className="text-emerald-400">BD</span>
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
              {t.footer.desc}
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-bold text-white">{t.footer.quickLinks}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#home" className="transition hover:text-emerald-400">
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a href="#local-bus" className="transition hover:text-emerald-400">
                  {t.nav.localBus}
                </a>
              </li>
              <li>
                <a href="#long-distance" className="transition hover:text-emerald-400">
                  {t.nav.longDistance}
                </a>
              </li>
              <li>
                <a href="#routes" className="transition hover:text-emerald-400">
                  {t.nav.routes}
                </a>
              </li>
            </ul>
          </div>

          {/* Services used */}
          <div>
            <h3 className="text-sm font-bold text-white">{t.footer.resources}</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>OpenStreetMap &amp; Nominatim</li>
              <li>OSRM Public Routing Engine</li>
              <li>Leaflet &amp; React Leaflet</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-xs leading-5 text-slate-400 sm:flex sm:items-center sm:justify-between sm:gap-4">
          <p>{t.footer.disclaimer}</p>
          <p className="mt-2 shrink-0 font-semibold text-slate-300 sm:mt-0">
            © {new Date().getFullYear()} {t.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
