"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  translations,
  DEFAULT_LOCALE,
  parseValidLocale,
  type Locale,
  type TranslationKey,
} from "@/lib/i18n";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const LOCALE_KEY = "ttp_locale";
const USER_SELECTED_KEY = "ttp_locale_user_selected";

function persistLocaleCookie(loc: Locale) {
  try {
    document.cookie = `ttp_locale_user_selected=true;path=/;max-age=31536000;SameSite=Lax`;
    document.cookie = `${LOCALE_KEY}=${loc};path=/;max-age=31536000;SameSite=Lax`;
  } catch {
    // ignore
  }
}

function getStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const isUserSelected = localStorage.getItem(USER_SELECTED_KEY) === "true";
    const saved = parseValidLocale(localStorage.getItem(LOCALE_KEY));
    if (isUserSelected && saved) {
      return saved;
    }
  } catch {
    // ignore
  }
  try {
    const cookieSelected = document.cookie.includes("ttp_locale_user_selected=true");
    const match = document.cookie.match(/(?:^|;\s*)ttp_locale=([^;]+)/);
    const cookieLoc = parseValidLocale(match?.[1]);
    if (cookieSelected && cookieLoc) {
      return cookieLoc;
    }
  } catch {
    // ignore
  }
  return null;
}

export function I18nProvider({
  children,
  initialLocale,
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(
    () => initialLocale ?? DEFAULT_LOCALE
  );

  // Sync any localStorage-only selection into cookie & state on mount
  useEffect(() => {
    const saved = getStoredLocale();
    if (saved) {
      setLocaleState(saved);
      persistLocaleCookie(saved);
      document.documentElement.lang = saved;
    } else if (initialLocale) {
      setLocaleState(initialLocale);
      document.documentElement.lang = initialLocale;
    } else {
      document.documentElement.lang = DEFAULT_LOCALE;
    }
  }, [initialLocale]);

  // Listen for storage changes across tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === LOCALE_KEY) {
        const next = parseValidLocale(e.newValue);
        if (next) {
          setLocaleState(next);
          persistLocaleCookie(next);
          document.documentElement.lang = next;
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    try {
      localStorage.setItem(USER_SELECTED_KEY, "true");
      localStorage.setItem(LOCALE_KEY, newLocale);
    } catch {
      // ignore
    }
    persistLocaleCookie(newLocale);
    if (typeof document !== "undefined") {
      document.documentElement.lang = newLocale;
    }
  }, []);

  // Ensure html lang matches current locale
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const t = useCallback(
    (key: TranslationKey): string => {
      const activeDict = translations[locale] as Record<string, string> | undefined;
      const hiDict = translations.hi as Record<string, string>;
      const enDict = translations.en as Record<string, string>;
      return activeDict?.[key] ?? hiDict?.[key] ?? enDict[key] ?? key;
    },
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
