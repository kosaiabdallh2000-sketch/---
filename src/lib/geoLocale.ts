export type SupportedLang = 'ar' | 'en' | 'fr' | 'tr' | 'es' | 'de';

export interface GeoLocationInfo {
  ipMasked: string | null;
  countryCode: string | null;
  countryNameEn: string | null;
  city: string | null;
  language: SupportedLang;
  source: 'proxy-header' | 'ip-lookup' | 'browser-fallback';
}

export const SUPPORTED_LANGUAGES: Array<{
  code: SupportedLang;
  nativeLabel: string;
  dir: 'rtl' | 'ltr';
}> = [
  { code: 'ar', nativeLabel: 'العربية', dir: 'rtl' },
  { code: 'en', nativeLabel: 'English', dir: 'ltr' },
  { code: 'fr', nativeLabel: 'Français', dir: 'ltr' },
  { code: 'tr', nativeLabel: 'Türkçe', dir: 'ltr' },
  { code: 'es', nativeLabel: 'Español', dir: 'ltr' },
  { code: 'de', nativeLabel: 'Deutsch', dir: 'ltr' },
];

const ARABIC_COUNTRIES = new Set([
  'PS', 'JO', 'SA', 'AE', 'EG', 'KW', 'QA', 'BH', 'OM', 'LB',
  'SY', 'IQ', 'YE', 'MA', 'DZ', 'TN', 'LY', 'SD', 'MR', 'SO', 'DJ', 'KM',
]);
const FRENCH_COUNTRIES = new Set([
  'FR', 'BE', 'LU', 'MC', 'HT', 'SN', 'CI', 'CM', 'ML', 'BF', 'NE', 'TG', 'BJ', 'MG', 'CD', 'CG', 'GA', 'GN', 'TD', 'CF', 'BI', 'RW', 'MU',
]);
const TURKISH_COUNTRIES = new Set(['TR']);
const SPANISH_COUNTRIES = new Set([
  'ES', 'MX', 'AR', 'CO', 'CL', 'PE', 'VE', 'EC', 'GT', 'CU', 'BO', 'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA', 'UY', 'PR', 'GQ',
]);
const GERMAN_COUNTRIES = new Set(['DE', 'AT', 'CH', 'LI']);

export function isSupportedLang(val: string | null | undefined): val is SupportedLang {
  return val === 'ar' || val === 'en' || val === 'fr' || val === 'tr' || val === 'es' || val === 'de';
}

export function getDirectionForLang(lang: SupportedLang): 'rtl' | 'ltr' {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

export function mapCountryToLanguage(
  countryCode: string | null | undefined,
  browserLanguage?: string | null
): SupportedLang {
  const cc = (countryCode || '').trim().toUpperCase();
  if (ARABIC_COUNTRIES.has(cc)) return 'ar';
  if (FRENCH_COUNTRIES.has(cc)) return 'fr';
  if (TURKISH_COUNTRIES.has(cc)) return 'tr';
  if (SPANISH_COUNTRIES.has(cc)) return 'es';
  if (GERMAN_COUNTRIES.has(cc)) return 'de';
  if (/^[A-Z]{2}$/.test(cc)) return 'en';

  const nav = (browserLanguage || '').trim().toLowerCase();
  const base = nav.split('-')[0];
  if (isSupportedLang(base)) return base;
  return 'ar';
}

export function countryCodeToFlagEmoji(countryCode: string | null | undefined): string {
  const cc = (countryCode || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return '🌐';
  const codePoints = Array.from(cc).map((char) => 0x1f1e6 + char.charCodeAt(0) - 65);
  return String.fromCodePoint(...codePoints);
}

const PALESTINE_NAME_BY_LANG: Record<SupportedLang, string> = {
  ar: 'فلسطين',
  en: 'Palestine',
  fr: 'Palestine',
  tr: 'Filistin',
  es: 'Palestina',
  de: 'Palästina',
};

export function getCountryDisplayName(
  countryCode: string | null | undefined,
  lang: SupportedLang,
  fallbackName?: string | null
): string {
  const cc = (countryCode || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) {
    return fallbackName || (lang === 'ar' ? 'غير محدد' : 'Unknown');
  }
  if (cc === 'PS') {
    return PALESTINE_NAME_BY_LANG[lang];
  }
  try {
    const dn = new Intl.DisplayNames([lang], { type: 'region' });
    const formatted = dn.of(cc);
    if (formatted) return formatted;
  } catch {
    // Fallback below if Intl.DisplayNames is unavailable
  }
  return fallbackName || cc;
}
