import React, { useEffect, useMemo, useState } from 'react';
import { LogOut, MapPin, Package, Plus, Trash2, User as UserIcon } from 'lucide-react';
import { sendEmailVerification } from 'firebase/auth';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { formatIls, formatUsd } from '../lib/commerce';
import {
  findCountryByCode,
  getDefaultCountryForLocale,
} from '../lib/worldCountries';
import { CUSTOM_CITY_SENTINEL, getCitiesForCountry } from '../lib/worldCities';
import {
  cancelMyPendingOrder,
  deleteUserAddress,
  fetchMyAddresses,
  fetchMyOrders,
  saveUserAddress,
  updateUserProfileDetails,
} from '../services/storefrontService';
import { useStore } from '../store/useStore';
import type { OrderRecord, UserAddress } from '../types/store';
import { EmptyState } from '../components/UiPrimitives';
import { CountrySelect } from '../components/CountrySelect';

export function AccountPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { user, profile, employee, logout, refreshProfile } = useAuth();
  const { lang, t, geo } = useLocale();
  const { pushToast } = useStore();

  const defaultCountry = useMemo(
    () => getDefaultCountryForLocale(geo?.countryCode, lang),
    [geo?.countryCode, lang]
  );

  const [tab, setTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrCountryCode, setAddrCountryCode] = useState(defaultCountry.code);
  const [addrCityOption, setAddrCityOption] = useState('');
  const [addrCustomCity, setAddrCustomCity] = useState('');
  const [addrArea, setAddrArea] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [addrPhone, setAddrPhone] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone || '');
    }
  }, [profile]);

  const selectedAddrCountry = useMemo(
    () => findCountryByCode(addrCountryCode) || defaultCountry,
    [addrCountryCode, defaultCountry]
  );

  const addrCities = useMemo(
    () => getCitiesForCountry(selectedAddrCountry.code, lang),
    [selectedAddrCountry.code, lang]
  );

  useEffect(() => {
    if (addrCities.length === 0) {
      setAddrCityOption(CUSTOM_CITY_SENTINEL);
      return;
    }
    setAddrCityOption((prev) =>
      prev === CUSTOM_CITY_SENTINEL || addrCities.some((c) => c.value === prev)
        ? prev
        : addrCities[0].value
    );
  }, [addrCities]);

  useEffect(() => {
    if (!user) return;
    setLoadingOrders(true);
    Promise.all([fetchMyOrders(user.uid), fetchMyAddresses(user.uid)])
      .then(([ords, addrs]) => {
        setOrders(ords);
        setAddresses(addrs);
      })
      .finally(() => setLoadingOrders(false));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <EmptyState
          title={t.account.signInTitle}
          description={t.account.signInDesc}
          actionLabel={t.auth.loginBtn}
          onAction={() => onNavigate('/login')}
        />
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    if (cleanName.length < 2) {
      pushToast('error', lang === 'ar' ? 'يرجى إدخال الاسم الكامل (حرفان على الأقل).' : 'Full name must be at least 2 characters.');
      return;
    }
    const cleanPhone = phone.trim();
    if (cleanPhone && (cleanPhone.length < 7 || cleanPhone.length > 24)) {
      pushToast('error', lang === 'ar' ? 'يرجى إدخال رقم هاتف صحيح.' : 'Please enter a valid phone number.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateUserProfileDetails(user.uid, cleanName, cleanPhone || null, user.emailVerified);
      await refreshProfile();
      pushToast('success', lang === 'ar' ? 'تم تحديث بيانات الملف الشخصي.' : 'Profile updated.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = addrLabel.trim().slice(0, 40);
    const resolvedCity = (
      addrCityOption === CUSTOM_CITY_SENTINEL
        ? addrCustomCity
        : addrCityOption
    ).trim().slice(0, 80);
    const cleanArea = addrArea.trim().slice(0, 100);
    const cleanLandmark = addrLandmark.trim().slice(0, 180);
    const rawPhone = (addrPhone || phone || `${selectedAddrCountry.dialCode}501234567`).trim().slice(0, 24);

    if (cleanLabel.length < 1 || resolvedCity.length < 2 || cleanArea.length < 2 || cleanLandmark.length < 2) {
      pushToast(
        'error',
        lang === 'ar'
          ? 'يرجى إكمال كافة حقول العنوان (التسمية، المدينة، الحي، وأقرب معلم).'
          : 'Please complete all address fields (label, city, street, and landmark).'
      );
      return;
    }
    if (rawPhone.length < 7) {
      pushToast(
        'error',
        lang === 'ar' ? 'يرجى إدخال رقم هاتف دولي صحيح.' : 'Please enter a valid phone number.'
      );
      return;
    }

    const safeZoneId = `zone_country_${selectedAddrCountry.code.toUpperCase()}`;

    try {
      await saveUserAddress(user.uid, {
        label: cleanLabel,
        zoneId: safeZoneId,
        city: resolvedCity,
        areaOrVillage: cleanArea,
        landmark: cleanLandmark,
        phone: rawPhone,
        isDefault: addresses.length === 0,
      });
      const updated = await fetchMyAddresses(user.uid);
      setAddresses(updated);
      setAddrCustomCity('');
      setAddrArea('');
      setAddrLandmark('');
      pushToast('success', lang === 'ar' ? 'تمت إضافة العنوان.' : 'Address added.');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to add address.');
    }
  };

  const handleCancelOrder = async (ord: OrderRecord) => {
    try {
      await cancelMyPendingOrder(ord);
      const updated = await fetchMyOrders(user.uid);
      setOrders(updated);
      pushToast('info', `${ord.orderNumber}`);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to cancel order.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#15111E]">
            {t.auth.welcomeWord} {profile?.fullName || user.displayName || t.brandName}
          </h1>
          <p className="text-xs text-[#5A546B] mt-1">
            {user.email} ·{' '}
            {user.emailVerified ? (
              <span className="text-emerald-700 font-medium">{t.account.verifiedEmail}</span>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await sendEmailVerification(user);
                    pushToast('info', 'Verification link sent.');
                  } catch {
                    pushToast('error', 'Unable to send verification link right now.');
                  }
                }}
                className="text-[#EA580C] underline font-medium"
              >
                {t.account.sendVerification}
              </button>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start">
          {employee && (
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold whitespace-nowrap"
            >
              <span>{t.nav.admin}</span>
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E6E4EE] text-sm font-semibold text-[#15111E] hover:bg-[#F3F2F7] whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.account.logout}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-[#F3F2F7] rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap ${
            tab === 'orders' ? 'bg-white text-[#15111E] shadow-sm' : 'text-[#5A546B]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>{t.account.ordersTab} ({orders.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('addresses')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap ${
            tab === 'addresses' ? 'bg-white text-[#15111E] shadow-sm' : 'text-[#5A546B]'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>{t.account.addressesTab} ({addresses.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap ${
            tab === 'profile' ? 'bg-white text-[#15111E] shadow-sm' : 'text-[#5A546B]'
          }`}
        >
          <UserIcon className="w-4 h-4" />
          <span>{t.account.profileTab}</span>
        </button>
      </div>

      {tab === 'orders' && (
        <div className="space-y-4">
          {loadingOrders ? (
            <div className="bg-white border border-[#E6E4EE] rounded-xl p-8 text-center text-sm text-[#5A546B]">
              {t.account.loadingOrders}
            </div>
          ) : orders.length === 0 ? (
            <EmptyState
              title={t.account.noOrdersTitle}
              description={t.account.noOrdersDesc}
              actionLabel={t.account.browseStore}
              onAction={() => onNavigate('/products')}
            />
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white border border-[#E6E4EE] rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E4EE]">
                  <div>
                    <span className="font-mono font-bold text-[#15111E]">{ord.orderNumber}</span>
                    <span className="text-xs text-[#5A546B] mx-2">·</span>
                    <span className="text-xs text-[#5A546B]">
                      {ord.shippingAddressSnapshot.zoneNameAr} — {ord.shippingAddressSnapshot.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-[#5B148C]">
                      {t.orderStatuses[ord.orderStatus]}
                    </span>
                    {ord.orderStatus === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleCancelOrder(ord)}
                        className="text-xs font-semibold text-red-700 hover:underline"
                      >
                        {t.account.cancelOrder}
                      </button>
                    )}
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  {ord.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs text-[#5A546B]">
                      <span>
                        {item.titleAr} ({item.variantTitleAr}) × {item.quantity}
                      </span>
                      <span dir="ltr" className="font-mono tabular-nums">
                        {formatUsd(item.lineTotalUsd)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#E6E4EE] text-sm font-bold">
                  <span>{t.account.total}</span>
                  <span dir="ltr" className="font-mono tabular-nums">
                    {formatUsd(ord.grandTotalUsd)} (≈ {formatIls(ord.estimatedTotalIls)})
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            {addresses.length === 0 ? (
              <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 text-sm text-[#5A546B]">
                {t.account.noAddresses}
              </div>
            ) : (
              addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="bg-white border border-[#E6E4EE] rounded-xl p-4 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1 text-sm">
                    <p className="font-bold text-[#15111E]">
                      {addr.label} · {addr.city}
                    </p>
                    <p className="text-xs text-[#5A546B]">
                      {addr.areaOrVillage} ({addr.landmark})
                    </p>
                    <p dir="ltr" className="text-xs font-mono text-[#5A546B] text-start">
                      {addr.phone}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={t.cart.remove}
                    onClick={async () => {
                      try {
                        await deleteUserAddress(user.uid, addr.id);
                        setAddresses(await fetchMyAddresses(user.uid));
                        pushToast('info', lang === 'ar' ? 'تم حذف العنوان.' : 'Address removed.');
                      } catch (err) {
                        pushToast('error', err instanceof Error ? err.message : 'Unable to remove address.');
                      }
                    }}
                    className="text-[#5A546B] hover:text-red-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="lg:col-span-5 bg-white border border-[#E6E4EE] rounded-xl p-5 space-y-3"
          >
            <h3 className="font-display text-base font-bold text-[#15111E]">
              {t.account.addAddressTitle}
            </h3>
            <input
              required
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
              placeholder="Home / Office"
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
            />
            <CountrySelect
              valueCode={selectedAddrCountry.code}
              onChange={(c) => {
                setAddrCountryCode(c.code);
                const cCities = getCitiesForCountry(c.code, lang);
                setAddrCityOption(cCities[0]?.value || CUSTOM_CITY_SENTINEL);
                setAddrCustomCity('');
              }}
              lang={lang}
              searchPlaceholder={t.checkout.countrySearchPlaceholder}
              arabGulfLabel={t.checkout.arabGulfGroup}
              restWorldLabel={t.checkout.restWorldGroup}
            />
            <select
              required
              value={addrCityOption}
              onChange={(e) => setAddrCityOption(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
            >
              {addrCities.map((c) => (
                <option key={c.value} value={c.value}>
                  {lang === 'ar' ? c.ar : c.en}
                </option>
              ))}
              <option value={CUSTOM_CITY_SENTINEL}>{t.checkout.cityOtherOption}</option>
            </select>
            {addrCityOption === CUSTOM_CITY_SENTINEL && (
              <input
                required
                value={addrCustomCity}
                onChange={(e) => setAddrCustomCity(e.target.value)}
                placeholder={t.checkout.cityCustomPlaceholder}
                className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
              />
            )}
            <input
              required
              value={addrArea}
              onChange={(e) => setAddrArea(e.target.value)}
              placeholder={t.checkout.area}
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
            />
            <input
              required
              value={addrLandmark}
              onChange={(e) => setAddrLandmark(e.target.value)}
              placeholder={t.checkout.landmark}
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm"
            />
            <input
              required
              dir="ltr"
              value={addrPhone}
              onChange={(e) => setAddrPhone(e.target.value)}
              placeholder={`${selectedAddrCountry.dialCode}501234567`}
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-start font-mono"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-[#5B148C] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{t.account.saveAddress}</span>
            </button>
          </form>
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white border border-[#E6E4EE] rounded-xl p-6 max-w-lg space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-[#15111E]">{t.account.editProfileTitle}</h2>
          <div>
            <label className="block text-xs font-semibold text-[#15111E] mb-1">
              {t.auth.fullName}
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
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+966501234567"
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm text-start font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-5 h-10 rounded-lg bg-[#5B148C] text-white text-sm font-semibold"
          >
            {savingProfile ? t.account.saving : t.account.saveChanges}
          </button>
        </form>
      )}
    </div>
  );
}
