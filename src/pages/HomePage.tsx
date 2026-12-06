import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, Truck, RefreshCw, Banknote } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { getCategoryName } from '../lib/i18n';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, SkeletonGrid } from '../components/UiPrimitives';

export function HomePage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { employee } = useAuth();
  const { categories, products, promotions, settings, loading, isCatalogEmpty } = useCatalog();
  const { lang, t } = useLocale();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');

  const heroPromo = promotions.find((p) => p.placement === 'hero');
  const hasLegacyHeroSubtitle = Boolean(
    heroPromo?.subtitleAr && /الضفة|West Bank/i.test(heroPromo.subtitleAr)
  );
  const filteredProducts =
    selectedCategoryId === 'all'
      ? products
      : products.filter((p) => p.categoryId === selectedCategoryId);

  return (
    <div className="space-y-12 pb-8">
      {/* Section 1: Editorial Split Hero */}
      <section className="bg-white border-b border-[#E6E4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B148C]">
              {t.home.heroKicker}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#15111E] leading-[1.2] max-w-xl">
              {lang === 'ar' && heroPromo?.titleAr ? heroPromo.titleAr : t.home.heroTitle}
            </h1>
            <p className="text-base text-[#5A546B] leading-relaxed max-w-xl">
              {lang === 'ar' && heroPromo?.subtitleAr && !hasLegacyHeroSubtitle
                ? heroPromo.subtitleAr
                : t.home.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/products')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>{t.home.browseProducts}</span>
                <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/track-order')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#E6E4EE] bg-white hover:bg-[#F3F2F7] text-[#15111E] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>{t.home.trackYourOrder}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] lg:min-h-[380px] rounded-xl overflow-hidden border border-[#E6E4EE] bg-[#F3F2F7]">
              <img
                src="/src/assets/images/hero_eileen_showcase_1796414505759.jpg"
                alt={t.brandName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-Column Trust & Delivery Strip */}
        <div className="border-t border-[#E6E4EE] bg-[#FAFAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#5B148C] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#15111E]">{t.home.trustDeliveryTitle}</p>
                <p className="text-xs text-[#5A546B]">{t.home.trustDeliveryDesc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Banknote className="w-5 h-5 text-[#5B148C] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#15111E]">{t.home.trustCodTitle}</p>
                <p className="text-xs text-[#5A546B]">{t.home.trustCodDesc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#5B148C] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#15111E]">{t.home.trustSafeTitle}</p>
                <p className="text-xs text-[#5A546B]">{t.home.trustSafeDesc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RefreshCw className="w-5 h-5 text-[#5B148C] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#15111E]">{t.home.trustReturnsTitle}</p>
                <p className="text-xs text-[#5A546B]">{t.home.trustReturnsDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Collection with Segmented Category Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#15111E]">
              {t.home.featuredTitle}
            </h2>
            <p className="text-sm text-[#5A546B] mt-1">
              {t.home.featuredPriceNote} (1$ ≈ {settings.usdToIlsRate} ₪)
            </p>
          </div>

          {categories.length > 0 && (
            <div className="flex items-center gap-1.5 p-1 bg-[#F3F2F7] rounded-lg overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => setSelectedCategoryId('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategoryId === 'all'
                    ? 'bg-white text-[#15111E] shadow-sm'
                    : 'text-[#5A546B] hover:text-[#15111E]'
                }`}
              >
                {t.home.allTab}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selectedCategoryId === cat.id
                      ? 'bg-white text-[#15111E] shadow-sm'
                      : 'text-[#5A546B] hover:text-[#15111E]'
                  }`}
                >
                  {getCategoryName(cat, lang)}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <SkeletonGrid count={6} />
        ) : isCatalogEmpty ? (
          <EmptyState
            title={employee ? t.home.emptyAdminTitle : t.home.emptyUserTitle}
            description={employee ? t.home.emptyAdminDesc : t.home.emptyUserDesc}
            actionLabel={employee ? t.home.emptyAdminCta : t.home.emptyUserCta}
            onAction={() => onNavigate(employee ? '/admin' : '/login')}
          />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            title={t.home.emptyCatTitle}
            description={t.home.emptyCatDesc}
            actionLabel={t.home.viewAllProducts}
            onAction={() => setSelectedCategoryId('all')}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.slice(0, 6).map((p) => (
              <ProductCard key={p.id} product={p} onNavigate={onNavigate} />
            ))}
          </div>
        )}

        {products.length > 0 && (
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => onNavigate('/products')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#E6E4EE] bg-white hover:bg-[#F3F2F7] text-sm font-semibold text-[#15111E] transition-colors"
            >
              <span>
                {t.home.viewAllProducts} ({products.length})
              </span>
              <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
            </button>
          </div>
        )}
      </section>

      {/* Section 3: Concise Brand Promise & Direct Support */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#15111E]">
              {t.home.promiseTitle}
            </h2>
            <p className="text-sm text-[#5A546B] leading-relaxed">
              {t.home.promiseDesc}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-5 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {t.home.contactUs}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
