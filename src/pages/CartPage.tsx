import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, Trash2, ArrowLeft, Globe } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { calculateShippingFee, formatIls, formatUsd } from '../lib/commerce';
import { getProductTitle } from '../lib/i18n';
import {
  findCountryByCode,
  formatConvertedPrice,
  getDefaultCountryForLocale,
  resolveCountryShippingZone,
} from '../lib/worldCountries';
import { useStore } from '../store/useStore';
import { EmptyState, StoreImage } from '../components/UiPrimitives';
import { CountrySelect } from '../components/CountrySelect';

export function CartPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { products, zones, settings, exchangeRateMeta } = useCatalog();
  const { lang, t, geo } = useLocale();
  const { cart, updateCartQty, removeFromCart } = useStore();

  const defaultCountry = useMemo(
    () => getDefaultCountryForLocale(geo?.countryCode, lang),
    [geo?.countryCode, lang]
  );
  const [countryCode, setCountryCode] = useState(defaultCountry.code);
  const [countryTouched, setCountryTouched] = useState(false);

  useEffect(() => {
    if (!countryTouched && geo?.countryCode) {
      const match = findCountryByCode(geo.countryCode);
      if (match) setCountryCode(match.code);
    }
  }, [countryTouched, geo?.countryCode]);

  const selectedCountry = useMemo(
    () => findCountryByCode(countryCode) || defaultCountry,
    [countryCode, defaultCountry]
  );

  const shippingResolved = useMemo(
    () => resolveCountryShippingZone(selectedCountry, zones, lang, 'standard'),
    [selectedCountry, zones, lang]
  );

  const subtotalUsd = cart.reduce((s, i) => s + i.priceUsd * i.quantity, 0);
  const shippingFeeUsd = calculateShippingFee(
    subtotalUsd,
    shippingResolved.effectiveZone,
    'standard'
  );
  const totalUsd = subtotalUsd + shippingFeeUsd;

  const localTotal = formatConvertedPrice(
    totalUsd,
    selectedCountry.currencyCode,
    exchangeRateMeta.rates,
    settings.usdToIlsRate
  );

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title={t.cart.emptyTitle}
          description={t.cart.emptyDesc}
          actionLabel={t.cart.browseProducts}
          onAction={() => onNavigate('/products')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#15111E]">
        {t.cart.title}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E6E4EE] rounded-xl divide-y divide-[#E6E4EE]">
          {cart.map((item) => {
            const matchedProduct = products.find((p) => p.id === item.productId);
            const displayTitle = matchedProduct
              ? getProductTitle(matchedProduct, lang)
              : item.titleAr;
            return (
              <div key={item.variantId} className="p-4 sm:p-5 flex gap-4 items-center">
                <div className="w-24 shrink-0 rounded-lg overflow-hidden border border-[#E6E4EE]">
                  <StoreImage src={item.imageUrl} alt={displayTitle} aspectClass="aspect-square" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="font-semibold text-[#15111E] truncate">{displayTitle}</p>
                  <p className="text-xs text-[#5A546B]">
                    {item.variantTitleAr} · <span className="font-mono">{item.sku}</span>
                  </p>
                  <p dir="ltr" className="font-mono tabular-nums text-sm font-bold text-[#5B148C] text-start">
                    {formatUsd(item.priceUsd)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label="-"
                    onClick={() => updateCartQty(item.variantId, item.quantity - 1)}
                    className="w-8 h-8 rounded border border-[#E6E4EE] flex items-center justify-center hover:bg-[#F3F2F7]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-mono tabular-nums text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="+"
                    onClick={() => updateCartQty(item.variantId, item.quantity + 1)}
                    className="w-8 h-8 rounded border border-[#E6E4EE] flex items-center justify-center hover:bg-[#F3F2F7]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={t.cart.remove}
                    onClick={() => removeFromCart(item.variantId)}
                    className="w-8 h-8 rounded text-[#5A546B] hover:text-red-600 flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#15111E]">{t.cart.orderSummary}</h2>

          <div className="flex items-start gap-2.5 rounded-lg bg-[#F3F2F7] border border-[#E6E4EE] px-3 py-2.5 text-xs text-[#15111E] leading-relaxed">
            <Globe className="w-4 h-4 text-[#5B148C] shrink-0 mt-0.5" />
            <p>{t.product.shippingNotice}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A546B] mb-1">
              {t.cart.zonePreviewLabel}
            </label>
            <CountrySelect
              valueCode={selectedCountry.code}
              onChange={(c) => {
                setCountryTouched(true);
                setCountryCode(c.code);
              }}
              lang={lang}
              searchPlaceholder={t.checkout.countrySearchPlaceholder}
              arabGulfLabel={t.checkout.arabGulfGroup}
              restWorldLabel={t.checkout.restWorldGroup}
              renderCountryMeta={(c) => {
                const r = resolveCountryShippingZone(c, zones, lang, 'standard');
                return `${formatUsd(r.effectiveZone.feeUsd)} · ${r.estimatedDays}`;
              }}
            />
          </div>

          <div className="space-y-2 text-sm pt-2 border-t border-[#E6E4EE]">
            <div className="flex justify-between">
              <span className="text-[#5A546B]">{t.cart.subtotal}</span>
              <span dir="ltr" className="font-mono tabular-nums font-semibold">
                {formatUsd(subtotalUsd)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A546B]">
                {t.cart.estimatedShipping} ({shippingResolved.estimatedDays})
              </span>
              <span dir="ltr" className="font-mono tabular-nums font-semibold">
                {shippingFeeUsd === 0 ? t.product.freeShipping : formatUsd(shippingFeeUsd)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E6E4EE] text-base font-bold text-[#15111E]">
              <span>{t.cart.estimatedTotal}</span>
              <span dir="ltr" className="font-mono tabular-nums">
                {formatUsd(totalUsd)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[#5A546B]">
              <span>
                {t.cart.ilsEstimate} ({selectedCountry.currencyCode})
              </span>
              <span dir="ltr" className="font-mono tabular-nums font-semibold">
                ≈ {selectedCountry.currencyCode !== 'USD' ? localTotal.formatted : formatIls(totalUsd * settings.usdToIlsRate)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/checkout')}
            className="w-full h-11 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>{t.cart.continueCheckout}</span>
            <ArrowLeft className="w-4 h-4 ltr:rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
}
