import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { translations } from "../i18n/translations";

export const SUPPORTED_LANGUAGES = [
  { code: "tr", label: "Türkçe", short: "TR", flag: "🇹🇷", dir: "ltr" },
  { code: "en", label: "English", short: "EN", flag: "🇬🇧", dir: "ltr" },
  { code: "de", label: "Deutsch", short: "DE", flag: "🇩🇪", dir: "ltr" },
  { code: "ru", label: "Русский", short: "RU", flag: "🇷🇺", dir: "ltr" },
  { code: "ar", label: "العربية", short: "AR", flag: "🇸🇦", dir: "rtl" },
];

const SUPPORTED_CODES = new Set(SUPPORTED_LANGUAGES.map((l) => l.code));

const detectInitialLanguage = () => {
  if (typeof window === "undefined") return "tr";

  // 1. Explicit ?lang= query param (enables Google hreflang indexing per language)
  try {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get("lang")?.toLowerCase().slice(0, 2);
    if (qLang && SUPPORTED_CODES.has(qLang)) return qLang;
  } catch {
    // ignore
  }

  // 2. User-selected persisted language
  try {
    const saved = localStorage.getItem("app_lang")?.toLowerCase();
    if (saved && SUPPORTED_CODES.has(saved)) return saved;
  } catch {
    // ignore
  }

  // 3. Browser language auto-detection
  const browserLangs = navigator.languages?.length
    ? navigator.languages
    : [navigator.language || "tr"];

  for (const raw of browserLangs) {
    const code = String(raw || "").toLowerCase().slice(0, 2);
    if (SUPPORTED_CODES.has(code)) return code;
  }

  return "tr";
};

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(detectInitialLanguage);

  const langMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = langMeta.dir;
  }, [lang, langMeta.dir]);

  const setLang = (nextCode) => {
    if (!SUPPORTED_CODES.has(nextCode)) return;
    setLangState(nextCode);
    try {
      localStorage.setItem("app_lang", nextCode);
    } catch {
      // ignore
    }
  };

  const t = (key, fallback) => {
    const dict = translations[lang] || translations.tr;
    return dict[key] ?? translations.tr[key] ?? fallback ?? key;
  };

  const value = useMemo(
    () => ({
      lang,
      setLang,
      dir: langMeta.dir,
      langMeta,
      t,
      languages: SUPPORTED_LANGUAGES,
    }),
    [lang, langMeta]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
