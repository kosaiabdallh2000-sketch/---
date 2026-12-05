import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  countryCodeToFlagEmoji,
  getCountryDisplayName,
  getDirectionForLang,
  isSupportedLang,
  mapCountryToLanguage,
  type GeoLocationInfo,
  type SupportedLang,
} from '../lib/geoLocale';
import { TRANSLATIONS, type StoreTranslations } from '../lib/i18n';

const STORAGE_KEY = 'eileen_lang_pref_v1';

interface LocaleContextValue {
  lang: SupportedLang;
  dir: 'rtl' | 'ltr';
  t: StoreTranslations;
  geo: GeoLocationInfo | null;
  geoLoading: boolean;
  countryDisplayName: string;
  countryFlag: string;
  isAutoLanguage: boolean;
  setLanguage: (choice: SupportedLang | 'auto') => void;
  refreshGeo: () => Promise<void>;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function readSavedManualLang(): SupportedLang | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isSupportedLang(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [savedManual, setSavedManual] = useState<SupportedLang | null>(() =>
    typeof window !== 'undefined' ? readSavedManualLang() : null
  );
  const [lang, setLang] = useState<SupportedLang>(() => {
    const manual = typeof window !== 'undefined' ? readSavedManualLang() : null;
    if (manual) return manual;
    const navLang = typeof navigator !== 'undefined' ? navigator.language : 'ar';
    return mapCountryToLanguage(null, navLang);
  });
  const [geo, setGeo] = useState<GeoLocationInfo | null>(null);
  const [geoLoading, setGeoLoading] = useState(true);

  const isAutoLanguage = savedManual === null;

  const refreshGeo = useCallback(async () => {
    setGeoLoading(true);
    try {
      const res = await fetch('/api/geo', {
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const data = (await res.json()) as GeoLocationInfo;
        setGeo(data);
        if (!readSavedManualLang()) {
          const detected = isSupportedLang(data.language)
            ? data.language
            : mapCountryToLanguage(data.countryCode, navigator.language);
          setLang(detected);
        }
      }
    } catch {
      const fallbackLang = mapCountryToLanguage(
        null,
        typeof navigator !== 'undefined' ? navigator.language : 'ar'
      );
      setGeo({
        ipMasked: null,
        countryCode: null,
        countryNameEn: null,
        city: null,
        language: fallbackLang,
        source: 'browser-fallback',
      });
    } finally {
      setGeoLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshGeo();
  }, [refreshGeo]);

  const dir = getDirectionForLang(lang);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = t.pageTitle;
  }, [lang, dir, t.pageTitle]);

  const setLanguage = useCallback(
    (choice: SupportedLang | 'auto') => {
      if (choice === 'auto') {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore storage errors
        }
        setSavedManual(null);
        if (geo) {
          const next = isSupportedLang(geo.language)
            ? geo.language
            : mapCountryToLanguage(geo.countryCode, navigator.language);
          setLang(next);
        } else {
          setLang(mapCountryToLanguage(null, navigator.language));
        }
        return;
      }

      try {
        window.localStorage.setItem(STORAGE_KEY, choice);
      } catch {
        // ignore storage errors
      }
      setSavedManual(choice);
      setLang(choice);
    },
    [geo]
  );

  const countryDisplayName = geoLoading
    ? t.countryDetecting
    : geo?.countryCode
      ? getCountryDisplayName(geo.countryCode, lang, geo.countryNameEn)
      : t.countryUnknown;

  const countryFlag = countryCodeToFlagEmoji(geo?.countryCode);

  return (
    <LocaleContext.Provider
      value={{
        lang,
        dir,
        t,
        geo,
        geoLoading,
        countryDisplayName,
        countryFlag,
        isAutoLanguage,
        setLanguage,
        refreshGeo,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}
