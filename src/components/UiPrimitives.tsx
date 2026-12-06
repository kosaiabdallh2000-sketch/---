import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Package,
  WifiOff,
  X,
} from 'lucide-react';
import { formatIls, formatUsd } from '../lib/commerce';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../store/useStore';

export function StoreImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: {
  src?: string | null;
  alt: string;
  className?: string;
  aspectClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-gradient-to-br from-[#F3F2F7] to-[#E6E4EE] flex flex-col items-center justify-center p-4 text-center ${className}`}
      >
        <Package className="w-8 h-8 text-[#5B148C]/40 mb-2" />
        <span className="text-xs font-medium text-[#5A546B] line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-[#F3F2F7] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}

export function PriceDisplay({
  priceUsd,
  compareAtPriceUsd,
  usdToIlsRate,
  showIls = false,
  size = 'md',
}: {
  priceUsd: number;
  compareAtPriceUsd?: number | null;
  usdToIlsRate?: number;
  showIls?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'lg'
      ? 'text-2xl font-bold'
      : size === 'sm'
        ? 'text-sm font-semibold'
        : 'text-base font-bold';

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span
        dir="ltr"
        className={`font-mono tabular-nums text-[#15111E] ${sizeClass}`}
      >
        {formatUsd(priceUsd)}
      </span>
      {compareAtPriceUsd != null && compareAtPriceUsd > priceUsd && (
        <span
          dir="ltr"
          className="font-mono tabular-nums text-xs text-[#5A546B] line-through"
        >
          {formatUsd(compareAtPriceUsd)}
        </span>
      )}
      {showIls && usdToIlsRate != null && (
        <span className="text-xs text-[#5A546B] tabular-nums">
          (≈ {formatIls(priceUsd * usdToIlsRate)})
        </span>
      )}
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-[#E6E4EE] rounded-xl overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] bg-[#F3F2F7]" />
          <div className="p-4 space-y-3">
            <div className="h-3 w-24 bg-[#F3F2F7] rounded" />
            <div className="h-5 w-3/4 bg-[#F3F2F7] rounded" />
            <div className="h-4 w-20 bg-[#F3F2F7] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="bg-white border border-[#E6E4EE] rounded-xl p-10 text-center max-w-lg mx-auto my-8 space-y-3">
      <div className="w-12 h-12 rounded-full bg-[#F3F2F7] text-[#5B148C] mx-auto flex items-center justify-center">
        <Package className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-bold text-[#15111E]">{title}</h3>
      <p className="text-sm text-[#5A546B] leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#5B148C] text-white text-sm font-semibold hover:bg-[#460E6E] transition-colors whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function OfflineBanner() {
  const isOnline = useStore((s) => s.isOnline);
  const { t } = useLocale();
  if (isOnline) return null;
  return (
    <div className="bg-amber-700 text-white text-xs py-2 px-4 flex items-center justify-center gap-2">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>{t.offline.banner}</span>
    </div>
  );
}

export function ToastStack() {
  const { toasts, dismissToast } = useStore();
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 start-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-2.5 p-3.5 rounded-xl border bg-white shadow-lg text-sm ${
            t.type === 'error'
              ? 'border-red-200 text-red-900'
              : t.type === 'success'
                ? 'border-emerald-200 text-emerald-950'
                : 'border-[#E6E4EE] text-[#15111E]'
          }`}
        >
          {t.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          ) : t.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#5B148C] shrink-0 mt-0.5" />
          )}
          <span className="flex-1 leading-snug">{t.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="إغلاق التنبيه"
            className="text-[#5A546B] hover:text-[#15111E] p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
