// ─────────────────────────────────────────────────────────────────────────────
// MAURINEX i18n — EN · FR · ES · HT
//
// Copy lives in two dictionaries:
//   ./strings.js   UI chrome: nav, sections, buttons, pages, legal
//   ./services.js  the service catalogue (5 services · 11 tiers · 69 features)
//
// Rules:
//   * every key exists in all four locales, or the build fails (validate.js)
//   * `t()` throws on a missing key — there is no English fallback
//   * the language is persisted and mirrored onto <html lang>
// ─────────────────────────────────────────────────────────────────────────────

import React, { useState, createContext, useContext, useCallback, useEffect, useMemo } from 'react';
import { UI_STRINGS } from './strings.js';
import { SERVICE_STRINGS } from './services.js';
import { LOCALES, DEFAULT_LOCALE, LANGUAGE_NAMES, isLocale } from './locales.js';
import { validateI18n } from './validate.js';
import { requiredServiceKeys } from '@mx/services/catalog';

// Fail fast at import time. The Vite i18n-guard runs the same check at build
// time, so a broken dictionary cannot reach a bundle.
validateI18n({ uiStrings: UI_STRINGS, serviceStrings: SERVICE_STRINGS, requiredServiceKeys: requiredServiceKeys() });

export const STRINGS = Object.freeze({ ...UI_STRINGS, ...SERVICE_STRINGS });

export { LOCALES, DEFAULT_LOCALE, LANGUAGE_NAMES, isLocale };

const STORAGE_KEY = 'mx-lang';

function readStoredLang() {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY) || window.sessionStorage.getItem(STORAGE_KEY);
    return isLocale(stored) ? stored : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export const LangContext = createContext({ lang: DEFAULT_LOCALE, setLang: () => {} });

export const useLang = () => useContext(LangContext);

/**
 * Pure translation. Throws when the key is unknown or the locale is empty.
 * Prefer `useT()` inside components; use this in tests and non-React code.
 */
export function translate(key, lang = DEFAULT_LOCALE) {
  if (!isLocale(lang)) {
    throw new Error(`[i18n] unknown locale "${lang}"`);
  }
  const entry = STRINGS[key];
  if (!entry) {
    throw new Error(`[i18n] missing key "${key}"`);
  }
  const value = entry[lang];
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`[i18n] key "${key}" has no "${lang}" value`);
  }
  return value;
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLang);

  const setLang = useCallback((next) => {
    if (!isLocale(next)) return;
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      window.sessionStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage can be unavailable (private mode) — the state still changes */
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useT() {
  const { lang } = useLang();
  return useCallback((key) => translate(key, lang), [lang]);
}
