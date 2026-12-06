import React from 'react';
import { Globe, Mail, MessageSquare, Phone } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { formatUsd } from '../lib/commerce';
import { getZoneEstimatedDays, getZoneName } from '../lib/i18n';

export function ContactPage() {
  const { settings } = useCatalog();
  const { lang, t } = useLocale();
  const cleanWa = settings.whatsappNumber.replace(/[^\d]/g, '');
  const storeName = lang === 'ar' ? settings.storeNameAr : settings.storeNameEn || t.brandName;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#15111E]">
          {t.info.contactTitle} {storeName}
        </h1>
        <p className="text-sm text-[#5A546B]">
          {t.info.contactSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-2">
          <Phone className="w-5 h-5 text-[#5B148C]" />
          <h2 className="text-sm font-bold text-[#15111E]">{t.info.phoneTitle}</h2>
          <p dir="ltr" className="font-mono text-base font-semibold text-[#15111E] text-start">
            {settings.contactPhone}
          </p>
          <a
            href={`https://wa.me/${cleanWa}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B148C] hover:underline pt-1"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{t.info.whatsappAction}</span>
          </a>
        </div>

        <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-2">
          <Mail className="w-5 h-5 text-[#5B148C]" />
          <h2 className="text-sm font-bold text-[#15111E]">{t.info.emailTitle}</h2>
          <p dir="ltr" className="font-mono text-base font-semibold text-[#15111E] text-start">
            {settings.contactEmail}
          </p>
          <a
            href={`mailto:${settings.contactEmail}`}
            className="inline-block text-xs font-semibold text-[#5B148C] hover:underline pt-1"
          >
            {t.info.emailAction}
          </a>
        </div>
      </div>

      <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-2">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#5B148C]" />
          <h2 className="text-sm font-bold text-[#15111E]">{t.info.shippingFaqTitle}</h2>
        </div>
        <p className="text-sm text-[#5A546B] leading-relaxed">
          {t.info.shippingFaqParagraph}
        </p>
      </div>
    </div>
  );
}

export function PolicyPage({
  type,
}: {
  type: 'about' | 'shipping' | 'privacy' | 'terms' | 'returns';
}) {
  const { settings, zones } = useCatalog();
  const { lang, t } = useLocale();
  const storeName = lang === 'ar' ? settings.storeNameAr : settings.storeNameEn || t.brandName;
  const hasLegacyAbout = Boolean(
    settings.aboutAr && /الضفة|West Bank|فلسطينية/i.test(settings.aboutAr)
  );
  const hasLegacyTerms = Boolean(
    settings.termsAr && /الدفع عند الاستلام|Cash on Delivery/i.test(settings.termsAr)
  );

  const contentMap = {
    about: {
      title: lang === 'ar' ? `عن ${storeName}` : `${t.info.aboutTitle} · ${storeName}`,
      body:
        lang === 'ar' && settings.aboutAr && !hasLegacyAbout
          ? settings.aboutAr
          : t.info.aboutFallback,
    },
    shipping: {
      title: t.info.shippingTitle,
      body: t.info.shippingFaqParagraph,
    },
    privacy: {
      title: t.info.privacyTitle,
      body:
        lang === 'ar'
          ? settings.privacyAr || t.info.privacyFallback
          : t.info.privacyFallback,
    },
    terms: {
      title: t.info.termsTitle,
      body:
        lang === 'ar' && settings.termsAr && !hasLegacyTerms
          ? settings.termsAr
          : t.info.termsFallback,
    },
    returns: {
      title: t.info.returnsTitle,
      body:
        lang === 'ar'
          ? settings.returnPolicyAr || t.info.returnsFallback
          : t.info.returnsFallback,
    },
  };

  const doc = contentMap[type];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-8 space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#15111E]">{doc.title}</h1>
        <p className="text-sm text-[#5A546B] leading-loose whitespace-pre-line">
          {doc.body}
        </p>

        {type === 'shipping' && zones.length > 0 && (
          <div className="pt-4 border-t border-[#E6E4EE] space-y-2.5">
            {zones.map((z) => (
              <div
                key={z.id}
                className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#FAFAFC] border border-[#E6E4EE] rounded-lg px-3.5 py-2.5"
              >
                <span className="font-semibold text-[#15111E]">{getZoneName(z, lang)}</span>
                <div className="flex items-center gap-3 text-[#5A546B] font-mono tabular-nums">
                  <span>{formatUsd(z.feeUsd)}</span>
                  <span>·</span>
                  <span className="text-[#5B148C] font-semibold">
                    {getZoneEstimatedDays(z, lang)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {type !== 'shipping' && (
        <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 space-y-2">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#5B148C]" />
            <h2 className="text-sm font-bold text-[#15111E]">{t.info.shippingFaqTitle}</h2>
          </div>
          <p className="text-sm text-[#5A546B] leading-relaxed">
            {t.info.shippingFaqParagraph}
          </p>
        </div>
      )}
    </div>
  );
}
