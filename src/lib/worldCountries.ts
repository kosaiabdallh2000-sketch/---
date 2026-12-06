import type { SupportedLang } from './geoLocale';
import type { ShippingOptionSpeed, ShippingZone } from '../types/store';

export type CountryShippingRegion =
  | 'local'
  | 'levant'
  | 'gulf'
  | 'arab_other'
  | 'europe'
  | 'americas'
  | 'worldwide';

export interface WorldCountry {
  code: string;
  nameAr: string;
  nameEn: string;
  dialCode: string;
  currencyCode: string;
  currencySymbol: string;
  region: CountryShippingRegion;
  group: 'arab_gulf' | 'world';
}

export const DEFAULT_USD_FX_RATES: Record<string, number> = {
  USD: 1,
  ILS: 3.7,
  SAR: 3.75,
  AED: 3.6725,
  KWD: 0.307,
  QAR: 3.64,
  BHD: 0.376,
  OMR: 0.385,
  JOD: 0.709,
  EGP: 49.5,
  LBP: 89500,
  IQD: 1310,
  MAD: 9.95,
  TND: 3.12,
  DZD: 134.5,
  LYD: 4.85,
  EUR: 0.92,
  GBP: 0.79,
  CHF: 0.88,
  TRY: 34.5,
  CAD: 1.39,
  AUD: 1.54,
  NZD: 1.67,
  JPY: 152,
  CNY: 7.22,
  KRW: 1385,
  INR: 84.3,
  PKR: 278,
  MYR: 4.42,
  IDR: 15750,
  SGD: 1.33,
  SEK: 10.7,
  NOK: 11.0,
  DKK: 6.86,
  PLN: 4.02,
  BRL: 5.75,
  MXN: 20.1,
  ZAR: 17.8,
  NGN: 1650,
  RUB: 97,
};

export interface ShippingTierProfile {
  zoneIds: string[];
  feeUsd: number;
  expressFeeUsd: number;
  freeShippingThresholdUsd: number;
  estimatedDaysAr: string;
  estimatedDaysEn: string;
  expressDaysAr: string;
  expressDaysEn: string;
}

export const SHIPPING_TIER_BY_REGION: Record<CountryShippingRegion, ShippingTierProfile> = {
  local: {
    zoneIds: ['zone_palestine_local'],
    feeUsd: 5,
    expressFeeUsd: 12,
    freeShippingThresholdUsd: 90,
    estimatedDaysAr: '1–3 أيام عمل',
    estimatedDaysEn: '1–3 business days',
    expressDaysAr: '24–48 ساعة عمل',
    expressDaysEn: '1–2 business days',
  },
  levant: {
    zoneIds: ['zone_jordan_levant'],
    feeUsd: 12,
    expressFeeUsd: 22,
    freeShippingThresholdUsd: 140,
    estimatedDaysAr: '3–5 أيام عمل',
    estimatedDaysEn: '3–5 business days',
    expressDaysAr: '2–3 أيام عمل',
    expressDaysEn: '2–3 business days',
  },
  gulf: {
    zoneIds: ['zone_gulf'],
    feeUsd: 15,
    expressFeeUsd: 25,
    freeShippingThresholdUsd: 150,
    estimatedDaysAr: '3–6 أيام عمل',
    estimatedDaysEn: '3–6 business days',
    expressDaysAr: '2–4 أيام عمل',
    expressDaysEn: '2–4 business days',
  },
  arab_other: {
    zoneIds: ['zone_jordan_levant', 'zone_gulf', 'zone_worldwide'],
    feeUsd: 17,
    expressFeeUsd: 28,
    freeShippingThresholdUsd: 170,
    estimatedDaysAr: '4–7 أيام عمل',
    estimatedDaysEn: '4–7 business days',
    expressDaysAr: '2–4 أيام عمل',
    expressDaysEn: '2–4 business days',
  },
  europe: {
    zoneIds: ['zone_europe'],
    feeUsd: 18,
    expressFeeUsd: 30,
    freeShippingThresholdUsd: 180,
    estimatedDaysAr: '5–8 أيام عمل',
    estimatedDaysEn: '5–8 business days',
    expressDaysAr: '3–4 أيام عمل',
    expressDaysEn: '3–4 business days',
  },
  americas: {
    zoneIds: ['zone_north_america'],
    feeUsd: 22,
    expressFeeUsd: 35,
    freeShippingThresholdUsd: 200,
    estimatedDaysAr: '6–10 أيام عمل',
    estimatedDaysEn: '6–10 business days',
    expressDaysAr: '3–5 أيام عمل',
    expressDaysEn: '3–5 business days',
  },
  worldwide: {
    zoneIds: ['zone_worldwide'],
    feeUsd: 24,
    expressFeeUsd: 38,
    freeShippingThresholdUsd: 220,
    estimatedDaysAr: '7–12 يوم عمل',
    estimatedDaysEn: '7–12 business days',
    expressDaysAr: '4–6 أيام عمل',
    expressDaysEn: '4–6 business days',
  },
};

