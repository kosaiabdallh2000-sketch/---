import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Check,
  Copy,
  FileCheck2,
  QrCode,
  Trash2,
  Upload,
} from 'lucide-react';
import { CRYPTO_WALLETS } from '../lib/cryptoWallets';
import type { CryptoNetworkId } from '../types/store';
import type { StoreTranslations } from '../lib/i18n';
import type { SupportedLang } from '../lib/geoLocale';

interface CryptoPaymentPanelProps {
  selectedNetwork: CryptoNetworkId;
  onSelectNetwork: (id: CryptoNetworkId) => void;
  transactionHash: string;
  onChangeTransactionHash: (val: string) => void;
  proofName: string | null;
  proofDataUrl: string | null;
  onChangeProof: (name: string | null, dataUrl: string | null) => void;
  onErrorToast: (msg: string) => void;
  amountUsdLabel: string;
  localAmountLabel?: string;
  t: StoreTranslations;
  lang: SupportedLang;
}

async function compressProofFileToDataUrl(file: File): Promise<string> {
  if (file.type === 'application/pdf') {
    const raw = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('تعذر قراءة الملف.'));
      reader.readAsDataURL(file);
    });
    if (raw.length > 200000) {
      throw new Error('حجم ملف PDF كبير جداً؛ يرجى إرفاق صورة إثبات تحويل (PNG/JPG).');
    }
    return raw;
  }

  if (!file.type.startsWith('image/')) {
    throw new Error('يرجى إرفاق صورة (JPG / PNG / WebP) أو ملف PDF صغير.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('تعذر قراءة صورة الإثبات.'));
    reader.readAsDataURL(file);
  });

  if (rawDataUrl.length <= 180000) {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let maxDim = 960;
      let quality = 0.78;
      let output = '';

      for (let attempt = 0; attempt < 5; attempt++) {
        const ratio = Math.min(maxDim / img.width, maxDim / img.height, 1);
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('تعذر معالجة صورة الإثبات.'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        output = canvas.toDataURL('image/jpeg', quality);
        if (output.length <= 195000) {
          resolve(output);
          return;
        }
        maxDim = Math.round(maxDim * 0.78);
        quality = Math.max(0.35, quality - 0.12);
      }

      if (output.length <= 210000) {
        resolve(output);
      } else {
        reject(new Error('حجم الصورة كبير جداً بعد الضغط؛ يرجى اختيار صورة أو لقطة شاشة أصغر.'));
      }
    };
    img.onerror = () => reject(new Error('تعذر تحميل صورة الإثبات.'));
    img.src = rawDataUrl;
  });
}

