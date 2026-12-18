#!/usr/bin/env node
// Localization integrity check — dependency-free, runs in any Node 18+ environment.
//
//   node scripts/verify-i18n.mjs
//
// Fails (exit 1) when:
//   * a dictionary key is missing a locale, has an empty value, or declares an
//     unknown locale
//   * the service catalogue asks for a key the dictionary does not provide
//   * a string contains U+FFFD or a classic double-encoded UTF-8 sequence
//   * the monetary price register in catalog.js has drifted from the approved list
//   * the product name MAURINEX MEDIA SETUP is not verbatim in all supported locales
//   * a condition from the checklist register is missing from the English copy
//
// It does not replace human review of French wording or accents.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const load = (relative) => import(pathToFileURL(path.join(ROOT, relative)).href);

const { LOCALES } = await load('packages/i18n/src/locales.js');
const { UI_STRINGS } = await load('packages/i18n/src/strings.js');
const { SERVICE_STRINGS } = await load('packages/i18n/src/services.js');
const { CATALOG, requiredServiceKeys } = await load('packages/services/src/catalog.js');
const { collectProblems } = await load('packages/i18n/src/validate.js');

const problems = [];
const warnings = [];

// 1. Structural parity — every key has all supported non-empty locales.
for (const [label, dict] of [
  ['UI_STRINGS', UI_STRINGS],
  ['SERVICE_STRINGS', SERVICE_STRINGS],
]) {
  for (const problem of collectProblems(dict, label)) problems.push(problem);
}

// 2. The catalogue must have copy for every key it will request.
const required = requiredServiceKeys();
for (const key of required) {
  if (!Object.prototype.hasOwnProperty.call(SERVICE_STRINGS, key)) {
    problems.push(`catalogue: "${key}" has no entry in SERVICE_STRINGS`);
  }
}

// Extra service keys are not fatal, but flag them so dead copy can be removed.
const requiredSet = new Set(required);
for (const key of Object.keys(SERVICE_STRINGS)) {
  if (!requiredSet.has(key)) warnings.push(`SERVICE_STRINGS: "${key}" is not requested by the catalogue`);
}

// 3. Encoding guards.
const MOJIBAKE = /(Ã[\u0080-\u00BF]|Â[\u0080-\u00BF]|â€[\u0080-\u00BF]|â€™|â€œ|â€\u009D)/;
const allDictionaries = [
  ['UI_STRINGS', UI_STRINGS],
  ['SERVICE_STRINGS', SERVICE_STRINGS],
];

for (const [label, dict] of allDictionaries) {
  for (const [key, entry] of Object.entries(dict)) {
    for (const locale of LOCALES) {
      const value = entry[locale];
      if (typeof value !== 'string') continue;
      if (value.includes('\uFFFD')) {
        problems.push(`${label}: "${key}" [${locale}] contains U+FFFD`);
      }
      if (MOJIBAKE.test(value)) {
        problems.push(`${label}: "${key}" [${locale}] contains a double-encoded UTF-8 sequence`);
      }
    }
  }
}

// 4. Monetary register — business commitments stay verbatim.
const EXPECTED_PRICES = [
  '$80',
  '$200',
  '$150/mo',
  '$150 – $225',
  '$2,400/mo',
  '$65/d',
  '$1,200/mo',
  '$2.5k+/mo',
  '$50/d',
  '$75/d',
  'From $50',
];
const actualPrices = CATALOG.flatMap((service) => service.tiers.map((tier) => tier.priceRange));
if (JSON.stringify(actualPrices) !== JSON.stringify(EXPECTED_PRICES)) {
  problems.push(
    `catalog: price register drifted\n  expected: ${EXPECTED_PRICES.join(' | ')}\n  actual:   ${actualPrices.join(' | ')}`,
  );
}

// 5. Product name stays verbatim in every locale.
const mediaTitle = SERVICE_STRINGS['svc.media-management.title'];
for (const locale of LOCALES) {
  if (mediaTitle?.[locale] !== 'MAURINEX MEDIA SETUP') {
    problems.push(`product name: svc.media-management.title [${locale}] must be "MAURINEX MEDIA SETUP"`);
  }
}

// 6. Conditions register — mechanical presence check only.
const CONDITIONS = [
  '2 streams/week',
  '4 streams/week',
  '30s – 5m',
  '10–15m',
  '16:9, 9:16, 1:1',
  '2 final edits',
  '3 rounds',
  '3 Months',
  '30-day',
  '1 free remote follow-up',
  '2+ creators',
  '24/7',
  'Uncapped',
];
const englishCopy = Object.values(SERVICE_STRINGS).map((entry) => entry.en);
for (const condition of CONDITIONS) {
  if (!englishCopy.some((value) => value.includes(condition))) {
    problems.push(`conditions: "${condition}" is missing from the English service copy`);
  }
}

// 7. Report.
const counts = {
  locales: LOCALES.length,
  ui: Object.keys(UI_STRINGS).length,
  service: Object.keys(SERVICE_STRINGS).length,
  required: required.length,
  catalogueValues: actualPrices.length,
};

console.log('Maurinex i18n verification');
console.log(`  locales:            ${LOCALES.join(', ')}`);
console.log(`  UI strings:         ${counts.ui}`);
console.log(`  service strings:    ${counts.service}`);
console.log(`  catalogue requires: ${counts.required}`);
console.log(`  price register:     ${counts.catalogueValues} values`);

if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const warning of warnings) console.log(`  - ${warning}`);
}

if (problems.length > 0) {
  console.error(`\nFAILED (${problems.length} problem(s)):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log('\nOK — every key resolves in all supported locales.');