export const WORLD_COUNTRIES: WorldCountry[] = [
  // === Arab & Gulf Countries (Listed first for regional prominence) ===
  { code: 'PS', nameAr: 'فلسطين', nameEn: 'Palestine', dialCode: '+970', currencyCode: 'ILS', currencySymbol: '₪', region: 'local', group: 'arab_gulf' },
  { code: 'SA', nameAr: 'المملكة العربية السعودية', nameEn: 'Saudi Arabia', dialCode: '+966', currencyCode: 'SAR', currencySymbol: 'ر.س', region: 'gulf', group: 'arab_gulf' },
  { code: 'AE', nameAr: 'الإمارات العربية المتحدة', nameEn: 'United Arab Emirates', dialCode: '+971', currencyCode: 'AED', currencySymbol: 'د.إ', region: 'gulf', group: 'arab_gulf' },
  { code: 'KW', nameAr: 'الكويت', nameEn: 'Kuwait', dialCode: '+965', currencyCode: 'KWD', currencySymbol: 'د.ك', region: 'gulf', group: 'arab_gulf' },
  { code: 'QA', nameAr: 'قطر', nameEn: 'Qatar', dialCode: '+974', currencyCode: 'QAR', currencySymbol: 'ر.ق', region: 'gulf', group: 'arab_gulf' },
  { code: 'BH', nameAr: 'البحرين', nameEn: 'Bahrain', dialCode: '+973', currencyCode: 'BHD', currencySymbol: 'د.ب', region: 'gulf', group: 'arab_gulf' },
  { code: 'OM', nameAr: 'سلطنة عُمان', nameEn: 'Oman', dialCode: '+968', currencyCode: 'OMR', currencySymbol: 'ر.ع', region: 'gulf', group: 'arab_gulf' },
  { code: 'JO', nameAr: 'الأردن', nameEn: 'Jordan', dialCode: '+962', currencyCode: 'JOD', currencySymbol: 'د.أ', region: 'levant', group: 'arab_gulf' },
  { code: 'EG', nameAr: 'مصر', nameEn: 'Egypt', dialCode: '+20', currencyCode: 'EGP', currencySymbol: 'ج.م', region: 'arab_other', group: 'arab_gulf' },
  { code: 'LB', nameAr: 'لبنان', nameEn: 'Lebanon', dialCode: '+961', currencyCode: 'USD', currencySymbol: '$', region: 'levant', group: 'arab_gulf' },
  { code: 'IQ', nameAr: 'العراق', nameEn: 'Iraq', dialCode: '+964', currencyCode: 'USD', currencySymbol: '$', region: 'levant', group: 'arab_gulf' },
  { code: 'SY', nameAr: 'سوريا', nameEn: 'Syria', dialCode: '+963', currencyCode: 'USD', currencySymbol: '$', region: 'levant', group: 'arab_gulf' },
  { code: 'MA', nameAr: 'المغرب', nameEn: 'Morocco', dialCode: '+212', currencyCode: 'MAD', currencySymbol: 'د.م', region: 'arab_other', group: 'arab_gulf' },
  { code: 'TN', nameAr: 'تونس', nameEn: 'Tunisia', dialCode: '+216', currencyCode: 'TND', currencySymbol: 'د.ت', region: 'arab_other', group: 'arab_gulf' },
  { code: 'DZ', nameAr: 'الجزائر', nameEn: 'Algeria', dialCode: '+213', currencyCode: 'DZD', currencySymbol: 'د.ج', region: 'arab_other', group: 'arab_gulf' },
  { code: 'LY', nameAr: 'ليبيا', nameEn: 'Libya', dialCode: '+218', currencyCode: 'LYD', currencySymbol: 'د.ل', region: 'arab_other', group: 'arab_gulf' },
  { code: 'YE', nameAr: 'اليمن', nameEn: 'Yemen', dialCode: '+967', currencyCode: 'USD', currencySymbol: '$', region: 'arab_other', group: 'arab_gulf' },
  { code: 'SD', nameAr: 'السودان', nameEn: 'Sudan', dialCode: '+249', currencyCode: 'USD', currencySymbol: '$', region: 'arab_other', group: 'arab_gulf' },
  { code: 'MR', nameAr: 'موريتانيا', nameEn: 'Mauritania', dialCode: '+222', currencyCode: 'USD', currencySymbol: '$', region: 'arab_other', group: 'arab_gulf' },
  { code: 'SO', nameAr: 'الصومال', nameEn: 'Somalia', dialCode: '+252', currencyCode: 'USD', currencySymbol: '$', region: 'arab_other', group: 'arab_gulf' },
  { code: 'DJ', nameAr: 'جيبوتي', nameEn: 'Djibouti', dialCode: '+253', currencyCode: 'USD', currencySymbol: '$', region: 'arab_other', group: 'arab_gulf' },
  { code: 'KM', nameAr: 'جزر القمر', nameEn: 'Comoros', dialCode: '+269', currencyCode: 'USD', currencySymbol: '$', region: 'arab_other', group: 'arab_gulf' },

  // === Rest of the World (Alphabetical by English name for comprehensive global coverage) ===
  { code: 'AF', nameAr: 'أفغانستان', nameEn: 'Afghanistan', dialCode: '+93', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'AL', nameAr: 'ألبانيا', nameEn: 'Albania', dialCode: '+355', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'AD', nameAr: 'أندورا', nameEn: 'Andorra', dialCode: '+376', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'AO', nameAr: 'أنغولا', nameEn: 'Angola', dialCode: '+244', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'AG', nameAr: 'أنتيغوا وباربودا', nameEn: 'Antigua and Barbuda', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'AR', nameAr: 'الأرجنتين', nameEn: 'Argentina', dialCode: '+54', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'AM', nameAr: 'أرمينيا', nameEn: 'Armenia', dialCode: '+374', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'AU', nameAr: 'أستراليا', nameEn: 'Australia', dialCode: '+61', currencyCode: 'AUD', currencySymbol: 'A$', region: 'worldwide', group: 'world' },
  { code: 'AT', nameAr: 'النمسا', nameEn: 'Austria', dialCode: '+43', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'AZ', nameAr: 'أذربيجان', nameEn: 'Azerbaijan', dialCode: '+994', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'BS', nameAr: 'الباهاماس', nameEn: 'Bahamas', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'BD', nameAr: 'بنغلاديش', nameEn: 'Bangladesh', dialCode: '+880', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'BB', nameAr: 'باربادوس', nameEn: 'Barbados', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'BY', nameAr: 'بيلاروسيا', nameEn: 'Belarus', dialCode: '+375', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'BE', nameAr: 'بلجيكا', nameEn: 'Belgium', dialCode: '+32', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'BZ', nameAr: 'بليز', nameEn: 'Belize', dialCode: '+501', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'BJ', nameAr: 'بنين', nameEn: 'Benin', dialCode: '+229', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'BT', nameAr: 'بوتان', nameEn: 'Bhutan', dialCode: '+975', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'BO', nameAr: 'بوليفيا', nameEn: 'Bolivia', dialCode: '+591', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'BA', nameAr: 'البوسنة والهرسك', nameEn: 'Bosnia and Herzegovina', dialCode: '+387', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'BW', nameAr: 'بوتسوانا', nameEn: 'Botswana', dialCode: '+267', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'BR', nameAr: 'البرازيل', nameEn: 'Brazil', dialCode: '+55', currencyCode: 'BRL', currencySymbol: 'R$', region: 'americas', group: 'world' },
  { code: 'BN', nameAr: 'بروناي', nameEn: 'Brunei', dialCode: '+673', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'BG', nameAr: 'بلغاريا', nameEn: 'Bulgaria', dialCode: '+359', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'BF', nameAr: 'بوركينا فاسو', nameEn: 'Burkina Faso', dialCode: '+226', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'BI', nameAr: 'بوروندي', nameEn: 'Burundi', dialCode: '+257', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'CV', nameAr: 'الرأس الأخضر', nameEn: 'Cabo Verde', dialCode: '+238', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'KH', nameAr: 'كمبوديا', nameEn: 'Cambodia', dialCode: '+855', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'CM', nameAr: 'الكاميرون', nameEn: 'Cameroon', dialCode: '+237', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'CA', nameAr: 'كندا', nameEn: 'Canada', dialCode: '+1', currencyCode: 'CAD', currencySymbol: 'CA$', region: 'americas', group: 'world' },
  { code: 'CF', nameAr: 'جمهورية أفريقيا الوسطى', nameEn: 'Central African Republic', dialCode: '+236', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'TD', nameAr: 'تشاد', nameEn: 'Chad', dialCode: '+235', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'CL', nameAr: 'تشيلي', nameEn: 'Chile', dialCode: '+56', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'CN', nameAr: 'الصين', nameEn: 'China', dialCode: '+86', currencyCode: 'CNY', currencySymbol: '¥', region: 'worldwide', group: 'world' },
  { code: 'CO', nameAr: 'كولومبيا', nameEn: 'Colombia', dialCode: '+57', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'CG', nameAr: 'الكونغو', nameEn: 'Congo', dialCode: '+242', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'CD', nameAr: 'الكونغو الديمقراطية', nameEn: 'DR Congo', dialCode: '+243', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'CR', nameAr: 'كوستاريكا', nameEn: 'Costa Rica', dialCode: '+506', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'CI', nameAr: 'ساحل العاج', nameEn: "Côte d'Ivoire", dialCode: '+225', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'HR', nameAr: 'كرواتيا', nameEn: 'Croatia', dialCode: '+385', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'CU', nameAr: 'كوبا', nameEn: 'Cuba', dialCode: '+53', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'CY', nameAr: 'قبرص', nameEn: 'Cyprus', dialCode: '+357', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'CZ', nameAr: 'التشيك', nameEn: 'Czechia', dialCode: '+420', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'DK', nameAr: 'الدنمارك', nameEn: 'Denmark', dialCode: '+45', currencyCode: 'DKK', currencySymbol: 'kr', region: 'europe', group: 'world' },
  { code: 'DM', nameAr: 'دومينيكا', nameEn: 'Dominica', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'DO', nameAr: 'جمهورية الدومينيكان', nameEn: 'Dominican Republic', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'EC', nameAr: 'الإكوادور', nameEn: 'Ecuador', dialCode: '+593', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'SV', nameAr: 'السلفادور', nameEn: 'El Salvador', dialCode: '+503', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'GQ', nameAr: 'غينيا الاستوائية', nameEn: 'Equatorial Guinea', dialCode: '+240', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'ER', nameAr: 'إريتريا', nameEn: 'Eritrea', dialCode: '+291', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'EE', nameAr: 'إستونيا', nameEn: 'Estonia', dialCode: '+372', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'SZ', nameAr: 'إسواتيني', nameEn: 'Eswatini', dialCode: '+268', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'ET', nameAr: 'إثيوبيا', nameEn: 'Ethiopia', dialCode: '+251', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'FJ', nameAr: 'فيجي', nameEn: 'Fiji', dialCode: '+679', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'FI', nameAr: 'فنلندا', nameEn: 'Finland', dialCode: '+358', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'FR', nameAr: 'فرنسا', nameEn: 'France', dialCode: '+33', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'GA', nameAr: 'الغابون', nameEn: 'Gabon', dialCode: '+241', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'GM', nameAr: 'غامبيا', nameEn: 'Gambia', dialCode: '+220', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'GE', nameAr: 'جورجيا', nameEn: 'Georgia', dialCode: '+995', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'DE', nameAr: 'ألمانيا', nameEn: 'Germany', dialCode: '+49', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'GH', nameAr: 'غانا', nameEn: 'Ghana', dialCode: '+233', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'GR', nameAr: 'اليونان', nameEn: 'Greece', dialCode: '+30', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'GD', nameAr: 'غرينادا', nameEn: 'Grenada', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'GT', nameAr: 'غواتيمالا', nameEn: 'Guatemala', dialCode: '+502', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'GN', nameAr: 'غينيا', nameEn: 'Guinea', dialCode: '+224', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'GW', nameAr: 'غينيا بيساو', nameEn: 'Guinea-Bissau', dialCode: '+245', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'GY', nameAr: 'غيانا', nameEn: 'Guyana', dialCode: '+592', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'HT', nameAr: 'هايتي', nameEn: 'Haiti', dialCode: '+509', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'HN', nameAr: 'هندوراس', nameEn: 'Honduras', dialCode: '+504', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'HK', nameAr: 'هونغ كونغ', nameEn: 'Hong Kong', dialCode: '+852', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'HU', nameAr: 'المجر', nameEn: 'Hungary', dialCode: '+36', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'IS', nameAr: 'آيسلندا', nameEn: 'Iceland', dialCode: '+354', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'IN', nameAr: 'الهند', nameEn: 'India', dialCode: '+91', currencyCode: 'INR', currencySymbol: '₹', region: 'worldwide', group: 'world' },
  { code: 'ID', nameAr: 'إندونيسيا', nameEn: 'Indonesia', dialCode: '+62', currencyCode: 'IDR', currencySymbol: 'Rp', region: 'worldwide', group: 'world' },
  { code: 'IR', nameAr: 'إيران', nameEn: 'Iran', dialCode: '+98', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'IE', nameAr: 'أيرلندا', nameEn: 'Ireland', dialCode: '+353', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'IT', nameAr: 'إيطاليا', nameEn: 'Italy', dialCode: '+39', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'JM', nameAr: 'جامايكا', nameEn: 'Jamaica', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'JP', nameAr: 'اليابان', nameEn: 'Japan', dialCode: '+81', currencyCode: 'JPY', currencySymbol: '¥', region: 'worldwide', group: 'world' },
  { code: 'KZ', nameAr: 'كازاخستان', nameEn: 'Kazakhstan', dialCode: '+7', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'KE', nameAr: 'كينيا', nameEn: 'Kenya', dialCode: '+254', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'KI', nameAr: 'كيريباتي', nameEn: 'Kiribati', dialCode: '+686', currencyCode: 'AUD', currencySymbol: 'A$', region: 'worldwide', group: 'world' },
  { code: 'KR', nameAr: 'كوريا الجنوبية', nameEn: 'South Korea', dialCode: '+82', currencyCode: 'KRW', currencySymbol: '₩', region: 'worldwide', group: 'world' },
  { code: 'XK', nameAr: 'كوسوفو', nameEn: 'Kosovo', dialCode: '+383', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'KG', nameAr: 'قيرغيزستان', nameEn: 'Kyrgyzstan', dialCode: '+996', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'LA', nameAr: 'لاوس', nameEn: 'Laos', dialCode: '+856', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'LV', nameAr: 'لاتفيا', nameEn: 'Latvia', dialCode: '+371', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'LS', nameAr: 'ليسوتو', nameEn: 'Lesotho', dialCode: '+266', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'LR', nameAr: 'ليبيريا', nameEn: 'Liberia', dialCode: '+231', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'LI', nameAr: 'ليختنشتاين', nameEn: 'Liechtenstein', dialCode: '+423', currencyCode: 'CHF', currencySymbol: 'CHF', region: 'europe', group: 'world' },
  { code: 'LT', nameAr: 'ليتوانيا', nameEn: 'Lithuania', dialCode: '+370', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'LU', nameAr: 'لوكسمبورغ', nameEn: 'Luxembourg', dialCode: '+352', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'MG', nameAr: 'مدغشقر', nameEn: 'Madagascar', dialCode: '+261', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'MW', nameAr: 'مالاوي', nameEn: 'Malawi', dialCode: '+265', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'MY', nameAr: 'ماليزيا', nameEn: 'Malaysia', dialCode: '+60', currencyCode: 'MYR', currencySymbol: 'RM', region: 'worldwide', group: 'world' },
  { code: 'MV', nameAr: 'المالديف', nameEn: 'Maldives', dialCode: '+960', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'ML', nameAr: 'مالي', nameEn: 'Mali', dialCode: '+223', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'MT', nameAr: 'مالطا', nameEn: 'Malta', dialCode: '+356', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'MH', nameAr: 'جزر مارشال', nameEn: 'Marshall Islands', dialCode: '+692', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'MU', nameAr: 'موريشيوس', nameEn: 'Mauritius', dialCode: '+230', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'MX', nameAr: 'المكسيك', nameEn: 'Mexico', dialCode: '+52', currencyCode: 'MXN', currencySymbol: 'MX$', region: 'americas', group: 'world' },
  { code: 'FM', nameAr: 'ميكرونيزيا', nameEn: 'Micronesia', dialCode: '+691', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'MD', nameAr: 'مولدوفا', nameEn: 'Moldova', dialCode: '+373', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'MC', nameAr: 'موناكو', nameEn: 'Monaco', dialCode: '+377', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'MN', nameAr: 'منغوليا', nameEn: 'Mongolia', dialCode: '+976', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'ME', nameAr: 'الجبل الأسود', nameEn: 'Montenegro', dialCode: '+382', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'MZ', nameAr: 'موزمبيق', nameEn: 'Mozambique', dialCode: '+258', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'MM', nameAr: 'ميانمار', nameEn: 'Myanmar', dialCode: '+95', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'NA', nameAr: 'ناميبيا', nameEn: 'Namibia', dialCode: '+264', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'NR', nameAr: 'ناورو', nameEn: 'Nauru', dialCode: '+674', currencyCode: 'AUD', currencySymbol: 'A$', region: 'worldwide', group: 'world' },
  { code: 'NP', nameAr: 'نيبال', nameEn: 'Nepal', dialCode: '+977', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'NL', nameAr: 'هولندا', nameEn: 'Netherlands', dialCode: '+31', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'NZ', nameAr: 'نيوزيلندا', nameEn: 'New Zealand', dialCode: '+64', currencyCode: 'NZD', currencySymbol: 'NZ$', region: 'worldwide', group: 'world' },
  { code: 'NI', nameAr: 'نيكاراغوا', nameEn: 'Nicaragua', dialCode: '+505', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'NE', nameAr: 'النيجر', nameEn: 'Niger', dialCode: '+227', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'NG', nameAr: 'نيجيريا', nameEn: 'Nigeria', dialCode: '+234', currencyCode: 'NGN', currencySymbol: '₦', region: 'worldwide', group: 'world' },
  { code: 'MK', nameAr: 'مقدونيا الشمالية', nameEn: 'North Macedonia', dialCode: '+389', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'NO', nameAr: 'النرويج', nameEn: 'Norway', dialCode: '+47', currencyCode: 'NOK', currencySymbol: 'kr', region: 'europe', group: 'world' },
  { code: 'PK', nameAr: 'باكستان', nameEn: 'Pakistan', dialCode: '+92', currencyCode: 'PKR', currencySymbol: '₨', region: 'worldwide', group: 'world' },
  { code: 'PW', nameAr: 'بالاو', nameEn: 'Palau', dialCode: '+680', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'PA', nameAr: 'بنما', nameEn: 'Panama', dialCode: '+507', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'PG', nameAr: 'بابوا غينيا الجديدة', nameEn: 'Papua New Guinea', dialCode: '+675', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'PY', nameAr: 'باراغواي', nameEn: 'Paraguay', dialCode: '+595', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'PE', nameAr: 'بيرو', nameEn: 'Peru', dialCode: '+51', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'PH', nameAr: 'الفلبين', nameEn: 'Philippines', dialCode: '+63', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'PL', nameAr: 'بولندا', nameEn: 'Poland', dialCode: '+48', currencyCode: 'PLN', currencySymbol: 'zł', region: 'europe', group: 'world' },
  { code: 'PT', nameAr: 'البرتغال', nameEn: 'Portugal', dialCode: '+351', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'RO', nameAr: 'رومانيا', nameEn: 'Romania', dialCode: '+40', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'RU', nameAr: 'روسيا', nameEn: 'Russia', dialCode: '+7', currencyCode: 'RUB', currencySymbol: '₽', region: 'worldwide', group: 'world' },
  { code: 'RW', nameAr: 'رواندا', nameEn: 'Rwanda', dialCode: '+250', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'KN', nameAr: 'سانت كيتس ونيفيس', nameEn: 'Saint Kitts and Nevis', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'LC', nameAr: 'سانت لوسيا', nameEn: 'Saint Lucia', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'VC', nameAr: 'سانت فنسنت والغرينادين', nameEn: 'Saint Vincent and the Grenadines', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'WS', nameAr: 'ساموا', nameEn: 'Samoa', dialCode: '+685', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'SM', nameAr: 'سان مارينو', nameEn: 'San Marino', dialCode: '+378', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'ST', nameAr: 'ساو تومي وبرينسيبي', nameEn: 'São Tomé and Príncipe', dialCode: '+239', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'SN', nameAr: 'السنغال', nameEn: 'Senegal', dialCode: '+221', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'RS', nameAr: 'صربيا', nameEn: 'Serbia', dialCode: '+381', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'SC', nameAr: 'سيشل', nameEn: 'Seychelles', dialCode: '+248', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'SL', nameAr: 'سيراليون', nameEn: 'Sierra Leone', dialCode: '+232', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'SG', nameAr: 'سنغافورة', nameEn: 'Singapore', dialCode: '+65', currencyCode: 'SGD', currencySymbol: 'S$', region: 'worldwide', group: 'world' },
  { code: 'SK', nameAr: 'سلوفاكيا', nameEn: 'Slovakia', dialCode: '+421', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'SI', nameAr: 'سلوفينيا', nameEn: 'Slovenia', dialCode: '+386', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'SB', nameAr: 'جزر سليمان', nameEn: 'Solomon Islands', dialCode: '+677', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'ZA', nameAr: 'جنوب أفريقيا', nameEn: 'South Africa', dialCode: '+27', currencyCode: 'ZAR', currencySymbol: 'R', region: 'worldwide', group: 'world' },
  { code: 'SS', nameAr: 'جنوب السودان', nameEn: 'South Sudan', dialCode: '+211', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'ES', nameAr: 'إسبانيا', nameEn: 'Spain', dialCode: '+34', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'LK', nameAr: 'سريلانكا', nameEn: 'Sri Lanka', dialCode: '+94', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'SR', nameAr: 'سورينام', nameEn: 'Suriname', dialCode: '+597', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'SE', nameAr: 'السويد', nameEn: 'Sweden', dialCode: '+46', currencyCode: 'SEK', currencySymbol: 'kr', region: 'europe', group: 'world' },
  { code: 'CH', nameAr: 'سويسرا', nameEn: 'Switzerland', dialCode: '+41', currencyCode: 'CHF', currencySymbol: 'CHF', region: 'europe', group: 'world' },
  { code: 'TW', nameAr: 'تايوان', nameEn: 'Taiwan', dialCode: '+886', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'TJ', nameAr: 'طاجيكستان', nameEn: 'Tajikistan', dialCode: '+992', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'TZ', nameAr: 'تنزانيا', nameEn: 'Tanzania', dialCode: '+255', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'TH', nameAr: 'تايلاند', nameEn: 'Thailand', dialCode: '+66', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'TL', nameAr: 'تيمور الشرقية', nameEn: 'Timor-Leste', dialCode: '+670', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'TG', nameAr: 'توغو', nameEn: 'Togo', dialCode: '+228', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'TO', nameAr: 'تونغا', nameEn: 'Tonga', dialCode: '+676', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'TT', nameAr: 'ترينيداد وتوباغو', nameEn: 'Trinidad and Tobago', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'TR', nameAr: 'تركيا', nameEn: 'Turkey', dialCode: '+90', currencyCode: 'TRY', currencySymbol: '₺', region: 'europe', group: 'world' },
  { code: 'TM', nameAr: 'تركمانستان', nameEn: 'Turkmenistan', dialCode: '+993', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'TV', nameAr: 'توفالو', nameEn: 'Tuvalu', dialCode: '+688', currencyCode: 'AUD', currencySymbol: 'A$', region: 'worldwide', group: 'world' },
  { code: 'UG', nameAr: 'أوغندا', nameEn: 'Uganda', dialCode: '+256', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'UA', nameAr: 'أوكرانيا', nameEn: 'Ukraine', dialCode: '+380', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'GB', nameAr: 'المملكة المتحدة', nameEn: 'United Kingdom', dialCode: '+44', currencyCode: 'GBP', currencySymbol: '£', region: 'europe', group: 'world' },
  { code: 'US', nameAr: 'الولايات المتحدة الأمريكية', nameEn: 'United States', dialCode: '+1', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'UY', nameAr: 'أوروغواي', nameEn: 'Uruguay', dialCode: '+598', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'UZ', nameAr: 'أوزبكستان', nameEn: 'Uzbekistan', dialCode: '+998', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'VU', nameAr: 'فانواتو', nameEn: 'Vanuatu', dialCode: '+678', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'VA', nameAr: 'الفاتيكان', nameEn: 'Vatican City', dialCode: '+39', currencyCode: 'EUR', currencySymbol: '€', region: 'europe', group: 'world' },
  { code: 'VE', nameAr: 'فنزويلا', nameEn: 'Venezuela', dialCode: '+58', currencyCode: 'USD', currencySymbol: '$', region: 'americas', group: 'world' },
  { code: 'VN', nameAr: 'فيتنام', nameEn: 'Vietnam', dialCode: '+84', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'ZM', nameAr: 'زامبيا', nameEn: 'Zambia', dialCode: '+260', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
  { code: 'ZW', nameAr: 'زيمبابوي', nameEn: 'Zimbabwe', dialCode: '+263', currencyCode: 'USD', currencySymbol: '$', region: 'worldwide', group: 'world' },
];

export function findCountryByCode(code?: string | null): WorldCountry | undefined {
  const cc = (code || '').trim().toUpperCase();
  if (!cc) return undefined;
  return WORLD_COUNTRIES.find((c) => c.code === cc);
}

export function getDefaultCountryForLocale(
  geoCountryCode?: string | null,
  lang: SupportedLang = 'ar'
): WorldCountry {
  const geoMatch = findCountryByCode(geoCountryCode);
  if (geoMatch) return geoMatch;
  if (lang === 'fr') return findCountryByCode('FR')!;
  if (lang === 'de') return findCountryByCode('DE')!;
  if (lang === 'tr') return findCountryByCode('TR')!;
  if (lang === 'es') return findCountryByCode('ES')!;
  if (lang === 'en') return findCountryByCode('US')!;
  return findCountryByCode('PS')!;
}

export function getLocalizedCountryName(country: WorldCountry, lang: SupportedLang): string {
  if (lang === 'ar') return country.nameAr;
  if (lang === 'en') return country.nameEn;
  try {
    const dn = new Intl.DisplayNames([lang], { type: 'region' });
    const localized = dn.of(country.code);
    if (localized && localized !== country.code) return localized;
  } catch {
    // Fallback to English if Intl.DisplayNames is unavailable
  }
  return country.nameEn;
}

function translateDaysEn(daysEn: string, lang: SupportedLang): string {
  if (lang === 'en') return daysEn;
  const word =
    lang === 'fr'
      ? 'jours ouvrés'
      : lang === 'tr'
        ? 'iş günü'
        : lang === 'es'
          ? 'días hábiles'
          : 'Werktage';
  return daysEn.replace('business days', word);
}

export function resolveCountryShippingZone(
  country: WorldCountry,
  availableZones: ShippingZone[],
  lang: SupportedLang,
  shippingOption: ShippingOptionSpeed = 'standard'
): {
  effectiveZone: ShippingZone;
  firestoreZoneId: string;
  estimatedDays: string;
  standardDays: string;
  expressDays: string;
} {
  const tier = SHIPPING_TIER_BY_REGION[country.region];
  const countryOverride = availableZones.find(
    (z) =>
      z.isActive &&
      (z.countryCode?.toUpperCase() === country.code || z.id === `zone_country_${country.code}`)
  );
  const regionalMatch =
    availableZones.find((z) => z.isActive && tier.zoneIds.includes(z.id)) ||
    availableZones.find((z) => z.isActive && z.id === 'zone_worldwide') ||
    null;

  const matched = countryOverride || regionalMatch;

  const feeUsd = matched ? matched.feeUsd : tier.feeUsd;
  const expressFeeUsd =
    matched?.expressFeeUsd != null && matched.expressFeeUsd >= 0
      ? matched.expressFeeUsd
      : tier.expressFeeUsd;
  const freeShippingThresholdUsd =
    matched?.freeShippingThresholdUsd ?? tier.freeShippingThresholdUsd;

  const standardDaysAr = matched?.estimatedDaysTextAr || tier.estimatedDaysAr;
  const standardDaysEn = matched?.estimatedDaysTextEn || tier.estimatedDaysEn;
  const expressDaysAr = matched?.expressDaysTextAr || tier.expressDaysAr;
  const expressDaysEn = matched?.expressDaysTextEn || tier.expressDaysEn;

  const standardDays = lang === 'ar' ? standardDaysAr : translateDaysEn(standardDaysEn, lang);
  const expressDays = lang === 'ar' ? expressDaysAr : translateDaysEn(expressDaysEn, lang);

  const countryLabel = getLocalizedCountryName(country, lang);

  const effectiveZone: ShippingZone = {
    id: matched?.id || tier.zoneIds[0],
    nameAr: country.nameAr,
    nameEn: countryLabel,
    regionGroup: matched?.regionGroup || 'international',
    countryCode: country.code,
    feeUsd,
    expressFeeUsd,
    freeShippingThresholdUsd,
    estimatedDaysTextAr: standardDaysAr,
    estimatedDaysTextEn: standardDaysEn,
    expressDaysTextAr: expressDaysAr,
    expressDaysTextEn: expressDaysEn,
    isActive: true,
  };

  return {
    effectiveZone,
    firestoreZoneId: matched?.id || availableZones[0]?.id || tier.zoneIds[0],
    estimatedDays: shippingOption === 'express' ? expressDays : standardDays,
    standardDays,
    expressDays,
  };
}

export function formatConvertedPrice(
  amountUsd: number,
  currencyCode: string,
  rates: Record<string, number>,
  usdToIlsRate: number
): {
  currencyCode: string;
  rate: number;
  convertedAmount: number;
  formatted: string;
} {
  const code = (currencyCode || 'USD').toUpperCase();
  const rate =
    code === 'ILS'
      ? usdToIlsRate
      : rates[code] && rates[code] > 0
        ? rates[code]
        : DEFAULT_USD_FX_RATES[code] || 1;
  const convertedAmount = amountUsd * rate;

  const country = WORLD_COUNTRIES.find((c) => c.currencyCode === code);
  const symbol = country?.currencySymbol || code;

  if (code === 'ILS' || code === 'JPY' || code === 'KRW' || code === 'IQD' || code === 'LBP' || code === 'IDR') {
    return {
      currencyCode: code,
      rate,
      convertedAmount: Math.round(convertedAmount),
      formatted: `${Math.round(convertedAmount)} ${symbol}`,
    };
  }
  const decimals = code === 'KWD' || code === 'BHD' || code === 'OMR' || code === 'JOD' ? 3 : 2;
  return {
    currencyCode: code,
    rate,
    convertedAmount: Number(convertedAmount.toFixed(decimals)),
    formatted: `${convertedAmount.toFixed(decimals)} ${symbol}`,
  };
}

export function getUniqueDialCodeOptions(): Array<{
  dialCode: string;
  sampleCode: string;
  label: string;
}> {
  const map = new Map<string, { dialCode: string; sampleCode: string; names: string[] }>();
  for (const c of WORLD_COUNTRIES) {
    const existing = map.get(c.dialCode);
    if (existing) {
      if (existing.names.length < 2) existing.names.push(c.code);
    } else {
      map.set(c.dialCode, { dialCode: c.dialCode, sampleCode: c.code, names: [c.code] });
    }
  }
  return Array.from(map.values()).map((item) => ({
    dialCode: item.dialCode,
    sampleCode: item.sampleCode,
    label: `${item.dialCode} (${item.names.join('/')})`,
  }));
}
