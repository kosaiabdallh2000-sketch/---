import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Coins,
  Lock,
  Plane,
  Tag,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import {
  calculateOrderTotals,
  calculateShippingFee,
  formatIls,
  formatUsd,
  isValidPalestinianOrIntlPhone,
} from '../lib/commerce';
import { getProductTitle } from '../lib/i18n';
import {
  WORLD_COUNTRIES,
  findCountryByCode,
  formatConvertedPrice,
  getDefaultCountryForLocale,
  getLocalizedCountryName,
  getUniqueDialCodeOptions,
  resolveCountryShippingZone,
  type WorldCountry,
} from '../lib/worldCountries';
import {
  CUSTOM_CITY_SENTINEL,
  getCitiesForCountry,
} from '../lib/worldCities';
import { getCryptoWalletById } from '../lib/cryptoWallets';
import {
  fetchMyAddresses,
  placeOrderTransactional,
  validateCouponCode,
} from '../services/storefrontService';
import { useStore } from '../store/useStore';
import type {
  Coupon,
  CryptoNetworkId,
  PaymentMethod,
  ShippingOptionSpeed,
  UserAddress,
} from '../types/store';
import { DEMO_COUPONS } from '../data/demoCatalog';
import { GoogleLogo } from './AuthPages';
import { EmptyState } from '../components/UiPrimitives';
import { CountrySelect } from '../components/CountrySelect';
import { CryptoPaymentPanel } from '../components/CryptoPaymentPanel';

