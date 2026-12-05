import React from 'react';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/UiPrimitives';

export function WishlistPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { products } = useCatalog();
  const { t } = useLocale();
  const wishlistIds = useStore((s) => s.wishlistIds);
  const wishedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#15111E]">
        {t.wishlist.title} ({wishedProducts.length})
      </h1>

      {wishedProducts.length === 0 ? (
        <EmptyState
          title={t.wishlist.emptyTitle}
          description={t.wishlist.emptyDesc}
          actionLabel={t.wishlist.explore}
          onAction={() => onNavigate('/products')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishedProducts.map((p) => (
            <ProductCard key={p.id} product={p} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}
