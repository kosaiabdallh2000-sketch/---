import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Globe,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Tag,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { DEMO_COUPONS } from '../data/demoCatalog';
import { calculateOrderTotals, formatIls, formatUsd } from '../lib/commerce';
import {
  getBrandName,
  getCategoryName,
  getProductTitle,
} from '../lib/i18n';
import {
  findCountryByCode,
  formatConvertedPrice,
  getDefaultCountryForLocale,
  getLocalizedCountryName,
  resolveCountryShippingZone,
} from '../lib/worldCountries';
import {
  fetchApprovedReviews,
  submitProductReview,
  toggleWishlistInFirestore,
  validateCouponCode,
} from '../services/storefrontService';
import { useStore } from '../store/useStore';
import type { Coupon, ProductColorOption, ReviewRecord } from '../types/store';
import { EmptyState, PriceDisplay, StoreImage } from '../components/UiPrimitives';
import { CountrySelect } from '../components/CountrySelect';

export function ProductDetailPage({
  slug,
  onNavigate,
}: {
  slug: string;
  onNavigate: (path: string) => void;
}) {
  const { user, profile } = useAuth();
  const { lang, t, geo } = useLocale();
  const {
    products,
    variants,
    categories,
    brands,
    inventoryByVariant,
    zones,
    settings,
    exchangeRateMeta,
  } = useCatalog();
  const {
    addToCart,
    setCartOpen,
    wishlistIds,
    toggleWishlistLocal,
    appliedCouponCode,
    setAppliedCouponCode,
    pushToast,
  } = useStore();

  const product = products.find((p) => p.slug === slug || p.id === slug);
  const productVariants = useMemo(
    () => variants.filter((v) => v.productId === product?.id && v.isActive),
    [variants, product?.id]
  );

  // Build available colors and sizes from product metadata or variants
  const availableColors: ProductColorOption[] = useMemo(() => {
    if (product?.colors && product.colors.length > 0) return product.colors;
    const map = new Map<string, ProductColorOption>();
    for (const v of productVariants) {
      if (v.colorNameAr) {
        map.set(v.colorNameAr, {
          nameAr: v.colorNameAr,
          hex: v.colorHex || '#5B148C',
        });
      }
    }
    return Array.from(map.values());
  }, [product?.colors, productVariants]);

  const availableSizes: string[] = useMemo(() => {
    if (product?.sizes && product.sizes.length > 0) return product.sizes;
    const set = new Set<string>();
    for (const v of productVariants) {
      if (v.sizeLabel) set.add(v.sizeLabel);
    }
    return Array.from(set);
  }, [product?.sizes, productVariants]);

  const defaultCountry = useMemo(
    () => getDefaultCountryForLocale(geo?.countryCode, lang),
    [geo?.countryCode, lang]
  );

  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(defaultCountry.code);
  const [countryTouched, setCountryTouched] = useState(false);
  const [couponInput, setCouponInput] = useState<string>(appliedCouponCode || '');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Initialize or reset color and size when product changes without wiping user choice on catalog refresh
  useEffect(() => {
    setSelectedColor(availableColors[0]?.nameAr || '');
    setSelectedSize(availableSizes[0] || '');
    setQuantity(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  useEffect(() => {
    if (availableColors.length > 0 && !availableColors.some((c) => c.nameAr === selectedColor)) {
      setSelectedColor(availableColors[0].nameAr);
    }
    if (availableSizes.length > 0 && !availableSizes.includes(selectedSize)) {
      setSelectedSize(availableSizes[0]);
    }
  }, [availableColors, availableSizes, selectedColor, selectedSize]);

  useEffect(() => {
    if (!countryTouched && geo?.countryCode) {
      const match = findCountryByCode(geo.countryCode);
      if (match) setSelectedCountryCode(match.code);
    }
  }, [countryTouched, geo?.countryCode]);

  useEffect(() => {
    if (appliedCouponCode && !appliedCoupon) {
      const localDemo = DEMO_COUPONS.find(
        (c) => c.code === appliedCouponCode.toUpperCase()
      );
      validateCouponCode(appliedCouponCode)
        .then((cp) => {
          if (cp) setAppliedCoupon(cp);
          else if (localDemo) setAppliedCoupon(localDemo);
        })
        .catch(() => {
          if (localDemo) setAppliedCoupon(localDemo);
        });
    }
  }, [appliedCouponCode, appliedCoupon]);

  const activeVariant = useMemo(() => {
    if (productVariants.length === 0) return undefined;
    const exact = productVariants.find(
      (v) =>
        (!selectedColor || v.colorNameAr === selectedColor) &&
        (!selectedSize || v.sizeLabel === selectedSize)
    );
    if (exact) return exact;
    const byColor = productVariants.find(
      (v) => selectedColor && v.colorNameAr === selectedColor
    );
    return byColor || productVariants[0];
  }, [productVariants, selectedColor, selectedSize]);

  useEffect(() => {
    if (product?.id) {
      fetchApprovedReviews(product.id).then(setReviews).catch(() => {});
    }
  }, [product?.id]);

  const selectedCountry = useMemo(
    () => findCountryByCode(selectedCountryCode) || defaultCountry,
    [selectedCountryCode, defaultCountry]
  );

  const shippingResolved = useMemo(
    () => resolveCountryShippingZone(selectedCountry, zones, lang, 'standard'),
    [selectedCountry, zones, lang]
  );

  const selectedZone = shippingResolved.effectiveZone;
  const activeUnitPrice = activeVariant?.priceUsd || product?.minPriceUsd || 0;

  const previewTotals = useMemo(
    () =>
      calculateOrderTotals({
        items: [{ unitPriceUsd: activeUnitPrice, quantity }],
        coupon: appliedCoupon,
        zone: selectedZone,
        usdToIlsRate: settings.usdToIlsRate,
      }),
    [activeUnitPrice, quantity, appliedCoupon, selectedZone, settings.usdToIlsRate]
  );

  const localTotal = useMemo(
    () =>
      formatConvertedPrice(
        previewTotals.grandTotalUsd,
        selectedCountry.currencyCode,
        exchangeRateMeta.rates,
        settings.usdToIlsRate
      ),
    [previewTotals.grandTotalUsd, selectedCountry.currencyCode, exchangeRateMeta.rates, settings.usdToIlsRate]
  );

  const localShipping = useMemo(
    () =>
      formatConvertedPrice(
        previewTotals.shippingFeeUsd,
        selectedCountry.currencyCode,
        exchangeRateMeta.rates,
        settings.usdToIlsRate
      ),
    [previewTotals.shippingFeeUsd, selectedCountry.currencyCode, exchangeRateMeta.rates, settings.usdToIlsRate]
  );

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title={t.product.notFoundTitle}
          description={t.product.notFoundDesc}
          actionLabel={t.product.backToProducts}
          onAction={() => onNavigate('/products')}
        />
      </div>
    );
  }

  const productTitle = getProductTitle(product, lang);
  const category = categories.find((c) => c.id === product.categoryId);
  const brand = brands.find((b) => b.id === product.brandId);
  const inv = activeVariant ? inventoryByVariant[activeVariant.id] : undefined;
  const maxStock = inv ? inv.qtyOnHand : product.totalStock;
  const isAvailable = product.inStock && maxStock > 0;
  const isWishlisted = wishlistIds.includes(product.id);

  const isCombinationAvailable = (colorName: string, sizeLabel: string) => {
    if (productVariants.length === 0) return isAvailable;
    const match = productVariants.find(
      (v) =>
        (!colorName || v.colorNameAr === colorName) &&
        (!sizeLabel || v.sizeLabel === sizeLabel)
    );
    if (!match) return true;
    const vInv = inventoryByVariant[match.id];
    return vInv ? vInv.qtyOnHand > 0 : true;
  };

  const handleApplyCoupon = async (rawCode?: string) => {
    const code = (rawCode ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponInput(code);

    let found = await validateCouponCode(code);
    if (!found) {
      found = DEMO_COUPONS.find((c) => c.code === code) || null;
    }
    if (!found) {
      pushToast('error', lang === 'ar' ? 'كود الخصم غير موجود أو غير فعال.' : 'Promo code not found or inactive.');
      return;
    }

    const testTotals = calculateOrderTotals({
      items: [{ unitPriceUsd: activeUnitPrice, quantity }],
      coupon: found,
      zone: selectedZone,
      usdToIlsRate: settings.usdToIlsRate,
    });

    setAppliedCoupon(found);
    setAppliedCouponCode(found.code);
    if (testTotals.couponError) {
      pushToast('info', `${found.code}: ${testTotals.couponError}`);
    } else {
      pushToast('success', lang === 'ar' ? `تم تطبيق كود الخصم ${found.code} بنجاح!` : `Promo code ${found.code} applied!`);
    }
  };

  const handleAdd = (goCheckout = false) => {
    if (!activeVariant || !isAvailable) {
      pushToast('error', t.product.unavailableToast);
      return;
    }
    addToCart({
      productId: product.id,
      variantId: activeVariant.id,
      sku: activeVariant.sku,
      titleAr: product.titleAr,
      variantTitleAr: activeVariant.titleAr,
      priceUsd: activeVariant.priceUsd,
      imageUrl: activeVariant.imageUrl || product.images[0]?.url || '',
      quantity: Math.min(quantity, maxStock),
    });
    if (goCheckout) {
      onNavigate('/checkout');
    } else {
      setCartOpen(true);
      pushToast('success', t.product.addedToast);
    }
  };

  const handleWishlist = async () => {
    const added = toggleWishlistLocal(product.id);
    if (user) {
      await toggleWishlistInFirestore(user.uid, product.id, added).catch(() => {});
    }
    pushToast('info', added ? t.product.wishlistAdded : t.product.wishlistRemoved);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      pushToast('error', lang === 'ar' ? 'يرجى تسجيل الدخول بحساب مؤكد البريد لإضافة تقييم.' : 'Please sign in with a verified email to post a review.');
      return;
    }
    if (comment.trim().length < 3) {
      pushToast('error', lang === 'ar' ? 'يرجى كتابة تعليق لا يقل عن 3 أحرف.' : 'Please enter at least 3 characters.');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitProductReview({
        userId: user.uid,
        authorName: profile?.fullName || user.displayName || t.brandName,
        productId: product.id,
        rating,
        comment,
      });
      setComment('');
      const updated = await fetchApprovedReviews(product.id);
      setReviews(updated);
      pushToast('success', lang === 'ar' ? 'شكراً لك! تم نشر تقييمك بنجاح.' : 'Thank you! Review submitted.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#5A546B]">
        <button
          type="button"
          onClick={() => onNavigate('/products')}
          className="inline-flex items-center gap-1 hover:text-[#5B148C]"
        >
          <ArrowRight className="w-3.5 h-3.5 ltr:rotate-180" />
          <span>{t.product.breadcrumbProducts}</span>
        </button>
        <span>/</span>
        <span>{getCategoryName(category, lang, t.nav.categories)}</span>
        <span>/</span>
        <span className="text-[#15111E] font-medium truncate">{productTitle}</span>
      </div>

      {/* Main Product Showcase & Interactive Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left / Start Visual Gallery + Delivery Summary */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white border border-[#E6E4EE] rounded-xl overflow-hidden">
            <StoreImage
              src={activeVariant?.imageUrl || product.images[0]?.url}
              alt={productTitle}
              aspectClass="aspect-[4/3]"
            />
          </div>

          {/* Delivery Estimator Card */}
          <div className="bg-white border border-[#E6E4EE] rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#5B148C]" />
                <h2 className="text-sm font-bold text-[#15111E]">
                  {t.product.deliveryTitle}
                </h2>
              </div>
              <span className="text-xs font-mono font-semibold text-[#5B148C]">
                {shippingResolved.estimatedDays}
              </span>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg bg-[#F3F2F7] border border-[#E6E4EE] px-3 py-2.5 text-xs text-[#15111E] leading-relaxed">
              <Truck className="w-4 h-4 text-[#5B148C] shrink-0 mt-0.5" />
              <p>{t.product.shippingNotice}</p>
            </div>

            <div>
              <label className="block text-xs text-[#5A546B] mb-1.5">
                {t.product.deliverySelectLabel}
              </label>
              <CountrySelect
                valueCode={selectedCountry.code}
                onChange={(c) => {
                  setCountryTouched(true);
                  setSelectedCountryCode(c.code);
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-[#FAFAFC] border border-[#E6E4EE] rounded-lg p-3">
              <div className="space-y-0.5">
                <span className="text-[#5A546B]">{t.product.deliveryCostLabel}</span>
                <p className="font-mono tabular-nums font-bold text-[#15111E]">
                  {previewTotals.shippingFeeUsd === 0
                    ? t.product.freeShipping
                    : selectedCountry.currencyCode !== 'USD'
                      ? `${formatUsd(previewTotals.shippingFeeUsd)} (≈ ${localShipping.formatted})`
                      : formatUsd(previewTotals.shippingFeeUsd)}
                </p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[#5A546B]">{t.product.deliveryPolicyLabel}</span>
                <p className="font-medium text-[#15111E]">
                  {selectedZone.freeShippingThresholdUsd
                    ? `${t.product.freeAbove} ${formatUsd(selectedZone.freeShippingThresholdUsd)}`
                    : t.product.codOrBank}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right / End Product Attributes, Colors, Sizes, Coupons & CTA */}
        <div className="lg:col-span-6 bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A546B]">
              <span>{getBrandName(brand, lang, t.brandName)}</span>
              <span>·</span>
              <span>{getCategoryName(category, lang)}</span>
              {activeVariant && (
                <>
                  <span>·</span>
                  <span className="font-mono">SKU: {activeVariant.sku}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#15111E]">
              {productTitle}
            </h1>
            <div className="flex items-center gap-2 text-xs text-[#5A546B]">
              <Star className="w-4 h-4 fill-[#EA580C] text-[#EA580C]" />
              <span className="font-mono tabular-nums font-semibold text-[#15111E]">
                {product.ratingAvg.toFixed(1)}
              </span>
              <span>({product.ratingCount} {t.product.reviewsRatingWord})</span>
            </div>
          </div>

          <div className="py-3 border-y border-[#E6E4EE]">
            <PriceDisplay
              priceUsd={activeUnitPrice}
              compareAtPriceUsd={
                activeVariant?.compareAtPriceUsd ?? product.compareAtPriceUsd
              }
              usdToIlsRate={settings.usdToIlsRate}
              showIls
              size="lg"
            />
          </div>

          <p className="text-sm text-[#5A546B] leading-relaxed">
            {lang === 'ar' ? product.descriptionAr : product.shortDescAr || product.descriptionAr}
          </p>

          {/* 1. COLORS */}
          {availableColors.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#15111E]">{t.product.colorsAvailable}</span>
                <span className="text-[#5B148C] font-semibold">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {availableColors.map((color) => {
                  const selected = color.nameAr === selectedColor;
                  return (
                    <button
                      key={color.nameAr}
                      type="button"
                      onClick={() => {
                        setSelectedColor(color.nameAr);
                        setQuantity(1);
                      }}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold transition-all ${
                        selected
                          ? 'border-[#5B148C] bg-[#5B148C]/[0.06] text-[#15111E] ring-1 ring-[#5B148C]'
                          : 'border-[#E6E4EE] bg-white text-[#5A546B] hover:border-[#5B148C]/40'
                      }`}
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 20 20" aria-hidden="true">
                        <circle
                          cx="10"
                          cy="10"
                          r="8.5"
                          fill={color.hex}
                          stroke="#CBD5E1"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <span>{color.nameAr}</span>
                      {selected && <Check className="w-3.5 h-3.5 text-[#5B148C]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. SIZES */}
          {availableSizes.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#15111E]">{t.product.sizesAvailable}</span>
                <span className="text-[#5B148C] font-semibold font-mono">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const selected = size === selectedSize;
                  const comboOk = isCombinationAvailable(selectedColor, size);
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!comboOk}
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                      }}
                      className={`min-w-[56px] px-3.5 py-2 rounded-lg border text-xs font-semibold font-mono transition-colors ${
                        selected
                          ? 'border-[#5B148C] bg-[#5B148C] text-white'
                          : 'border-[#E6E4EE] bg-white text-[#15111E] hover:bg-[#F3F2F7]'
                      } disabled:opacity-40 disabled:line-through`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stock & Quantity */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#15111E]">{t.product.quantity}</span>
              <div className="flex items-center border border-[#E6E4EE] rounded-lg">
                <button
                  type="button"
                  aria-label="-"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-[#F3F2F7]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-mono tabular-nums text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="+"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))}
                  className="w-9 h-9 flex items-center justify-center hover:bg-[#F3F2F7]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <span
              className={`text-xs font-semibold ${
                isAvailable ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {isAvailable ? `${t.product.inStockCount} (${maxStock})` : t.product.outOfStock}
            </span>
          </div>

          {/* 3. COUPON / DISCOUNT CODE */}
          <div className="bg-[#FAFAFC] border border-[#E6E4EE] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#15111E]">
                <Tag className="w-3.5 h-3.5 text-[#5B148C]" />
                <span>{t.product.couponSectionTitle}</span>
              </div>
              {appliedCoupon && (
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setAppliedCouponCode(null);
                    setCouponInput('');
                  }}
                  className="text-[11px] font-semibold text-red-700 hover:underline"
                >
                  {t.product.removeCode}
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <input
                dir="ltr"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder={t.product.couponPlaceholder}
                className="flex-1 h-9 px-3 rounded-lg border border-[#E6E4EE] bg-white text-xs font-mono uppercase text-start"
              />
              <button
                type="button"
                onClick={() => handleApplyCoupon()}
                className="px-4 h-9 rounded-lg bg-[#15111E] hover:bg-[#5B148C] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {t.product.apply}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-[#5A546B]">{t.product.availableCodes}</span>
              {DEMO_COUPONS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleApplyCoupon(c.code)}
                  className={`px-2.5 py-1 rounded border font-mono font-semibold transition-colors ${
                    appliedCoupon?.code === c.code
                      ? 'border-[#5B148C] bg-[#5B148C] text-white'
                      : 'border-[#E6E4EE] bg-white text-[#5B148C] hover:border-[#5B148C]'
                  }`}
                >
                  {c.code} ({c.type === 'percent' ? `${c.value}%` : `$${c.value}`})
                </button>
              ))}
            </div>

            {appliedCoupon && previewTotals.couponError && (
              <p className="text-xs text-amber-800 font-medium">
                {previewTotals.couponError}
              </p>
            )}

            <div className="pt-2 border-t border-[#E6E4EE] space-y-1 text-xs">
              <div className="flex justify-between text-[#5A546B]">
                <span>{t.product.itemsSubtotal} ({quantity})</span>
                <span dir="ltr" className="font-mono tabular-nums">
                  {formatUsd(previewTotals.subtotalUsd)}
                </span>
              </div>
              {previewTotals.discountUsd > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>{t.product.codeDiscount} ({appliedCoupon?.code})</span>
                  <span dir="ltr" className="font-mono tabular-nums">
                    -{formatUsd(previewTotals.discountUsd)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-[#5A546B]">
                <span>{t.product.shippingLabel} ({getLocalizedCountryName(selectedCountry, lang)})</span>
                <span dir="ltr" className="font-mono tabular-nums">
                  {previewTotals.shippingFeeUsd === 0
                    ? t.product.freeShipping
                    : formatUsd(previewTotals.shippingFeeUsd)}
                </span>
              </div>
              <div className="flex justify-between font-bold text-[#15111E] pt-1">
                <span>{t.product.estimatedTotal}</span>
                <span dir="ltr" className="font-mono tabular-nums">
                  {formatUsd(previewTotals.grandTotalUsd)} (≈{' '}
                  {selectedCountry.currencyCode !== 'USD'
                    ? localTotal.formatted
                    : formatIls(previewTotals.estimatedTotalIls)})
                </span>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => handleAdd(false)}
              className="flex-1 min-w-[160px] h-11 px-5 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] disabled:opacity-45 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.product.addToCart}</span>
            </button>
            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => handleAdd(true)}
              className="flex-1 min-w-[140px] h-11 px-5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-45 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {t.product.buyNow}
            </button>
            <button
              type="button"
              aria-label={t.nav.wishlist}
              onClick={handleWishlist}
              className="w-11 h-11 rounded-lg border border-[#E6E4EE] flex items-center justify-center hover:bg-[#F3F2F7]"
            >
              <Heart
                className={`w-5 h-5 ${
                  isWishlisted ? 'fill-[#EA580C] text-[#EA580C]' : 'text-[#5A546B]'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#E6E4EE]">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#15111E]">
            {t.product.reviewsTitle} ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#5A546B] bg-white border border-[#E6E4EE] rounded-xl p-6">
              {t.product.noReviews}
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white border border-[#E6E4EE] rounded-xl p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#15111E]">{rev.authorName}</span>
                    <span className="font-mono text-[#EA580C]">★ {rev.rating}/5</span>
                  </div>
                  <p className="text-sm text-[#5A546B]">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-[#15111E]">{t.product.addReviewTitle}</h3>
            <div>
              <label className="block text-xs font-semibold text-[#15111E] mb-1">
                {t.product.ratingLabel}
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
              >
                <option value={5}>5 ★</option>
                <option value={4}>4 ★</option>
                <option value={3}>3 ★</option>
                <option value={2}>2 ★</option>
                <option value={1}>1 ★</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#15111E] mb-1">
                {t.product.commentLabel}
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t.product.commentPlaceholder}
                className="w-full p-3 rounded-lg border border-[#E6E4EE] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full h-10 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold disabled:opacity-50"
            >
              {submittingReview ? t.product.publishing : t.product.publishReview}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
