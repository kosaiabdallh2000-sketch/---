import React, { useState } from 'react';
import { CheckCircle2, Clock, PackageSearch } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { formatIls, formatUsd } from '../lib/commerce';
import { lookupOrderTracking } from '../services/storefrontService';
import { useStore } from '../store/useStore';
import type { OrderStatus } from '../types/store';

export function OrderConfirmationPage({
  summary,
  onNavigate,
}: {
  summary: {
    orderNumber: string;
    trackingCode: string;
    phoneLast4: string;
    grandTotalUsd: number;
    estimatedTotalIls: number;
    zoneNameAr: string;
  } | null;
  onNavigate: (path: string) => void;
}) {
  const { t } = useLocale();

  if (!summary) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-sm text-[#5A546B]">{t.track.noSummary}</p>
        <button
          type="button"
          onClick={() => onNavigate('/track-order')}
          className="px-5 py-2.5 rounded-lg bg-[#5B148C] text-white text-sm font-semibold"
        >
          {t.track.goTrack}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-8 space-y-5 text-center">
        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#15111E]">
          {t.track.confirmedTitle}
        </h1>
        <p className="text-sm text-[#5A546B]">
          {t.track.orderNumber}:{' '}
          <span className="font-mono font-bold text-[#15111E]">{summary.orderNumber}</span>
        </p>

        <div className="bg-[#F3F2F7] rounded-xl p-4 text-start space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[#5A546B]">{t.track.trackingCodeLabel}</span>
            <span className="font-mono font-bold text-[#5B148C]">{summary.trackingCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5A546B]">{t.track.phoneLast4Label}</span>
            <span className="font-mono font-bold">{summary.phoneLast4}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5A546B]">{t.track.deliveryZone}:</span>
            <span className="font-semibold">{summary.zoneNameAr}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#E6E4EE]">
            <span className="text-[#5A546B]">{t.track.total}:</span>
            <span dir="ltr" className="font-mono font-bold">
              {formatUsd(summary.grandTotalUsd)} (≈ {formatIls(summary.estimatedTotalIls)})
            </span>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 text-start leading-relaxed">
          <Clock className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
          <p>{t.checkout.verificationNotice}</p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/track-order')}
            className="px-5 py-2.5 rounded-lg bg-[#5B148C] text-white text-sm font-semibold hover:bg-[#460E6E]"
          >
            {t.track.title}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/products')}
            className="px-5 py-2.5 rounded-lg border border-[#E6E4EE] text-sm font-semibold text-[#15111E] hover:bg-[#F3F2F7]"
          >
            {t.track.continueShopping}
          </button>
        </div>
      </div>
    </div>
  );
}

const STEPS_ORDER: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
];

export function TrackOrderPage() {
  const { t } = useLocale();
  const { pushToast } = useStore();
  const [trackingCode, setTrackingCode] = useState('');
  const [phoneLast4, setPhoneLast4] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof lookupOrderTracking>>>(null);
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSearched(false);
    try {
      const data = await lookupOrderTracking(trackingCode, phoneLast4);
      setResult(data);
      setSearched(true);
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to lookup order.');
    } finally {
      setLoading(false);
    }
  };

  const activeIdx = result ? STEPS_ORDER.indexOf(result.orderStatus) : -1;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div className="text-center space-y-2">
        <PackageSearch className="w-10 h-10 text-[#5B148C] mx-auto" />
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#15111E]">
          {t.track.title}
        </h1>
        <p className="text-sm text-[#5A546B]">
          {t.track.subtitle}
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#15111E] mb-1">
              {t.track.codeLabel}
            </label>
            <input
              required
              dir="ltr"
              value={trackingCode}
              onChange={(e) => setTrackingCode(e.target.value)}
              placeholder="TRK-XXXXXX"
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm font-mono uppercase text-start"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#15111E] mb-1">
              {t.track.phoneLast4Label}
            </label>
            <input
              required
              dir="ltr"
              maxLength={4}
              value={phoneLast4}
              onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ''))}
              placeholder="3456"
              className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] text-sm font-mono text-start"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-lg bg-[#5B148C] hover:bg-[#460E6E] text-white text-sm font-semibold disabled:opacity-50"
        >
          {loading ? t.track.checking : t.track.submit}
        </button>
      </form>

      {searched && !result && (
        <div className="bg-white border border-red-200 rounded-xl p-5 text-center text-sm text-red-800">
          {t.track.notFound}
        </div>
      )}

      {result && (
        <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E6E4EE]">
            <div>
              <p className="text-xs text-[#5A546B]">{t.track.orderNumber}</p>
              <p className="font-mono font-bold text-lg text-[#15111E]">
                {result.orderNumber}
              </p>
            </div>
            <div className="text-end">
              <p className="text-xs text-[#5A546B]">{t.track.currentStatus}</p>
              <p className="text-sm font-bold text-[#5B148C]">
                {t.orderStatuses[result.orderStatus]}
              </p>
            </div>
          </div>

          {result.orderStatus !== 'cancelled' && result.orderStatus !== 'returned' && (
            <div className="grid grid-cols-5 gap-2 text-center">
              {STEPS_ORDER.map((step, idx) => {
                const done = idx <= activeIdx;
                return (
                  <div key={step} className="space-y-1.5">
                    <div
                      className={`h-2 rounded-full ${
                        done ? 'bg-[#5B148C]' : 'bg-[#E6E4EE]'
                      }`}
                    />
                    <p
                      className={`text-[11px] font-medium ${
                        done ? 'text-[#15111E]' : 'text-[#5A546B]'
                      }`}
                    >
                      {t.orderStatuses[step]}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm pt-2 border-t border-[#E6E4EE]">
            <div>
              <p className="text-xs text-[#5A546B]">{t.track.deliveryZone}</p>
              <p className="font-semibold">{result.zoneNameAr}</p>
            </div>
            <div>
              <p className="text-xs text-[#5A546B]">{t.track.itemCount}</p>
              <p className="font-mono font-semibold">{result.itemCount}</p>
            </div>
            <div>
              <p className="text-xs text-[#5A546B]">{t.track.total}</p>
              <p dir="ltr" className="font-mono font-bold text-start">
                {formatUsd(result.grandTotalUsd)} (≈ {formatIls(result.estimatedTotalIls)})
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg bg-[#F8F6FC] border border-[#E6E4EE] px-3.5 py-2.5 text-xs">
            <span className="text-[#5A546B]">{t.checkout.paymentTitle}</span>
            <span className="font-semibold text-[#5B148C]">
              {result.paymentStatus === 'paid'
                ? '✓ Paid / مؤكد'
                : result.paymentStatus === 'refunded'
                  ? 'Refunded / مسترد'
                  : 'Pending Verification / بانتظار التحقق من التحويل'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
