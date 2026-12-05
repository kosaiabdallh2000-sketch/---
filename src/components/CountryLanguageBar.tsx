import React from 'react';
import { Globe, MapPin, RefreshCw } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { SUPPORTED_LANGUAGES, type SupportedLang } from '../lib/geoLocale';

export function CountryLanguageBar({ compact = false }: { compact?: boolean }) {
  const {
    lang,
    t,
    geo,
    geoLoading,
    countryDisplayName,
    countryFlag,
    isAutoLanguage,
    setLanguage,
    refreshGeo,
  } = useLocale();

  return (
    <div
      className={
        compact
          ? 'flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A546B]'
          : 'bg-[#F3F2F7] border-b border-[#E6E4EE] text-xs text-[#5A546B]'
      }
    >
      <div
        className={
          compact
            ? 'flex flex-wrap items-center gap-3 w-full justify-between'
            : 'max-w-7xl mx-auto px-4 sm:px-6 min-h-9 py-1.5 flex flex-wrap items-center justify-between gap-2'
        }
      >
        {/* Country Identification Box */}
        <div
          className="inline-flex items-center gap-2 min-w-0 bg-white border border-[#E6E4EE] rounded-md px-2.5 py-1 text-[#15111E]"
          aria-live="polite"
        >
          <MapPin className="w-3.5 h-3.5 text-[#5B148C] shrink-0" aria-hidden="true" />
          <span className="text-[#5A546B] whitespace-nowrap">{t.countryBoxLabel}:</span>
          <span className="text-sm leading-none" aria-hidden="true">
            {countryFlag}
          </span>
          <span className="font-semibold text-[#15111E] truncate max-w-[160px] sm:max-w-none">
            {countryDisplayName}
          </span>
          {!compact && geo?.city && (
            <>
              <span className="hidden sm:inline text-[#5A546B]" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline text-[#5A546B] truncate max-w-[140px]">
                {geo.city}
              </span>
            </>
          )}
          <button
            type="button"
            onClick={() => refreshGeo()}
            disabled={geoLoading}
            aria-label={t.countryBoxLabel}
            className="text-[#5A546B] hover:text-[#5B148C] disabled:opacity-40 p-0.5 transition-colors shrink-0"
          >
            <RefreshCw className={`w-3 h-3 ${geoLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Language Selector */}
        <div className="flex items-center gap-2 shrink-0">
          <Globe className="w-3.5 h-3.5 text-[#5B148C] shrink-0" aria-hidden="true" />
          <label htmlFor={compact ? 'footer-lang-select' : 'header-lang-select'} className="sr-only">
            {t.languageLabel}
          </label>
          <select
            id={compact ? 'footer-lang-select' : 'header-lang-select'}
            value={lang}
            onChange={(e) => setLanguage(e.target.value as SupportedLang)}
            className="h-7 px-2 rounded-md border border-[#E6E4EE] bg-white text-xs font-semibold text-[#15111E] focus:border-[#5B148C] focus:outline-none"
          >
            {SUPPORTED_LANGUAGES.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeLabel}
              </option>
            ))}
          </select>

          {!isAutoLanguage && (
            <button
              type="button"
              onClick={() => setLanguage('auto')}
              className="text-[11px] font-semibold text-[#5B148C] hover:underline whitespace-nowrap"
            >
              {t.resetAutoLang}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
