// Localisation of catalogue data.
//
// `t` is the translate function from `@mx/i18n` (or `useT()`). It throws on a
// missing key, so there is no silent English fallback: if a translation is
// absent the operation fails loudly instead of shipping mixed-language copy.

export function localizeTier(tier, t) {
  const features = tier.featureKeys.map((key) => t(key));
  const inheritLabel = tier.inheritKey ? t(tier.inheritKey) : null;
  return {
    ...tier,
    name: t(tier.nameKey),
    price: t(tier.priceKey),
    desc: t(tier.descKey),
    inheritLabel,
    features,
  };
}

export function localizeService(service, t) {
  return {
    ...service,
    title: t(service.titleKey),
    tagline: t(service.taglineKey),
    tiers: service.tiers.map((tier) => localizeTier(tier, t)),
  };
}

export function localizeServices(services, t) {
  return services.map((service) => localizeService(service, t));
}
