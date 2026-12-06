import React, { useEffect, useMemo, useState } from 'react';
import { Banknote, Building2, CheckCircle2, Lock, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import {
  calculateOrderTotals,
  formatIls,
  formatUsd,
  isValidPalestinianOrIntlPhone,
} from '../lib/commerce';
import { getProductTitle, getZoneEstimatedDays, getZoneName, pickDefaultZoneForCountry } from '../lib/i18n';
import {
  fetchMyAddresses,
  placeOrderTransactional,
  validateCouponCode,
} from '../services/storefrontService';
import { useStore } from '../store/useStore';
import type { Coupon, PaymentMethod, UserAddress } from '../types/store';
import { DEMO_COUPONS } from '../data/demoCatalog';
import { GoogleLogo } from './AuthPages';
import { EmptyState } from '../components/UiPrimitives';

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
  const { products, zones, settings, isUsingDemoCatalog, refreshCatalog } = useCatalog();
  const { lang, t, geo } = useLocale();
  const { cart, appliedCouponCode, setAppliedCouponCode, clearCart, pushToast } = useStore();

  const [savedAddresses, setSavedAddresses] = useState<UserAddress[]>([]);
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [zoneId, setZoneId] = useState('');
  const [city, setCity] = useState('');
  const [areaOrVillage, setAreaOrVillage] = useState('');
  const [landmark, setLandmark] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [paymentReference, setPaymentReference] = useState('');
  const [couponInput, setCouponInput] = useState(appliedCouponCode || '');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey] = useState(
    () => `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );

  useEffect(() => {
    if (profile) {
      setFullName((v) => v || profile.fullName);
      setEmail((v) => v || profile.email);
      setPhone((v) => v || profile.phone || '');
    }
  }, [profile]);

  useEffect(() => {
    if (!zoneId && zones.length > 0) {
      const preferred = pickDefaultZoneForCountry(zones, geo?.countryCode);
      if (preferred) setZoneId(preferred.id);
    }
  }, [zones, zoneId, geo?.countryCode]);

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

  const selectedZone = zones.find((z) => z.id === zoneId) || null;
  const totals = useMemo(
    () =>
      calculateOrderTotals({
        items: cart.map((c) => ({ unitPriceUsd: c.priceUsd, quantity: c.quantity })),
        coupon: appliedCoupon,
        zone: selectedZone,
        usdToIlsRate: settings.usdToIlsRate,
      }),
    [cart, appliedCoupon, selectedZone, settings.usdToIlsRate]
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

  const applySavedAddress = (addr: UserAddress) => {
    setZoneId(addr.zoneId);
    setCity(addr.city);
    setAreaOrVillage(addr.areaOrVillage);
    setLandmark(addr.landmark);
    setPhone(addr.phone);
  };

  const handleApplyCoupon = async () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) return;
    let coupon = await validateCouponCode(clean);
    if (!coupon && isUsingDemoCatalog) {
      coupon = DEMO_COUPONS.find((c) => c.code === clean) || null;
    }
    if (!coupon) {
      pushToast('error', lang === 'ar' ? 'كود الخصم غير موجود أو منتهي الصلاحية.' : 'Invalid or expired promo code.');
      return;
    }
    const testTotals = calculateOrderTotals({
      items: cart.map((c) => ({ unitPriceUsd: c.priceUsd, quantity: c.quantity })),
      coupon,
      zone: selectedZone,
      usdToIlsRate: settings.usdToIlsRate,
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
      pushToast('error', lang === 'ar' ? 'يرجى إدخال الاسم الكامل.' : 'Please enter your full name.');
      return;
    }
    if (!isValidPalestinianOrIntlPhone(phone)) {
      pushToast('error', lang === 'ar' ? 'يرجى إدخال رقم هاتف صحيح (مثال: 0599123456).' : 'Please enter a valid phone number.');
      return;
    }
    if (!zoneId || city.trim().length < 2 || areaOrVillage.trim().length < 2 || landmark.trim().length < 2) {
      pushToast('error', lang === 'ar' ? 'يرجى تعبئة بيانات منطقة التوصيل والمدينة وأقرب معلم.' : 'Please complete delivery zone, city, and landmark fields.');
      return;
    }
    if (paymentMethod === 'bank_transfer' && paymentReference.trim().length < 3) {
      pushToast('error', lang === 'ar' ? 'يرجى إدخال رقم مرجع التحويل أو اسم المحوّل.' : 'Please enter transfer reference.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await placeOrderTransactional({
        user,
        fullName,
        email: email.trim() || 'guest@eileen.store',
        phone,
        zoneId,
        city,
        areaOrVillage,
        landmark,
        paymentMethod,
        paymentReference,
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
                  pushToast('error', err instanceof Error ? err.message : 'Google sign-in failed.');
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

          {/* Customer & Address */}
          <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-4">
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
                  {t.checkout.phone}
                </label>
                <input
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0599123456"
                  className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-start"
                />
              </div>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#15111E] mb-1">
                  {t.checkout.zone}
                </label>
                <select
                  required
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {getZoneName(z, lang)} — {formatUsd(z.feeUsd)} ({getZoneEstimatedDays(z, lang)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#15111E] mb-1">
                  {t.checkout.city}
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
                />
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

          {/* Payment Method */}
          <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#15111E]">{t.checkout.paymentTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {settings.codEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-xl border text-start space-y-1 transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#5B148C] bg-[#5B148C]/5'
                      : 'border-[#E6E4EE] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-[#15111E]">
                    <Banknote className="w-4 h-4 text-[#5B148C]" />
                    <span>{t.checkout.cod}</span>
                  </div>
                  <p className="text-xs text-[#5A546B]">
                    {t.checkout.codDesc} ({formatUsd(totals.grandTotalUsd)})
                  </p>
                </button>
              )}

              {settings.bankTransferEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-4 rounded-xl border text-start space-y-1 transition-colors ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#5B148C] bg-[#5B148C]/5'
                      : 'border-[#E6E4EE] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-[#15111E]">
                    <Building2 className="w-4 h-4 text-[#5B148C]" />
                    <span>{t.checkout.bankTransfer}</span>
                  </div>
                  <p className="text-xs text-[#5A546B]">
                    {t.checkout.bankDesc}
                  </p>
                </button>
              )}
            </div>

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
              </div>
            )}
          </div>
        </div>

        {/* Summary Column */}
        <div className="lg:col-span-5 bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-5">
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
            <div className="flex justify-between">
              <span className="text-[#5A546B]">
                {t.checkout.shipping} ({getZoneName(selectedZone || undefined, lang)})
              </span>
              <span dir="ltr" className="font-mono tabular-nums">
                {totals.shippingFeeUsd === 0 ? t.product.freeShipping : formatUsd(totals.shippingFeeUsd)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E6E4EE] text-lg font-bold text-[#15111E]">
              <span>{t.checkout.grandTotal}</span>
              <span dir="ltr" className="font-mono tabular-nums">{formatUsd(totals.grandTotalUsd)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#5A546B] bg-[#F3F2F7] p-2.5 rounded-lg">
              <span>{t.checkout.ilsGuide} (1$ = {settings.usdToIlsRate} ₪)</span>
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

          <p className="text-[11px] text-[#5A546B] flex items-center justify-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>{t.checkout.atomicNotice}</span>
          </p>
        </div>
      </form>
    </div>
  );
}
