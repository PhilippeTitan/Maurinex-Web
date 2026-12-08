// The Maurinex service catalogue, assembled from three places:
//
//   catalog.js      structure — ids, tiers, price ranges, flags, feature counts
//   images.js       artwork bindings
//   @mx/i18n        all customer-facing copy (SERVICE_STRINGS)
//
// Every tier keeps its `*Key` fields so UI code can translate it. The plain
// English fields (`title`, `name`, `desc`, `features`, …) are derived from the
// English source and exist only for non-localised callers; never render them in
// a multi-language surface — use `localizeService` / `localizeTier`.

import { CATALOG, keys, tierHasInherit } from './catalog.js';
import { IMAGES } from './images.js';
import { SERVICE_STRINGS } from '@mx/i18n/services';

function en(key) {
  const entry = SERVICE_STRINGS[key];
  if (!entry || typeof entry.en !== 'string') {
    throw new Error(`[services] no English copy for "${key}"`);
  }
  return entry.en;
}

export const SERVICES = CATALOG.map((service) => {
  const titleKey = keys.title(service.id);
  const taglineKey = keys.tagline(service.id);

  const tiers = service.tiers.map((tier, index) => {
    const n = index + 1;
    const nameKey = keys.name(service.id, n);
    const priceKey = keys.price(service.id, n);
    const descKey = keys.desc(service.id, n);
    const inheritKey = tierHasInherit(service.id, n) ? keys.inherit(service.id, n) : null;
    const featureKeys = Array.from({ length: tier.features }, (_, f) =>
      keys.feature(service.id, n, f + 1),
    );

    return {
      index: n,
      priceRange: tier.priceRange,
      highlight: !!tier.highlight,
      phoenix: !!tier.phoenix,

      nameKey,
      priceKey,
      descKey,
      inheritKey,
      featureKeys,

      // English mirrors (non-localised callers only)
      name: en(nameKey),
      price: en(priceKey),
      desc: en(descKey),
      inheritLabel: inheritKey ? en(inheritKey) : null,
      features: featureKeys.map(en),
    };
  });

  return {
    id: service.id,
    image: IMAGES[service.id],
    titleKey,
    taglineKey,
    title: en(titleKey),
    tagline: en(taglineKey),
    tiers,
  };
});

export function findService(id) {
  return SERVICES.find((service) => service.id === id) || null;
}

export { SERVICE_COUNT, TIER_COUNT, FEATURE_COUNT } from './catalog.js';
