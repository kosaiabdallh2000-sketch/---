import React from 'react';
import { Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { getCategoryName, getProductTitle } from '../lib/i18n';
import { toggleWishlistInFirestore } from '../services/storefrontService';
import { useStore } from '../store/useStore';
import type { Product } from '../types/store';
import { PriceDisplay, StoreImage } from './UiPrimitives';

export function ProductCard({
  product,
  onNavigate,
}: {
  product: Product;
  onNavigate: (path: string) => void;
}) {
  const { user } = useAuth();
  const { categories, variants, inventoryByVariant, settings } = useCatalog();
  const { lang, t } = useLocale();
  const {
    cart,
    wishlistIds,
    toggleWishlistLocal,
    addToCart,
    updateCartQty,
    setCartOpen,
    pushToast,
  } = useStore();

  const category = categories.find((c) => c.id === product.categoryId);
  const productTitle = getProductTitle(product, lang);
  const categoryTitle = getCategoryName(category, lang, t.brandName);
  const productVariants = variants.filter((v) => v.productId === product.id && v.isActive);
  const defaultVariant = productVariants[0];
  const inv = defaultVariant ? inventoryByVariant[defaultVariant.id] : undefined;
  const stockQty = inv ? inv.qtyOnHand : product.totalStock;
  const isAvailable = product.inStock && stockQty > 0;
  const isWishlisted = wishlistIds.includes(product.id);
  const inCartItem = defaultVariant
    ? cart.find((c) => c.variantId === defaultVariant.id)
    : undefined;
  const cartQty = inCartItem?.quantity || 0;

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const added = toggleWishlistLocal(product.id);
    if (user) {
      await toggleWishlistInFirestore(user.uid, product.id, added).catch(() => {});
    }
    pushToast('info', added ? t.product.wishlistAdded : t.product.wishlistRemoved);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!defaultVariant || !isAvailable) {
      pushToast('error', t.product.unavailableToast);
      return;
    }
    addToCart({
      productId: product.id,
      variantId: defaultVariant.id,
      sku: defaultVariant.sku,
      titleAr: product.titleAr,
      variantTitleAr: defaultVariant.titleAr,
      priceUsd: defaultVariant.priceUsd,
      imageUrl: defaultVariant.imageUrl || product.images[0]?.url || '',
      quantity: 1,
    });
    setCartOpen(true);
    pushToast('success', t.product.addedToast);
  };

  return (
    <article
      onClick={() => onNavigate(`/product/${product.slug}`)}
      className="group bg-white border border-[#E6E4EE] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative">
        <StoreImage
          src={product.images[0]?.url}
          alt={productTitle}
          aspectClass="aspect-[4/3]"
        />
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={t.nav.wishlist}
          className="absolute top-3 end-3 w-9 h-9 rounded-full bg-white/95 border border-[#E6E4EE] flex items-center justify-center text-[#15111E] hover:text-[#5B148C] transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? 'fill-[#EA580C] text-[#EA580C]' : ''}`}
          />
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-[#5A546B]">
            <span className="truncate">{categoryTitle}</span>
            <span aria-hidden="true">·</span>
            <span className={isAvailable ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'}>
              {isAvailable ? t.product.inStock : t.product.outOfStock}
            </span>
          </div>
          <h3 className="text-base font-semibold text-[#15111E] line-clamp-2 leading-snug">
            {productTitle}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6E4EE]">
          <PriceDisplay
            priceUsd={product.minPriceUsd}
            compareAtPriceUsd={product.compareAtPriceUsd}
            usdToIlsRate={settings.usdToIlsRate}
            size="md"
          />
          {cartQty > 0 && defaultVariant ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center h-9 rounded-lg bg-[#5B148C] text-white overflow-hidden shadow-sm shrink-0"
            >
              <button
                type="button"
                aria-label="Decrease"
                onClick={() => updateCartQty(defaultVariant.id, cartQty - 1)}
                className="w-8 h-full flex items-center justify-center hover:bg-[#460E6E] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={t.nav.cart}
                className="px-2 h-full font-mono tabular-nums text-xs font-bold hover:bg-[#460E6E] transition-colors"
              >
                {cartQty}
              </button>
              <button
                type="button"
                aria-label="Increase"
                disabled={cartQty >= stockQty}
                onClick={() => updateCartQty(defaultVariant.id, cartQty + 1)}
                className="w-8 h-full flex items-center justify-center hover:bg-[#460E6E] disabled:opacity-40 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg border border-[#5B148C]/20 bg-[#5B148C]/[0.06] hover:bg-[#5B148C] text-[#5B148C] hover:text-white active:scale-[0.97] disabled:opacity-45 disabled:pointer-events-none text-xs font-semibold transition-all whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{t.product.addToCart}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
