import React from 'react';
import { Mail, MessageSquare, Phone } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';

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
    </div>
  );
}

export function PolicyPage({
  type,
}: {
  type: 'about' | 'privacy' | 'terms' | 'returns';
}) {
  const { settings } = useCatalog();
  const { lang, t } = useLocale();
  const storeName = lang === 'ar' ? settings.storeNameAr : settings.storeNameEn || t.brandName;

  const contentMap = {
    about: {
      title: lang === 'ar' ? `عن ${storeName}` : `${t.info.aboutTitle} · ${storeName}`,
      body:
        lang === 'ar'
          ? settings.aboutAr ||
            'متجر إيلين منصة تجارة إلكترونية فلسطينية متعددة المنتجات تستهدف تقديم أفضل المنتجات بتسعير شفاف وتوصيل سريع للضفة الغربية.'
          : t.footer.tagline,
    },
    privacy: {
      title: t.info.privacyTitle,
      body:
        lang === 'ar'
          ? settings.privacyAr ||
            'نحترم خصوصية بيانات عملائنا ولا نشاركها مع أي جهة إلا لغرض إتمام توصيل الطلبات.'
          : 'We respect our customers privacy and only use order information to fulfill and deliver purchases.',
    },
    terms: {
      title: t.info.termsTitle,
      body:
        lang === 'ar'
          ? settings.termsAr ||
            'الأسعار معتمدة بالدولار الأمريكي مع عرض المعادل الاسترشادي بالشيكل عند الدفع عند الاستلام.'
          : 'All base catalog pricing is denominated in USD ($) with optional ILS estimate at checkout.',
    },
    returns: {
      title: t.info.returnsTitle,
      body:
        lang === 'ar'
          ? settings.returnPolicyAr ||
            'يمكن طلب الاستبدال أو الاسترجاع خلال 7 أيام من الاستلام بشرط بقاء المنتج بحالته الأصلية.'
          : 'Exchanges and returns are accepted within 7 days of delivery for unused items in original packaging.',
    },
  };

  const doc = contentMap[type];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white border border-[#E6E4EE] rounded-xl p-6 sm:p-8 space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#15111E]">{doc.title}</h1>
        <p className="text-sm text-[#5A546B] leading-loose whitespace-pre-line">
          {doc.body}
        </p>
      </div>
    </div>
  );
}
