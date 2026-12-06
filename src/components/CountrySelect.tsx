import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Globe, Search } from 'lucide-react';
import {
  getLocalizedCountryName,
  WORLD_COUNTRIES,
  type WorldCountry,
} from '../lib/worldCountries';
import type { SupportedLang } from '../lib/geoLocale';

interface CountrySelectProps {
  valueCode: string;
  onChange: (country: WorldCountry) => void;
  lang: SupportedLang;
  searchPlaceholder: string;
  arabGulfLabel: string;
  restWorldLabel: string;
  renderCountryMeta?: (country: WorldCountry) => string;
}

export function CountrySelect({
  valueCode,
  onChange,
  lang,
  searchPlaceholder,
  arabGulfLabel,
  restWorldLabel,
  renderCountryMeta,
}: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(
    () =>
      WORLD_COUNTRIES.find((c) => c.code === valueCode.toUpperCase()) ||
      WORLD_COUNTRIES[0],
    [valueCode]
  );

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORLD_COUNTRIES;
    return WORLD_COUNTRIES.filter((c) => {
      const localName = getLocalizedCountryName(c, lang).toLowerCase();
      return (
        c.nameAr.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        localName.includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.currencyCode.toLowerCase().includes(q)
      );
    });
  }, [query, lang]);

  const arabGulf = filtered.filter((c) => c.group === 'arab_gulf');
  const restWorld = filtered.filter((c) => c.group === 'world');

  const handleSelect = (country: WorldCountry) => {
    onChange(country);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#E6E4EE] bg-white hover:border-[#5B148C]/50 text-sm text-[#15111E] flex items-center justify-between gap-2 text-start transition-colors"
      >
        <span className="flex items-center gap-2 min-w-0">
          <Globe className="w-4 h-4 text-[#5B148C] shrink-0" />
          <span className="truncate font-medium">
            {getLocalizedCountryName(selected, lang)}
          </span>
          <span dir="ltr" className="text-xs font-mono text-[#5A546B] shrink-0">
            ({selected.code} · {selected.dialCode})
          </span>
        </span>
        <ChevronDown className={`w-4 h-4 text-[#5A546B] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-40 mt-1.5 w-full bg-white border border-[#E6E4EE] rounded-xl shadow-lg overflow-hidden">
          <div className="p-2 border-b border-[#E6E4EE] bg-[#FAFAFC]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5A546B] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#E6E4EE] bg-white text-xs text-[#15111E] focus:border-[#5B148C] focus:outline-none"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto divide-y divide-[#F3F2F7] text-xs">
            {arabGulf.length > 0 && (
              <div>
                <div className="px-3 py-1.5 bg-[#F8F6FC] text-[11px] font-bold text-[#5B148C] sticky top-0">
                  {arabGulfLabel}
                </div>
                {arabGulf.map((c) => {
                  const isCurrent = c.code === selected.code;
                  const meta = renderCountryMeta ? renderCountryMeta(c) : `${c.currencyCode} · ${c.dialCode}`;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleSelect(c)}
                      className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-start transition-colors ${
                        isCurrent
                          ? 'bg-[#5B148C]/10 text-[#5B148C] font-bold'
                          : 'hover:bg-[#FAFAFC] text-[#15111E]'
                      }`}
                    >
                      <span className="truncate">{getLocalizedCountryName(c, lang)}</span>
                      <span dir="ltr" className="font-mono text-[11px] text-[#5A546B] shrink-0">
                        {meta}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {restWorld.length > 0 && (
              <div>
                <div className="px-3 py-1.5 bg-[#F8F6FC] text-[11px] font-bold text-[#5B148C] sticky top-0">
                  {restWorldLabel}
                </div>
                {restWorld.map((c) => {
                  const isCurrent = c.code === selected.code;
                  const meta = renderCountryMeta ? renderCountryMeta(c) : `${c.currencyCode} · ${c.dialCode}`;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleSelect(c)}
                      className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-start transition-colors ${
                        isCurrent
                          ? 'bg-[#5B148C]/10 text-[#5B148C] font-bold'
                          : 'hover:bg-[#FAFAFC] text-[#15111E]'
                      }`}
                    >
                      <span className="truncate">{getLocalizedCountryName(c, lang)}</span>
                      <span dir="ltr" className="font-mono text-[11px] text-[#5A546B] shrink-0">
                        {meta}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {arabGulf.length === 0 && restWorld.length === 0 && (
              <div className="p-4 text-center text-[#5A546B]">
                {lang === 'ar' ? 'لا توجد دولة مطابقة للبحث.' : 'No matching country.'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
