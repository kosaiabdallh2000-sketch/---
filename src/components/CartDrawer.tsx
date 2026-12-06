import React from 'react';
import { Globe, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { formatUsd } from '../lib/commerce';
import { formatConvertedPrice, getDefaultCountryForLocale } from '../lib/worldCountries';
import { getProductTitle } from '../lib/i18n';
import { useStore } from '../store/useStore';
import { StoreImage } from './UiPrimitives';

export function CartDrawer({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { settings, products, exchangeRateMeta } = useCatalog();
  const { lang, t, geo } = useLocale();
  const { cart, isCartOpen, setCartOpen, updateCartQty, removeFromCart } = useStore();

  if (!isCartOpen) return null;

  const subtotalUsd = cart.reduce((sum, item) => sum + item.priceUsd * item.quantity, 0);
  const visitorCountry = getDefaultCountryForLocale(geo?.countryCode, lang);
  const visitorEstimate = formatConvertedPrice(
    subtotalUsd,
    visitorCountry.currencyCode !== 'USD' ? visitorCountry.currencyCode : 'ILS',
    exchangeRateMeta.rates,
    settings.usdToIlsRate
  );

  const goTo = (path: string) => {
    setCartOpen(false);
    onNavigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#15111E]/40 backdrop-blur-[1px]"
        onClick={() => setCartOpen(false)}
      />
      <aside
        aria-label={t.cart.title}
        className="relative z-10 w-full max-w-md bg-white h-full flex flex-col border-s border-[#E6E4EE]"
      >
        <div className="px-5 py-4 border-b border-[#E6E4EE] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#5B148C]" />
            <h2 className="font-display text-lg font-bold text-[#15111E]">
              {t.cart.title} ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setCartOpen(false)}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A546B] hover:bg-[#F3F2F7]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-10 h-10 text-[#5B148C]/35 mx-auto" />
              <p className="text-sm font-semibold text-[#15111E]">{t.cart.emptyTitle}</p>
              <p className="text-xs text-[#5A546B]">{t.cart.emptyDesc}</p>
              <button
                type="button"
                onClick={() => goTo('/products')}
                className="px-5 py-2.5 rounded-lg bg-[#5B148C] text-white text-sm font-semibold hover:bg-[#460E6E]"
              >
                {t.cart.browseProducts}
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const matched = products.find((p) => p.id === item.productId);
              const itemTitle = matched ? getProductTitle(matched, lang) : item.titleAr;
              return (
                <div
                  key={item.variantId}
                  className="flex gap-3 pb-4 border-b border-[#E6E4EE] last:border-b-0"
                >
                  <div className="w-20 shrink-0 rounded-lg overflow-hidden border border-[#E6E4EE]">
                    <StoreImage src={item.imageUrl} alt={itemTitle} aspectClass="aspect-square" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-sm font-semibold text-[#15111E] truncate">
                      {itemTitle}
                    </p>
                    <p className="text-xs text-[#5A546B]">
                      {lang === 'ar' ? item.variantTitleAr : item.sku}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span dir="ltr" className="font-mono tabular-nums text-sm font-bold text-[#15111E]">
                        {formatUsd(item.priceUsd * item.quantity)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Decrease"
                          onClick={() => updateCartQty(item.variantId, item.quantity - 1)}
                          className="w-7 h-7 rounded border border-[#E6E4EE] flex items-center justify-center hover:bg-[#F3F2F7]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono tabular-nums text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase"
                          onClick={() => updateCartQty(item.variantId, item.quantity + 1)}
                          className="w-7 h-7 rounded border border-[#E6E4EE] flex items-center justify-center hover:bg-[#F3F2F7]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={t.cart.remove}
                          onClick={() => removeFromCart(item.variantId)}
                          className="w-7 h-7 rounded text-[#5A546B] hover:text-red-600 flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-[#E6E4EE] bg-[#FAFAFC] space-y-3">
            <div className="flex items-start gap-2 rounded-lg bg-white border border-[#E6E4EE] px-3 py-2 text-[11px] text-[#5A546B] leading-relaxed">
              <Globe className="w-3.5 h-3.5 text-[#5B148C] shrink-0 mt-0.5" />
              <p>{t.product.shippingNotice}</p>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5A546B]">{t.cart.subtotal}</span>
              <span dir="ltr" className="font-mono tabular-nums text-base font-bold text-[#15111E]">
                {formatUsd(subtotalUsd)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#5A546B]">
              <span>{t.cart.ilsEstimate} ({visitorEstimate.currencyCode})</span>
              <span dir="ltr" className="font-mono tabular-nums">≈ {visitorEstimate.formatted}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => goTo('/cart')}
                className="py-2.5 px-4 rounded-lg border border-[#E6E4EE] bg-white text-sm font-semibold text-[#15111E] hover:bg-[#F3F2F7]"
              >
                {t.cart.viewCart}
              </button>
              <button
                type="button"
                onClick={() => goTo('/checkout')}
                className="py-2.5 px-4 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold"
              >
                {t.cart.checkout}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
