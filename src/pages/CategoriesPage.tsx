import React from 'react';
import { ArrowLeft, FolderOpen } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { getCategoryName } from '../lib/i18n';
import { EmptyState } from '../components/UiPrimitives';

export function CategoriesPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { categories, products, loading } = useCatalog();
  const { lang, t } = useLocale();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#15111E]">
          {t.categoriesPage.title}
        </h1>
        <p className="text-sm text-[#5A546B] mt-1">
          {t.categoriesPage.subtitle}
        </p>
      </div>

      {!loading && categories.length === 0 ? (
        <EmptyState
          title={t.categoriesPage.emptyTitle}
          description={t.categoriesPage.emptyDesc}
          actionLabel={t.categoriesPage.backHome}
          onAction={() => onNavigate('/')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(`/categories/${cat.slug}`)}
                className="bg-white border border-[#E6E4EE] rounded-xl p-6 text-start hover:border-[#5B148C] transition-colors flex items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="w-10 h-10 rounded-lg bg-[#F3F2F7] text-[#5B148C] flex items-center justify-center mb-2">
                    <FolderOpen className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-[#15111E]">{getCategoryName(cat, lang)}</h2>
                  <p className="text-xs text-[#5A546B] font-mono tabular-nums">
                    {lang === 'ar' ? cat.nameEn : cat.nameAr} · {count} {t.categoriesPage.productUnit}
                  </p>
                </div>
                <ArrowLeft className="w-5 h-5 text-[#5A546B] shrink-0 ltr:rotate-180" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
