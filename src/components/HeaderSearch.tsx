import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Package, Search, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import {
  formatUsd,
  normalizeArabic,
  searchProductSuggestions,
} from '../lib/commerce';
import { getCategoryName, getProductTitle } from '../lib/i18n';
import type { Product } from '../types/store';

interface HeaderSearchProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  autoFocus?: boolean;
  onAfterNavigate?: () => void;
  className?: string;
  dropdownClassName?: string;
}

function SuggestionThumbnail({ src, alt }: { src?: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div className="w-11 h-11 rounded-lg bg-[#F3F2F7] border border-[#E6E4EE] flex items-center justify-center shrink-0">
        <Package className="w-4 h-4 text-[#5B148C]/50" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-11 h-11 rounded-lg object-cover bg-[#F3F2F7] border border-[#E6E4EE] shrink-0"
    />
  );
}

function HighlightedTitle({ title, query }: { title: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{title}</>;

  // Highlight matching characters directly when present case-insensitively
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = title.split(regex);

  if (parts.length > 1) {
    return (
      <>
        {parts.map((part, idx) =>
          part.toLowerCase() === trimmed.toLowerCase() ? (
            <mark
              key={idx}
              className="bg-[#5B148C]/10 text-[#5B148C] font-bold rounded-sm px-0.5"
            >
              {part}
            </mark>
          ) : (
            <React.Fragment key={idx}>{part}</React.Fragment>
          )
        )}
      </>
    );
  }

  // Fallback token highlight using Arabic-normalized word matching
  const normalizedTokens = normalizeArabic(trimmed).split(' ').filter(Boolean);
  if (normalizedTokens.length === 0) return <>{title}</>;

  const words = title.split(/(\s+)/);
  return (
    <>
      {words.map((word, idx) => {
        if (!word.trim()) return <React.Fragment key={idx}>{word}</React.Fragment>;
        const normWord = normalizeArabic(word);
        const matches = normalizedTokens.some((tok) => normWord.includes(tok));
        return matches ? (
          <mark
            key={idx}
            className="bg-[#5B148C]/10 text-[#5B148C] font-bold rounded-sm px-0.5"
          >
            {word}
          </mark>
        ) : (
          <React.Fragment key={idx}>{word}</React.Fragment>
        );
      })}
    </>
  );
}

export function HeaderSearch({
  currentPath,
  onNavigate,
  autoFocus = false,
  onAfterNavigate,
  className = '',
  dropdownClassName = '',
}: HeaderSearchProps) {
  const { products, categories, brands } = useCatalog();
  const { lang, t } = useLocale();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, [currentPath]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, []);

  const categoriesById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) map[c.id] = getCategoryName(c, lang, c.nameAr);
    return map;
  }, [categories, lang]);

  const brandsById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of brands) map[b.id] = lang === 'ar' ? b.nameAr : b.nameEn || b.nameAr;
    return map;
  }, [brands, lang]);

  const trimmedQuery = query.trim();

  const suggestions = useMemo(
    () =>
      searchProductSuggestions({
        query: trimmedQuery,
        products,
        categoriesById,
        brandsById,
        limit: 6,
      }),
    [trimmedQuery, products, categoriesById, brandsById]
  );

  const showDropdown = open && trimmedQuery.length > 0;
  // Total selectable keyboard options: product suggestions + "view all results" footer
  const totalNavigable = suggestions.length > 0 ? suggestions.length + 1 : 0;

  const selectProduct = (product: Product) => {
    setOpen(false);
    setActiveIndex(-1);
    onNavigate(`/product/${product.slug}`);
    onAfterNavigate?.();
  };

  const submitFullSearch = () => {
    setOpen(false);
    setActiveIndex(-1);
    if (trimmedQuery) {
      onNavigate(`/search?q=${encodeURIComponent(trimmedQuery)}`);
    } else {
      onNavigate('/products');
    }
    onAfterNavigate?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
      return;
    }

    if (e.key === 'ArrowDown') {
      if (!showDropdown && trimmedQuery) setOpen(true);
      if (totalNavigable > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % totalNavigable);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      if (showDropdown && totalNavigable > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev <= 0 ? totalNavigable - 1 : prev - 1));
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (showDropdown && activeIndex >= 0 && activeIndex < suggestions.length) {
        selectProduct(suggestions[activeIndex]);
      } else {
        submitFullSearch();
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search
          className="w-4 h-4 text-[#5A546B] absolute start-3 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={t.search.ariaLabel}
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            showDropdown && activeIndex >= 0
              ? `${listboxId}-option-${activeIndex}`
              : undefined
          }
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setOpen(val.trim().length > 0);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            if (trimmedQuery.length > 0) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={t.search.placeholder}
          className="w-full h-10 ps-9 pe-8 rounded-lg border border-[#E6E4EE] bg-[#FAFAFC] focus:bg-white focus:border-[#5B148C] focus:outline-none focus:ring-2 focus:ring-[#5B148C]/15 text-sm text-[#15111E] placeholder:text-[#5A546B] transition-colors"
        />
        {query && (
          <button
            type="button"
            aria-label={t.search.clear}
            onClick={() => {
              setQuery('');
              setOpen(false);
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
            className="absolute end-2 w-6 h-6 rounded-md flex items-center justify-center text-[#5A546B] hover:text-[#15111E] hover:bg-[#F3F2F7] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={t.search.suggested}
          className={`absolute top-full mt-2 end-0 w-full min-w-[290px] sm:min-w-[350px] bg-white border border-[#E6E4EE] rounded-xl shadow-xl overflow-hidden z-50 ${dropdownClassName}`}
        >
          {suggestions.length === 0 ? (
            <div className="p-5 text-center space-y-2.5">
              <p className="text-sm font-medium text-[#15111E]">
                {t.search.noResultsPrefix} «{trimmedQuery}»
              </p>
              <p className="text-xs text-[#5A546B]">
                {t.search.noResultsHint}
              </p>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onNavigate('/products');
                  onAfterNavigate?.();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F3F2F7] hover:bg-[#E6E4EE] text-xs font-semibold text-[#5B148C] transition-colors"
              >
                <span>{t.search.browseAll}</span>
                <ArrowLeft className="w-3.5 h-3.5 ltr:rotate-180" />
              </button>
            </div>
          ) : (
            <div>
              <div className="px-3.5 py-2 bg-[#FAFAFC] border-b border-[#E6E4EE] flex items-center justify-between text-[11px] font-semibold text-[#5A546B]">
                <span>{t.search.suggested}</span>
                <span className="font-mono tabular-nums">{suggestions.length}</span>
              </div>

              <div className="divide-y divide-[#E6E4EE] max-h-80 overflow-y-auto">
                {suggestions.map((product, idx) => {
                  const isHighlighted = idx === activeIndex;
                  const categoryName = categoriesById[product.categoryId] || t.brandName;
                  const isAvailable = product.inStock && product.totalStock > 0;
                  const displayTitle = getProductTitle(product, lang);

                  return (
                    <button
                      key={product.id}
                      id={`${listboxId}-option-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={isHighlighted}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectProduct(product)}
                      className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-start transition-colors ${
                        isHighlighted ? 'bg-[#5B148C]/[0.06]' : 'hover:bg-[#FAFAFC]'
                      }`}
                    >
                      <SuggestionThumbnail
                        src={product.images[0]?.url}
                        alt={displayTitle}
                      />

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-sm font-semibold text-[#15111E] truncate">
                          <HighlightedTitle title={displayTitle} query={trimmedQuery} />
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#5A546B]">
                          <span className="truncate">{categoryName}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              isAvailable ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'
                            }
                          >
                            {isAvailable ? t.product.inStock : t.product.outOfStock}
                          </span>
                        </div>
                      </div>

                      <span
                        dir="ltr"
                        className="font-mono tabular-nums text-xs font-bold text-[#5B148C] shrink-0"
                      >
                        {formatUsd(product.minPriceUsd)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                id={`${listboxId}-option-${suggestions.length}`}
                type="button"
                role="option"
                aria-selected={activeIndex === suggestions.length}
                onMouseEnter={() => setActiveIndex(suggestions.length)}
                onClick={submitFullSearch}
                className={`w-full px-3.5 py-2.5 border-t border-[#E6E4EE] text-xs font-semibold text-[#5B148C] flex items-center justify-between transition-colors ${
                  activeIndex === suggestions.length
                    ? 'bg-[#5B148C]/10'
                    : 'bg-[#FAFAFC] hover:bg-[#F3F2F7]'
                }`}
              >
                <span className="truncate">{t.search.viewAllResultsPrefix} «{trimmedQuery}»</span>
                <ArrowLeft className="w-3.5 h-3.5 shrink-0 ltr:rotate-180" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
