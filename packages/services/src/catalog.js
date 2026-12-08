// Service catalogue — structure only.
//
// No copy, no images, no React. This file describes *what exists and what it
// costs*: ids, tier order, price ranges, presentation flags and how many
// features each tier has. Every human-readable string lives in
// `@mx/i18n` (SERVICE_STRINGS) and is addressed by the key builders below.
//
// Why split it out: the i18n build guard imports this file to prove that the
// catalogue and the translations agree. If a tier gains a feature and no
// translation is added, the guard fails the build.

export const CATALOG = [
  {
    id: 'web',
    tiers: [
      { priceRange: '$80', features: 5 },
      { priceRange: '$200', features: 5, highlight: true },
      { priceRange: '$150/mo', features: 8, phoenix: true },
    ],
  },
  {
    id: 'video',
    tiers: [
      { priceRange: '$150 – $225', features: 9 },
      { priceRange: '$2,400/mo', features: 6, highlight: true, phoenix: true },
    ],
  },
  {
    id: 'media-management',
    tiers: [
      { priceRange: '$65/d', features: 5 },
      { priceRange: '$1,200/mo', features: 5, highlight: true },
      { priceRange: '$2.5k+/mo', features: 8, highlight: true, phoenix: true },
    ],
  },
  {
    id: 'stream',
    tiers: [
      { priceRange: '$50/d', features: 6 },
      { priceRange: '$75/d', features: 4, highlight: true, phoenix: true },
    ],
  },
  {
    id: 'tech',
    tiers: [
      { priceRange: 'From $50', features: 8, highlight: true },
    ],
  },
];

// Tiers that inherit from the previous tier carry an `inherit` string.
// This is structure (a relationship), so it lives here rather than in copy.
const INHERITS = new Set(['web:2', 'web:3', 'video:2', 'media-management:2', 'media-management:3', 'stream:2']);

export const keys = {
  title: (id) => `svc.${id}.title`,
  tagline: (id) => `svc.${id}.tagline`,
  name: (id, n) => `svc.${id}.tier${n}.name`,
  price: (id, n) => `svc.${id}.tier${n}.price`,
  desc: (id, n) => `svc.${id}.tier${n}.desc`,
  inherit: (id, n) => `svc.${id}.tier${n}.inherit`,
  feature: (id, n, k) => `svc.${id}.tier${n}.f.${k}`,
};

export function tierHasInherit(id, n) {
  return INHERITS.has(`${id}:${n}`);
}

/**
 * Every key the catalogue will ask the i18n layer for, in display order.
 * The build guard compares this list against SERVICE_STRINGS.
 */
export function requiredServiceKeys() {
  const out = [];
  for (const service of CATALOG) {
    out.push(keys.title(service.id), keys.tagline(service.id));
    service.tiers.forEach((tier, i) => {
      const n = i + 1;
      out.push(keys.name(service.id, n), keys.price(service.id, n), keys.desc(service.id, n));
      if (tierHasInherit(service.id, n)) out.push(keys.inherit(service.id, n));
      for (let f = 1; f <= tier.features; f += 1) out.push(keys.feature(service.id, n, f));
    });
  }
  return out;
}

export const SERVICE_COUNT = CATALOG.length;
export const TIER_COUNT = CATALOG.reduce((sum, s) => sum + s.tiers.length, 0);
export const FEATURE_COUNT = CATALOG.reduce(
  (sum, s) => sum + s.tiers.reduce((t, tier) => t + tier.features, 0),
  0,
);
