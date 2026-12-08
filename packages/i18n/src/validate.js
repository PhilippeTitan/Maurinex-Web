// Translation integrity gate.
//
// Called at module load (so the app refuses to boot with a hole) and from the
// Vite i18n-guard plugin (so `npm run build` fails). There is deliberately no
// "fall back to English" path anywhere in this package: a missing locale is a
// bug, not a rendering decision.

import { LOCALES } from './locales.js';

function walk(dict, label, problems) {
  for (const [key, entry] of Object.entries(dict)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      problems.push(`${label}: "${key}" is not an object of locales`);
      continue;
    }
    for (const locale of LOCALES) {
      const value = entry[locale];
      if (typeof value !== 'string') {
        problems.push(`${label}: "${key}" is missing "${locale}"`);
      } else if (value.trim().length === 0) {
        problems.push(`${label}: "${key}" has an empty "${locale}"`);
      }
    }
    for (const extra of Object.keys(entry)) {
      if (!LOCALES.includes(extra)) {
        problems.push(`${label}: "${key}" declares unknown locale "${extra}"`);
      }
    }
  }
}

export function collectProblems(dict, label) {
  const problems = [];
  walk(dict, label, problems);
  return problems;
}

export function assertValid(dict, label) {
  const problems = collectProblems(dict, label);
  if (problems.length > 0) {
    const shown = problems.slice(0, 40).join('\n  ');
    const rest = problems.length > 40 ? `\n  …and ${problems.length - 40} more` : '';
    throw new Error(
      `[i18n] ${label} failed validation (${problems.length} problem(s)):\n  ${shown}${rest}`,
    );
  }
  return Object.keys(dict).length;
}

/**
 * Validates every dictionary and asserts that the service catalogue has an
 * entry for each key it will ask for. `requiredServiceKeys` is supplied by the
 * caller so this module stays free of catalogue imports (no cycles).
 */
export function validateI18n({ uiStrings, serviceStrings, requiredServiceKeys }) {
  const problems = [
    ...collectProblems(uiStrings, 'UI_STRINGS'),
    ...collectProblems(serviceStrings, 'SERVICE_STRINGS'),
  ];

  for (const key of requiredServiceKeys || []) {
    if (!Object.prototype.hasOwnProperty.call(serviceStrings, key)) {
      problems.push(`catalogue: "${key}" has no entry in SERVICE_STRINGS`);
    }
  }

  if (problems.length > 0) {
    const shown = problems.slice(0, 40).join('\n  ');
    const rest = problems.length > 40 ? `\n  …and ${problems.length - 40} more` : '';
    throw new Error(
      `[i18n] validation failed (${problems.length} problem(s)):\n  ${shown}${rest}`,
    );
  }

  return {
    uiKeys: Object.keys(uiStrings).length,
    serviceKeys: Object.keys(serviceStrings).length,
  };
}
