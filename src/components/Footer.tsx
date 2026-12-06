import React from 'react';
import { Globe, Mail, Phone } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useLocale } from '../context/LocaleContext';
import { CountryLanguageBar } from './CountryLanguageBar';

export function Footer({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { settings } = useCatalog();
  const { t } = useLocale();

  return (
    <footer className="bg-white border-t border-[#E6E4EE] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/image_55be1e10.png"
              alt={t.brandName}
              className="h-9 w-auto object-contain"
            />
            <span className="font-display text-lg font-bold text-[#15111E]">
              {t.brandName}
            </span>
          </div>
          <p className="text-sm text-[#5A546B] leading-relaxed">
            {t.footer.tagline}
          </p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F3F2F7] border border-[#E6E4EE] text-xs font-semibold text-[#5B148C]">
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{t.footer.worldwideBadge}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-[#15111E]">{t.footer.shopCol}</h4>
          <ul className="space-y-2 text-sm text-[#5A546B]">
            <li>
              <button type="button" onClick={() => onNavigate('/products')} className="hover:text-[#5B148C]">
                {t.footer.allProducts}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('/categories')} className="hover:text-[#5B148C]">
                {t.footer.categories}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('/track-order')} className="hover:text-[#5B148C]">
                {t.footer.trackOrder}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('/wishlist')} className="hover:text-[#5B148C]">
                {t.footer.wishlist}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-sm font-bold text-[#15111E]">{t.footer.policiesCol}</h4>
          <ul className="space-y-2 text-sm text-[#5A546B]">
            <li>
              <button type="button" onClick={() => onNavigate('/about')} className="hover:text-[#5B148C]">
                {t.footer.about}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('/policies/shipping')} className="hover:text-[#5B148C]">
                {t.footer.shipping}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('/policies/returns')} className="hover:text-[#5B148C]">
                {t.footer.returns}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('/policies/privacy')} className="hover:text-[#5B148C]">
                {t.footer.privacy}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('/policies/terms')} className="hover:text-[#5B148C]">
                {t.footer.terms}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-bold text-[#15111E]">{t.footer.contactCol}</h4>
          <div className="space-y-2 text-sm text-[#5A546B]">
            <a
              href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
              dir="ltr"
              className="flex items-center gap-2 hover:text-[#5B148C]"
            >
              <Phone className="w-4 h-4 text-[#5B148C] shrink-0" />
              <span>{settings.contactPhone}</span>
            </a>
            <a
              href={`mailto:${settings.contactEmail}`}
              dir="ltr"
              className="flex items-center gap-2 hover:text-[#5B148C]"
            >
              <Mail className="w-4 h-4 text-[#5B148C] shrink-0" />
              <span>{settings.contactEmail}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E6E4EE] py-4 px-4 sm:px-6 text-xs text-[#5A546B] space-y-3">
        <div className="max-w-7xl mx-auto">
          <CountryLanguageBar compact />
        </div>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-[#E6E4EE]">
          <span>© {new Date().getFullYear()} {t.brandName} · Eileen Store. {t.footer.rights}</span>
          <span className="font-mono tabular-nums">{t.footer.currencyNote}</span>
        </div>
      </div>
    </footer>
  );
}
