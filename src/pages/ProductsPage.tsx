import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { normalizeArabic } from '../lib/commerce';
import { getBrandName, getCategoryName } from '../lib/i18n';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, SkeletonGrid } from '../components/UiPrimitives';

export function ProductsPage({
  onNavigate,
  initialCategorySlug,
  initialQuery = '',
}: {
  onNavigate: (path: string) => void;
  initialCategorySlug?: string;
  initialQuery?: string;
}) {
  const { categories, brands, products, loading } = useCatalog();
  const { lang, t } = useLocale();

  const initialCat = categories.find((c) => c.slug === initialCategorySlug)?.id || 'all';
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [categoryId, setCategoryId] = useState<string>(initialCat);
  const [brandId, setBrandId] = useState<string>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating'>('featured');

  useEffect(() => {
    setSearchTerm(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const matched = categories.find((c) => c.slug === initialCategorySlug)?.id || 'all';
    setCategoryId(matched);
  }, [initialCategorySlug, categories]);

  const filtered = useMemo(() => {
    const q = normalizeArabic(searchTerm);
    const list = products.filter((p) => {
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
      if (brandId !== 'all' && p.brandId !== brandId) return false;
      if (inStockOnly && (!p.inStock || p.totalStock <= 0)) return false;
      if (q) {
        const hay = normalizeArabic(`${p.titleAr} ${p.titleEn} ${p.shortDescAr}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.minPriceUsd - b.minPriceUsd;
      if (sortBy === 'price_desc') return b.minPriceUsd - a.minPriceUsd;
      if (sortBy === 'rating') return b.ratingAvg - a.ratingAvg;
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, categoryId, brandId, inStockOnly, searchTerm, sortBy]);

  const resetFilters = () => {
    setSearchTerm('');
    setCategoryId('all');
    setBrandId('all');
    setInStockOnly(false);
    setSortBy('featured');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#15111E]">
            {t.productsPage.title}
          </h1>
          <p className="text-sm text-[#5A546B] mt-1 tabular-nums">
            {t.productsPage.showingCount} {filtered.length} / {products.length}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#E6E4EE] rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-[#5A546B] absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.productsPage.searchPlaceholder}
            className="w-full h-10 ps-9 pe-3 rounded-lg border border-[#E6E4EE] bg-[#FAFAFC] text-sm focus:bg-white"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label={t.productsPage.allCategories}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] bg-[#FAFAFC] text-sm"
          >
            <option value="all">{t.productsPage.allCategories}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {getCategoryName(c, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            aria-label={t.productsPage.allBrands}
            value={brandId}
            onChange={(e) => setBrandId(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] bg-[#FAFAFC] text-sm"
          >
            <option value="all">{t.productsPage.allBrands}</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {getBrandName(b, lang)}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <select
            aria-label={t.productsPage.sortFeatured}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="flex-1 h-10 px-3 rounded-lg border border-[#E6E4EE] bg-[#FAFAFC] text-sm"
          >
            <option value="featured">{t.productsPage.sortFeatured}</option>
            <option value="price_asc">{t.productsPage.sortPriceAsc}</option>
            <option value="price_desc">{t.productsPage.sortPriceDesc}</option>
            <option value="rating">{t.productsPage.sortRating}</option>
          </select>

          <button
            type="button"
            onClick={() => setInStockOnly((v) => !v)}
            className={`h-10 px-3 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              inStockOnly
                ? 'border-[#5B148C] bg-[#5B148C]/10 text-[#5B148C]'
                : 'border-[#E6E4EE] bg-white text-[#5A546B]'
            }`}
          >
            {t.productsPage.inStockOnly}
          </button>
        </div>
      </div>

      {(categoryId !== 'all' || brandId !== 'all' || inStockOnly || searchTerm) && (
        <div className="flex items-center justify-between text-xs text-[#5A546B]">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.productsPage.filtersApplied}</span>
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-[#5B148C] font-semibold hover:underline"
          >
            <X className="w-3.5 h-3.5" />
            <span>{t.productsPage.clearAll}</span>
          </button>
        </div>
      )}

      {loading ? (
        <SkeletonGrid count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={t.productsPage.noMatchTitle}
          description={t.productsPage.noMatchDesc}
          actionLabel={t.productsPage.resetFilters}
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}
