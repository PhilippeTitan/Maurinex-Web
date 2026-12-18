// Supported locales. This is the single list — nothing else may hard-code a
// language code. Adding a language means: add it here, then add a value for
// every key in ./strings.js and ./services.js. The build fails until you do.

export const LOCALES = ['en', 'fr'];

export const DEFAULT_LOCALE = 'en';

export const LANGUAGE_NAMES = {
  en: 'English',
  fr: 'Français',
};

export function isLocale(value) {
  return LOCALES.includes(value);
}
