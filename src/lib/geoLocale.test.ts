import { describe, expect, it } from 'vitest';
import {
  countryCodeToFlagEmoji,
  getCountryDisplayName,
  getDirectionForLang,
  mapCountryToLanguage,
} from './geoLocale';

describe('Geo IP Country & Language Mapping', () => {
  it('maps country codes to appropriate customer languages', () => {
    expect(mapCountryToLanguage('PS')).toBe('ar');
    expect(mapCountryToLanguage('JO')).toBe('ar');
    expect(mapCountryToLanguage('SA')).toBe('ar');
    expect(mapCountryToLanguage('US')).toBe('en');
    expect(mapCountryToLanguage('GB')).toBe('en');
    expect(mapCountryToLanguage('FR')).toBe('fr');
    expect(mapCountryToLanguage('TR')).toBe('tr');
    expect(mapCountryToLanguage('ES')).toBe('es');
    expect(mapCountryToLanguage('MX')).toBe('es');
    expect(mapCountryToLanguage('DE')).toBe('de');
    expect(mapCountryToLanguage('AT')).toBe('de');
  });

  it('falls back gracefully to browser language when country is unknown', () => {
    expect(mapCountryToLanguage(null, 'fr-FR')).toBe('fr');
    expect(mapCountryToLanguage('', 'en-US')).toBe('en');
    expect(mapCountryToLanguage(undefined, 'zz')).toBe('ar');
  });

  it('sets RTL only for Arabic and LTR for all other supported languages', () => {
    expect(getDirectionForLang('ar')).toBe('rtl');
    expect(getDirectionForLang('en')).toBe('ltr');
    expect(getDirectionForLang('fr')).toBe('ltr');
    expect(getDirectionForLang('tr')).toBe('ltr');
    expect(getDirectionForLang('es')).toBe('ltr');
    expect(getDirectionForLang('de')).toBe('ltr');
  });

  it('generates country flag emojis and localized country display names', () => {
    expect(countryCodeToFlagEmoji('PS')).toBe('🇵🇸');
    expect(countryCodeToFlagEmoji('US')).toBe('🇺🇸');
    expect(countryCodeToFlagEmoji('INVALID')).toBe('🌐');

    expect(getCountryDisplayName('PS', 'ar')).toBe('فلسطين');
    expect(getCountryDisplayName('PS', 'en')).toBe('Palestine');
    expect(getCountryDisplayName('PS', 'tr')).toBe('Filistin');
    expect(getCountryDisplayName(null, 'ar')).toBe('غير محدد');
    expect(getCountryDisplayName(null, 'en')).toBe('Unknown');
  });
});
