import { createContext, useContext, useEffect, useState } from "react";
import { translations } from "./translations";

const LANG_STORAGE_KEY = "bus-fare-bd-lang";

const LanguageContext = createContext({
  language: "bn",
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: translations.bn,
});

/**
 * Default language for first-time visitors with no saved preference is Bangla ("bn").
 */
function getInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "en" || saved === "bn") return saved;
  } catch {
    // Ignore storage errors
  }
  return "bn";
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  function setLanguage(next) {
    setLanguageState(next === "en" ? "en" : "bn");
  }

  function toggleLanguage() {
    setLanguageState((prev) => (prev === "bn" ? "en" : "bn"));
  }

  const t = translations[language] ?? translations.bn;

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, toggleLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  return useContext(LanguageContext);
}