export function CryptoPaymentPanel({
  selectedNetwork,
  onSelectNetwork,
  transactionHash,
  onChangeTransactionHash,
  proofName,
  proofDataUrl,
  onChangeProof,
  onErrorToast,
  amountUsdLabel,
  localAmountLabel,
  t,
  lang,
}: CryptoPaymentPanelProps) {
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [processingProof, setProcessingProof] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all(
      CRYPTO_WALLETS.map(async (w) => {
        const dataUrl = await QRCode.toDataURL(w.address, {
          width: 176,
          margin: 1,
          color: { dark: '#15111E', light: '#FFFFFF' },
        });
        return [w.id, dataUrl] as const;
      })
    )
      .then((entries) => {
        if (active) {
          setQrMap(Object.fromEntries(entries));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleCopy = async (id: string, address: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(address);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2200);
    } catch {
      onErrorToast(lang === 'ar' ? 'تعذر نسخ العنوان تلقائياً.' : 'Unable to copy address.');
    }
  };

  const handleProofFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProcessingProof(true);
    try {
      const dataUrl = await compressProofFileToDataUrl(file);
      onChangeProof(file.name.slice(0, 120), dataUrl);
    } catch (err) {
      onErrorToast(err instanceof Error ? err.message : 'Unable to attach transfer proof.');
    } finally {
      setProcessingProof(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#5B148C]/25 bg-[#F8F6FC] p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E4EE] pb-3">
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-[#15111E] flex items-center gap-2">
            <QrCode className="w-4 h-4 text-[#5B148C]" />
            <span>{t.checkout.cryptoSelectWallet}</span>
          </p>
          <p className="text-xs text-[#5A546B]">{t.checkout.scanQrHint}</p>
        </div>
        <div className="text-end">
          <span dir="ltr" className="font-mono text-sm font-bold text-[#5B148C]">
            {amountUsdLabel}
          </span>
          {localAmountLabel && (
            <p dir="ltr" className="font-mono text-[11px] text-[#5A546B]">
              ≈ {localAmountLabel}
            </p>
          )}
        </div>
      </div>

      {/* All 3 Crypto Wallets with QR Codes & Copy Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {CRYPTO_WALLETS.map((wallet) => {
          const isSelected = selectedNetwork === wallet.id;
          const qrSrc = qrMap[wallet.id];
          const isCopied = copiedId === wallet.id;
          return (
            <div
              key={wallet.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectNetwork(wallet.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectNetwork(wallet.id);
                }
              }}
              className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-all cursor-pointer text-start ${
                isSelected
                  ? 'border-[#5B148C] bg-white ring-2 ring-[#5B148C]/20 shadow-sm'
                  : 'border-[#E6E4EE] bg-white/85 hover:border-[#5B148C]/50'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15111E]"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: wallet.badgeColor }}
                    />
                    <span>{lang === 'ar' ? wallet.walletTitleAr : wallet.walletTitleEn}</span>
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#5B148C] text-white shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#5A546B]">
                  {lang === 'ar' ? wallet.networkLabelAr : wallet.networkLabelEn}
                </p>
              </div>

              {/* QR Code */}
              <div className="mx-auto bg-white border border-[#E6E4EE] rounded-lg p-2 flex items-center justify-center">
                {qrSrc ? (
                  <img
                    src={qrSrc}
                    alt={`${wallet.tokenSymbol} QR`}
                    className="w-28 h-28 object-contain"
                  />
                ) : (
                  <div className="w-28 h-28 flex items-center justify-center text-[11px] text-[#5A546B]">
                    QR...
                  </div>
                )}
              </div>

              {/* Wallet Address + Copy Button */}
              <div className="space-y-2">
                <div
                  dir="ltr"
                  className="bg-[#FAFAFC] border border-[#E6E4EE] rounded-lg px-2.5 py-2 text-[11px] font-mono text-[#15111E] break-all select-all text-center"
                >
                  {wallet.address}
                </div>
                <button
                  type="button"
                  onClick={(e) => handleCopy(wallet.id, wallet.address, e)}
                  className={`w-full h-8 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    isCopied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#5B148C] hover:bg-[#460E6E] text-white'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{t.checkout.copiedAddress}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.checkout.copyAddress}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Transaction Hash + Proof Upload */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        <div>
          <label className="block text-xs font-semibold text-[#15111E] mb-1.5">
            {t.checkout.txHashLabel}
          </label>
          <input
            required
            dir="ltr"
            value={transactionHash}
            onChange={(e) => onChangeTransactionHash(e.target.value)}
            placeholder={t.checkout.txHashPlaceholder}
            className="w-full h-10 px-3 rounded-lg border border-[#E6E4EE] bg-white text-xs sm:text-sm font-mono text-start focus:border-[#5B148C] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#15111E] mb-1.5">
            {t.checkout.proofUploadLabel}
          </label>
          {proofDataUrl ? (
            <div className="flex items-center justify-between gap-2 h-10 px-3 rounded-lg border border-emerald-300 bg-emerald-50 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                {proofDataUrl.startsWith('data:image/') ? (
                  <img
                    src={proofDataUrl}
                    alt="Transfer proof"
                    className="w-7 h-7 rounded object-cover border border-emerald-200 shrink-0"
                  />
                ) : (
                  <FileCheck2 className="w-4 h-4 text-emerald-700 shrink-0" />
                )}
                <span className="truncate font-medium text-emerald-900">
                  {proofName || t.checkout.proofAttached}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onChangeProof(null, null)}
                className="inline-flex items-center gap-1 text-red-700 font-semibold hover:underline shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.checkout.proofRemove}</span>
              </button>
            </div>
          ) : (
            <label className="w-full h-10 px-3 rounded-lg border border-dashed border-[#5B148C]/40 bg-white hover:bg-[#FAFAFC] text-xs font-semibold text-[#5B148C] flex items-center justify-center gap-2 cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>{processingProof ? '...' : t.checkout.proofUploadBtn}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,application/pdf"
                disabled={processingProof}
                onChange={handleProofFileChange}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      {/* Strict Non-Auto-Confirm Payment Notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-950 leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" />
        <p className="font-medium">{t.checkout.verificationNotice}</p>
      </div>
    </div>
  );
}