export function CheckoutPage({
  onNavigate,
  onOrderCreated,
}: {
  onNavigate: (path: string) => void;
  onOrderCreated: (summary: {
    orderNumber: string;
    trackingCode: string;
    phoneLast4: string;
    grandTotalUsd: number;
    estimatedTotalIls: number;
    zoneNameAr: string;
  }) => void;
}) {
  const { user, profile, loginWithGoogle } = useAuth();
  const {
    products,
    zones,
    settings,
    exchangeRateMeta,
    isUsingDemoCatalog,
    refreshCatalog,
  } = useCatalog();
  const { lang, t, geo } = useLocale();
  const { cart, appliedCouponCode, setAppliedCouponCode, clearCart, pushToast } = useStore();

  const defaultCountry = useMemo(
    () => getDefaultCountryForLocale(geo?.countryCode, lang),
    [geo?.countryCode, lang]
  );

  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [email, setEmail] = useState(profile?.email || '');

  const [countryCode, setCountryCode] = useState<string>(defaultCountry.code);
  const [countryTouched, setCountryTouched] = useState(false);

  const [dialCode, setDialCode] = useState<string>(defaultCountry.dialCode);
  const [phoneInput, setPhoneInput] = useState<string>('');

  const [shippingOption, setShippingOption] = useState<ShippingOptionSpeed>('standard');
  const [selectedCityOption, setSelectedCityOption] = useState<string>('');
  const [customCity, setCustomCity] = useState<string>('');
  const [areaOrVillage, setAreaOrVillage] = useState('');
  const [landmark, setLandmark] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('crypto');
  const [cryptoNetwork, setCryptoNetwork] = useState<CryptoNetworkId>('USDT_TRC20');
  const [transactionHash, setTransactionHash] = useState('');
  const [paymentProofName, setPaymentProofName] = useState<string | null>(null);
  const [paymentProofDataUrl, setPaymentProofDataUrl] = useState<string | null>(null);
  const [paymentReference, setPaymentReference] = useState('');

  const [couponInput, setCouponInput] = useState(appliedCouponCode || '');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(
    () => `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );

  const dialOptions = useMemo(() => getUniqueDialCodeOptions(), []);
  const appliedProfileUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (!countryTouched && geo?.countryCode) {
      const geoMatch = findCountryByCode(geo.countryCode);
      if (geoMatch) {
        setCountryCode(geoMatch.code);
        setDialCode(geoMatch.dialCode);
      }
    }
  }, [geo?.countryCode, countryTouched]);

  const selectedCountry = useMemo(
    () => findCountryByCode(countryCode) || defaultCountry,
    [countryCode, defaultCountry]
  );

  const availableCities = useMemo(
    () => getCitiesForCountry(selectedCountry.code, lang),
    [selectedCountry.code, lang]
  );

  useEffect(() => {
    if (availableCities.length === 0) {
      setSelectedCityOption(CUSTOM_CITY_SENTINEL);
      return;
    }
    setSelectedCityOption((prev) => {
      if (prev === CUSTOM_CITY_SENTINEL) return prev;
      if (availableCities.some((c) => c.value === prev)) return prev;
      return availableCities[0].value;
    });
  }, [availableCities]);

  useEffect(() => {
    if (profile && appliedProfileUidRef.current !== profile.uid) {
      appliedProfileUidRef.current = profile.uid;
      setFullName((v) => v || profile.fullName);
      setEmail((v) => v || profile.email);
      if (profile.phone && !phoneInput) {
        const clean = profile.phone.trim();
        const matchingDial = dialOptions.find((d) => clean.startsWith(d.dialCode));
        if (matchingDial) {
          setDialCode(matchingDial.dialCode);
          setPhoneInput(clean.slice(matchingDial.dialCode.length).trim());
        } else {
          setPhoneInput(clean);
        }
      }
    }
  }, [profile, dialOptions, phoneInput]);

  useEffect(() => {
    if (user) {
      fetchMyAddresses(user.uid).then(setSavedAddresses).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (appliedCouponCode && !appliedCoupon) {
      const demoMatch = isUsingDemoCatalog
        ? DEMO_COUPONS.find((c) => c.code === appliedCouponCode.toUpperCase()) || null
        : null;
      validateCouponCode(appliedCouponCode)
        .then((cp) => {
          if (cp) setAppliedCoupon(cp);
          else if (demoMatch) setAppliedCoupon(demoMatch);
        })
        .catch(() => {
          if (demoMatch) setAppliedCoupon(demoMatch);
        });
    }
  }, [appliedCouponCode, appliedCoupon, isUsingDemoCatalog]);

  const shippingResolved = useMemo(
    () => resolveCountryShippingZone(selectedCountry, zones, lang, shippingOption),
    [selectedCountry, zones, lang, shippingOption]
  );

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        items: cart.map((c) => ({ unitPriceUsd: c.priceUsd, quantity: c.quantity })),
        coupon: appliedCoupon,
        zone: shippingResolved.effectiveZone,
        usdToIlsRate: settings.usdToIlsRate,
        shippingOption,
      }),
    [cart, appliedCoupon, shippingResolved.effectiveZone, settings.usdToIlsRate, shippingOption]
  );

  const standardFeeUsd = useMemo(
    () =>
      calculateShippingFee(
        Math.max(0, totals.subtotalUsd - totals.discountUsd),
        shippingResolved.effectiveZone,
        'standard'
      ),
    [totals.subtotalUsd, totals.discountUsd, shippingResolved.effectiveZone]
  );

  const expressFeeUsd = useMemo(
    () =>
      calculateShippingFee(
        Math.max(0, totals.subtotalUsd - totals.discountUsd),
        shippingResolved.effectiveZone,
        'express'
      ),
    [totals.subtotalUsd, totals.discountUsd, shippingResolved.effectiveZone]
  );

  const destCurrency = selectedCountry.currencyCode || 'USD';
  const showLocalCurrency = destCurrency !== 'USD';

  const localTotal = useMemo(
    () =>
      formatConvertedPrice(
        totals.grandTotalUsd,
        destCurrency,
        exchangeRateMeta.rates,
        settings.usdToIlsRate
      ),
    [totals.grandTotalUsd, destCurrency, exchangeRateMeta.rates, settings.usdToIlsRate]
  );

  const localShipping = useMemo(
    () =>
      formatConvertedPrice(
        totals.shippingFeeUsd,
        destCurrency,
        exchangeRateMeta.rates,
        settings.usdToIlsRate
      ),
    [totals.shippingFeeUsd, destCurrency, exchangeRateMeta.rates, settings.usdToIlsRate]
  );

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title={t.checkout.emptyCartTitle}
          description={t.checkout.emptyCartDesc}
          actionLabel={t.cart.browseProducts}
          onAction={() => onNavigate('/products')}
        />
      </div>
    );
  }

  const handleCountryChange = (nextCountry: WorldCountry) => {
    setCountryTouched(true);
    setCountryCode(nextCountry.code);
    setDialCode(nextCountry.dialCode);
    const nextCities = getCitiesForCountry(nextCountry.code, lang);
    setSelectedCityOption(nextCities[0]?.value || CUSTOM_CITY_SENTINEL);
    setCustomCity('');
  };

  const applySavedAddress = (addr: UserAddress) => {
    setAreaOrVillage(addr.areaOrVillage);
    setLandmark(addr.landmark);

    const rawCity = addr.city.trim();
    const dashIndex = rawCity.indexOf(' - ');
    const prefixPart = dashIndex > 0 ? rawCity.slice(0, dashIndex).trim() : '';
    const cleanCity = dashIndex > 0 ? rawCity.slice(dashIndex + 3).trim() : rawCity;

    let matchedCountry = addr.zoneId.startsWith('zone_country_')
      ? findCountryByCode(addr.zoneId.replace('zone_country_', ''))
      : undefined;

    if (!matchedCountry && prefixPart) {
      const lowerPrefix = prefixPart.toLowerCase();
      matchedCountry = WORLD_COUNTRIES.find(
        (c) =>
          c.nameAr.toLowerCase() === lowerPrefix ||
          c.nameEn.toLowerCase() === lowerPrefix ||
          c.code.toLowerCase() === lowerPrefix
      );
    }

    if (matchedCountry) {
      setCountryTouched(true);
      setCountryCode(matchedCountry.code);
      setDialCode(matchedCountry.dialCode);
    }

    const cleanPhone = addr.phone.trim();
    const sortedDialOptions = [...dialOptions].sort(
      (a, b) => b.dialCode.length - a.dialCode.length
    );
    const matchedDial = sortedDialOptions.find((d) => cleanPhone.startsWith(d.dialCode));
    if (matchedDial) {
      setDialCode(matchedDial.dialCode);
      setPhoneInput(cleanPhone.slice(matchedDial.dialCode.length).trim());
    } else {
      setPhoneInput(cleanPhone);
    }

    const targetCountryCode = matchedCountry?.code || selectedCountry.code;
    const cityList = getCitiesForCountry(targetCountryCode, lang);
    const exact = cityList.find(
      (c) => c.value === cleanCity || c.ar === cleanCity || c.en === cleanCity
    );
    if (exact) {
      setSelectedCityOption(exact.value);
      setCustomCity('');
    } else {
      setSelectedCityOption(CUSTOM_CITY_SENTINEL);
      setCustomCity(cleanCity);
    }
  };

  const resolvedCity =
    selectedCityOption === CUSTOM_CITY_SENTINEL ? customCity.trim() : selectedCityOption.trim();

  const buildNormalizedPhone = (): string => {
    const raw = phoneInput.trim().replace(/[\s\-()]/g, '');
    if (raw.startsWith('+')) return raw;
    if (raw.startsWith('00')) return `+${raw.slice(2)}`;
    const withoutLeadingZeros = raw.replace(/^0+/, '');
    return `${dialCode}${withoutLeadingZeros}`;
  };

  const handleApplyCoupon = async () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) return;
    let coupon = await validateCouponCode(clean);
    if (!coupon && isUsingDemoCatalog) {
      coupon = DEMO_COUPONS.find((c) => c.code === clean) || null;
    }
    if (!coupon) {
      pushToast(
        'error',
        lang === 'ar'
          ? 'كود الخصم غير موجود أو منتهي الصلاحية.'
          : 'Invalid or expired promo code.'
      );
      return;
    }
    const testTotals = calculateOrderTotals({
      items: cart.map((c) => ({ unitPriceUsd: c.priceUsd, quantity: c.quantity })),
      coupon,
      zone: shippingResolved.effectiveZone,
      usdToIlsRate: settings.usdToIlsRate,
      shippingOption,
    });
    if (testTotals.couponError) {
      pushToast('error', testTotals.couponError);
      return;
    }
    setAppliedCoupon(coupon);
    setAppliedCouponCode(coupon.code);
    pushToast('success', `${coupon.code}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      pushToast(
        'error',
        lang === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.'
      );
      return;
    }

    const fullPhone = buildNormalizedPhone();
    if (!isValidPalestinianOrIntlPhone(fullPhone)) {
      pushToast(
        'error',
        lang === 'ar'
          ? 'يرجى إدخال رقم هاتف دولي صحيح مع مفتاح الدولة (مثال: +966501234567).'
          : 'Please enter a valid international phone number.'
      );
      return;
    }

    if (
      resolvedCity.length < 2 ||
      areaOrVillage.trim().length < 2 ||
      landmark.trim().length < 2
    ) {
      pushToast(
        'error',
        lang === 'ar'
          ? 'يرجى اختيار الدولة والمدينة وإدخال تفاصيل العنوان وأقرب معلم.'
          : 'Please complete country, city, street address, and landmark fields.'
      );
      return;
    }

    if (paymentMethod === 'crypto' && transactionHash.trim().length < 6) {
      pushToast(
        'error',
        lang === 'ar'
          ? 'يرجى إدخال رقم المعاملة (Transaction Hash) لإرسال الطلب للمراجعة.'
          : 'Please enter the Transaction Hash to submit your order for verification.'
      );
      return;
    }

    if (paymentMethod === 'bank_transfer' && paymentReference.trim().length < 3) {
      pushToast(
        'error',
        lang === 'ar'
          ? 'يرجى إدخال رقم مرجع التحويل أو اسم الحساب المحوّل.'
          : 'Please enter the bank transfer reference.'
      );
      return;
    }

    const selectedWallet = getCryptoWalletById(cryptoNetwork);

    setSubmitting(true);
    try {
      const res = await placeOrderTransactional({
        user,
        fullName,
        email: email.trim() || 'guest@eileen.store',
        phone: fullPhone,
        zoneId: shippingResolved.firestoreZoneId,
        countryCode: selectedCountry.code,
        countryNameAr: selectedCountry.nameAr,
        shippingOption,
        city: resolvedCity,
        areaOrVillage,
        landmark,
        paymentMethod,
        paymentReference: paymentMethod === 'bank_transfer' ? paymentReference : undefined,
        cryptoNetwork: paymentMethod === 'crypto' ? selectedWallet.id : undefined,
        cryptoWalletAddress: paymentMethod === 'crypto' ? selectedWallet.address : undefined,
        transactionHash: paymentMethod === 'crypto' ? transactionHash.trim() : undefined,
        paymentProofName: paymentMethod === 'crypto' ? paymentProofName : null,
        paymentProofDataUrl: paymentMethod === 'crypto' ? paymentProofDataUrl : null,
        couponCode: appliedCoupon?.code,
        cartItems: cart,
        idempotencyKey,
        liveUsdToIlsRate: settings.usdToIlsRate,
      });
      clearCart();
      await refreshCatalog();
      pushToast('success', `${res.orderNumber}`);
      onOrderCreated(res);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#15111E]">
            {t.checkout.title}
          </h1>
          <p className="text-sm text-[#5A546B] mt-1">
            {user
              ? `${t.checkout.loggedInAs} ${profile?.fullName || user.email}`
              : t.checkout.guestSubtitle}
          </p>
        </div>
        {!user && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={async () => {
                try {
                  await loginWithGoogle();
                } catch (err) {
                  pushToast(
                    'error',
                    err instanceof Error ? err.message : 'Google sign-in failed.'
                  );
                }
              }}
              className="inline-flex items-center gap-2 px-3.5 h-9 rounded-lg border border-[#D4D0E2] bg-white hover:bg-[#FAFAFC] text-xs font-semibold text-[#15111E] transition-colors whitespace-nowrap"
            >
              <GoogleLogo className="w-4 h-4 shrink-0" />
              <span>{t.checkout.quickGoogle}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="text-xs font-semibold text-[#5B148C] hover:underline"
            >
              {t.checkout.loginOrRegister}
            </button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Saved Addresses Quick Fill */}
          {savedAddresses.length > 0 && (
            <div className="bg-white border border-[#E6E4EE] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#15111E]">{t.checkout.savedAddresses}</h2>
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => applySavedAddress(addr)}
                    className="px-3.5 py-2 rounded-lg border border-[#E6E4EE] hover:border-[#5B148C] text-xs font-medium text-start"
                  >
                    <span className="font-bold text-[#15111E]">{addr.label}</span>
                    <span className="text-[#5A546B] mx-1">·</span>
                    <span className="text-[#5A546B]">{addr.city}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customer & Global Shipping Destination */}
          <div className="bg-white border border-[#E6E4EE] rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#15111E]">
              {t.checkout.recipientSection}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#15111E] mb-1">
                  {t.checkout.fullName}
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#15111E] mb-1">
                  {t.checkout.email}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-start"
                />
              </div>
            </div>

            {/* International Phone with Auto-Synced Dial Code */}
            <div>
              <label className="block text-xs font-semibold text-[#15111E] mb-1">
                {t.checkout.phone}
              </label>
              <div className="flex gap-2" dir="ltr">
                <select
                  aria-label={t.checkout.dialCodeLabel}
                  value={dialCode}
                  onChange={(e) => setDialCode(e.target.value)}
                  className="w-32 sm:w-36 h-10 px-2 rounded-lg border border-[#E6E4EE] bg-[#FAFAFC] text-xs font-mono shrink-0"
                >
                  {dialOptions.map((opt) => (
                    <option key={opt.dialCode} value={opt.dialCode}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="tel"
                  dir="ltr"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="501234567"
                  className="flex-1 min-w-0 h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm font-mono text-start"
                />
              </div>
              <p className="text-[11px] text-[#5A546B] mt-1">{t.checkout.phoneHint}</p>
            </div>

            {/* Global Country + Dependent City Cascade */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#15111E] mb-1">
                  {t.checkout.countryLabel}
                </label>
                <CountrySelect
                  valueCode={selectedCountry.code}
                  onChange={handleCountryChange}
                  lang={lang}
                  searchPlaceholder={t.checkout.countrySearchPlaceholder}
                  arabGulfLabel={t.checkout.arabGulfGroup}
                  restWorldLabel={t.checkout.restWorldGroup}
                  renderCountryMeta={(c) => {
                    const r = resolveCountryShippingZone(c, zones, lang, 'standard');
                    const conv = formatConvertedPrice(
                      r.effectiveZone.feeUsd,
                      c.currencyCode,
                      exchangeRateMeta.rates,
                      settings.usdToIlsRate
                    );
                    return c.currencyCode !== 'USD'
                      ? `${formatUsd(r.effectiveZone.feeUsd)} (${conv.formatted})`
                      : formatUsd(r.effectiveZone.feeUsd);
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#15111E] mb-1">
                  {t.checkout.city}
                </label>
                <select
                  required
                  value={selectedCityOption}
                  onChange={(e) => setSelectedCityOption(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] bg-white text-sm"
                >
                  {availableCities.map((c) => (
                    <option key={c.value} value={c.value}>
                      {lang === 'ar' ? c.ar : c.en}
                    </option>
                  ))}
                  <option value={CUSTOM_CITY_SENTINEL}>{t.checkout.cityOtherOption}</option>
                </select>
              </div>
            </div>

            {selectedCityOption === CUSTOM_CITY_SENTINEL && (
              <div>
                <input
                  required
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder={t.checkout.cityCustomPlaceholder}
                  className="w-full h-10 px-3 rounded-lg border border-[#5B148C]/40 bg-[#FAFAFC] text-sm"
                />
              </div>
            )}

            {/* Shipping Speed Options (Standard vs Express) */}
            <div className="space-y-2 pt-1">
              <label className="block text-xs font-semibold text-[#15111E]">
                {t.checkout.shippingSpeedLabel}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setShippingOption('standard')}
                  className={`p-3.5 rounded-xl border text-start transition-colors space-y-1 ${
                    shippingOption === 'standard'
                      ? 'border-[#5B148C] bg-[#5B148C]/5 ring-1 ring-[#5B148C]/30'
                      : 'border-[#E6E4EE] bg-white hover:border-[#5B148C]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15111E]">
                      <Truck className="w-4 h-4 text-[#5B148C]" />
                      <span>{t.checkout.standardShipping}</span>
                    </span>
                    <span dir="ltr" className="font-mono text-xs font-bold text-[#5B148C]">
                      {standardFeeUsd === 0 ? t.product.freeShipping : formatUsd(standardFeeUsd)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5A546B]">
                    {shippingResolved.standardDays}
                    {showLocalCurrency && standardFeeUsd > 0
                      ? ` · ≈ ${formatConvertedPrice(standardFeeUsd, destCurrency, exchangeRateMeta.rates, settings.usdToIlsRate).formatted}`
                      : ''}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setShippingOption('express')}
                  className={`p-3.5 rounded-xl border text-start transition-colors space-y-1 ${
                    shippingOption === 'express'
                      ? 'border-[#EA580C] bg-[#EA580C]/5 ring-1 ring-[#EA580C]/30'
                      : 'border-[#E6E4EE] bg-white hover:border-[#EA580C]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15111E]">
                      <Plane className="w-4 h-4 text-[#EA580C]" />
                      <span>{t.checkout.expressShipping}</span>
                    </span>
                    <span dir="ltr" className="font-mono text-xs font-bold text-[#EA580C]">
                      {expressFeeUsd === 0 ? t.product.freeShipping : formatUsd(expressFeeUsd)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5A546B]">
                    {shippingResolved.expressDays}
                    {showLocalCurrency && expressFeeUsd > 0
                      ? ` · ≈ ${formatConvertedPrice(expressFeeUsd, destCurrency, exchangeRateMeta.rates, settings.usdToIlsRate).formatted}`
                      : ''}
                  </p>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#15111E] mb-1">
                  {t.checkout.area}
                </label>
                <input
                  required
                  value={areaOrVillage}
                  onChange={(e) => setAreaOrVillage(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#15111E] mb-1">
                  {t.checkout.landmark}
                </label>
                <input
                  required
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
                />
              </div>
            </div>
          </div>

          {/* Payment Method: Crypto Payment + International Bank Transfer (NO COD) */}
          <div className="bg-white border border-[#E6E4EE] rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#15111E]">
              {t.checkout.paymentTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('crypto')}
                className={`p-4 rounded-xl border text-start space-y-1 transition-colors ${
                  paymentMethod === 'crypto'
                    ? 'border-[#5B148C] bg-[#5B148C]/5 ring-1 ring-[#5B148C]/30'
                    : 'border-[#E6E4EE] bg-white hover:border-[#5B148C]/40'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[#15111E]">
                  <Coins className="w-4 h-4 text-[#EA580C]" />
                  <span>{t.checkout.cryptoPay}</span>
                </div>
                <p className="text-xs text-[#5A546B]">{t.checkout.cryptoDesc}</p>
              </button>

              {settings.bankTransferEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-4 rounded-xl border text-start space-y-1 transition-colors ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#5B148C] bg-[#5B148C]/5 ring-1 ring-[#5B148C]/30'
                      : 'border-[#E6E4EE] bg-white hover:border-[#5B148C]/40'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-[#15111E]">
                    <Building2 className="w-4 h-4 text-[#5B148C]" />
                    <span>{t.checkout.bankTransfer}</span>
                  </div>
                  <p className="text-xs text-[#5A546B]">{t.checkout.bankDesc}</p>
                </button>
              )}
            </div>

            {paymentMethod === 'crypto' && (
              <CryptoPaymentPanel
                selectedNetwork={cryptoNetwork}
                onSelectNetwork={setCryptoNetwork}
                transactionHash={transactionHash}
                onChangeTransactionHash={setTransactionHash}
                proofName={paymentProofName}
                proofDataUrl={paymentProofDataUrl}
                onChangeProof={(name, dataUrl) => {
                  setPaymentProofName(name);
                  setPaymentProofDataUrl(dataUrl);
                }}
                onErrorToast={(msg) => pushToast('error', msg)}
                amountUsdLabel={formatUsd(totals.grandTotalUsd)}
                localAmountLabel={showLocalCurrency ? localTotal.formatted : undefined}
                t={t}
                lang={lang}
              />
            )}

            {paymentMethod === 'bank_transfer' && (
              <div className="p-4 rounded-lg bg-[#F3F2F7] space-y-3 text-sm">
                <p className="text-[#15111E] leading-relaxed">{settings.bankDetailsAr}</p>
                <div>
                  <label className="block text-xs font-semibold text-[#15111E] mb-1">
                    {t.checkout.bankRefLabel}
                  </label>
                  <input
                    required
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="REF-983241"
                    className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] bg-white text-sm"
                  />
                </div>
                <p className="text-xs text-amber-900 font-medium">
                  {t.checkout.verificationNotice}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Summary Column */}
        <div className="lg:col-span-5 bg-white border border-[#E6E4EE] rounded-xl p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-[#15111E]">{t.cart.orderSummary}</h2>

          <div className="space-y-3 max-h-60 overflow-y-auto divide-y divide-[#E6E4EE]">
            {cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId);
              const title = prod ? getProductTitle(prod, lang) : item.titleAr;
              return (
                <div key={item.variantId} className="pt-3 first:pt-0 flex justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[#15111E] truncate">{title}</p>
                    <p className="text-xs text-[#5A546B]">
                      {item.variantTitleAr} × {item.quantity}
                    </p>
                  </div>
                  <span dir="ltr" className="font-mono tabular-nums font-semibold shrink-0">
                    {formatUsd(item.priceUsd * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Coupon Input */}
          <div className="pt-3 border-t border-[#E6E4EE] space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#15111E]">
              <Tag className="w-3.5 h-3.5 text-[#5B148C]" />
              <span>{t.checkout.couponCode}</span>
            </label>
            <div className="flex gap-2">
              <input
                dir="ltr"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="EILEEN10"
                className="flex-1 h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm uppercase font-mono text-start"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 h-10 rounded-lg border border-[#E6E4EE] bg-[#F3F2F7] hover:bg-[#E6E4EE] text-xs font-semibold whitespace-nowrap"
              >
                {t.product.apply}
              </button>
            </div>
            {appliedCoupon && (
              <div className="flex items-center justify-between text-xs text-emerald-700 font-medium">
                <span>{appliedCoupon.code}</span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setAppliedCouponCode(null);
                    setCouponInput('');
                  }}
                  className="underline"
                >
                  {t.cart.remove}
                </button>
              </div>
            )}
          </div>

          {/* Financials */}
          <div className="space-y-2 text-sm pt-3 border-t border-[#E6E4EE]">
            <div className="flex justify-between">
              <span className="text-[#5A546B]">{t.checkout.subtotal}</span>
              <span dir="ltr" className="font-mono tabular-nums">{formatUsd(totals.subtotalUsd)}</span>
            </div>
            {totals.discountUsd > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t.checkout.discount}</span>
                <span dir="ltr" className="font-mono tabular-nums">-{formatUsd(totals.discountUsd)}</span>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <span className="text-[#5A546B] text-xs sm:text-sm">
                {t.checkout.shipping} ({getLocalizedCountryName(selectedCountry, lang)} ·{' '}
                {shippingResolved.estimatedDays})
              </span>
              <span dir="ltr" className="font-mono tabular-nums shrink-0">
                {totals.shippingFeeUsd === 0
                  ? t.product.freeShipping
                  : showLocalCurrency
                    ? `${formatUsd(totals.shippingFeeUsd)} (≈ ${localShipping.formatted})`
                    : formatUsd(totals.shippingFeeUsd)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E6E4EE] text-lg font-bold text-[#15111E]">
              <span>{t.checkout.grandTotal}</span>
              <span dir="ltr" className="font-mono tabular-nums">{formatUsd(totals.grandTotalUsd)}</span>
            </div>
            {showLocalCurrency && destCurrency !== 'ILS' && (
              <div className="flex justify-between text-xs text-[#5B148C] bg-[#F8F6FC] border border-[#5B148C]/15 p-2.5 rounded-lg">
                <span>
                  {t.checkout.localGuide} ({destCurrency})
                </span>
                <span dir="ltr" className="font-mono tabular-nums font-bold">
                  ≈ {localTotal.formatted}
                </span>
              </div>
            )}
            <div className="flex justify-between text-xs text-[#5A546B] bg-[#F3F2F7] p-2.5 rounded-lg">
              <span>
                {t.checkout.ilsGuide} (1$ = {settings.usdToIlsRate} ₪)
              </span>
              <span className="font-mono tabular-nums font-bold text-[#15111E]">
                ≈ {formatIls(totals.estimatedTotalIls)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] disabled:opacity-55 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? t.checkout.submittingOrder : t.checkout.confirmOrder}</span>
          </button>

          <p className="text-[11px] text-[#5A546B] flex items-center justify-center gap-1.5 text-center">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>{t.checkout.atomicNotice}</span>
          </p>
        </div>
      </form>
    </div>
  );
}
