import React, { useEffect, useMemo, useState } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';
import { SERVICES } from './data/services';
import MetallicWordmark from './components/MetallicWordmark';

const ArrowRight = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

function translateOr(t, key, fallback) {
  const value = t(key);
  return value === key ? fallback : value;
}

function getTierTranslationId(serviceId) {
  return serviceId === 'media-management' ? 'media' : serviceId;
}

function getLocalizedTier(tier, serviceId, tierIndex, t) {
  const svcKey = getTierTranslationId(serviceId);
  const name = translateOr(t, `svc.${svcKey}.tier${tierIndex + 1}.name`, tier.name);
  const desc = translateOr(t, `svc.${svcKey}.tier${tierIndex + 1}.desc`, tier.desc);
  const inheritLabel = tier.inheritLabel
    ? translateOr(t, `svc.${svcKey}.tier${tierIndex + 1}.inherit`, tier.inheritLabel)
    : null;
  const translatedFeatures = t(`svc.${svcKey}.tier${tierIndex + 1}.features`);
  const features = Array.isArray(translatedFeatures) ? translatedFeatures : tier.features;
  return { ...tier, name, desc, inheritLabel, features };
}

const TierCheckSilver = () => (
  <svg viewBox="0 0 10 10" width="14" height="14" className="svcTierCheck" aria-hidden="true">
    <rect x="1.5" y="1.5" width="7" height="7" rx="1" fill="none" stroke="rgba(180,190,220,0.4)" strokeWidth="1.2" />
    <circle cx="5" cy="5" r="1.5" fill="rgba(180,190,220,0.55)" />
  </svg>
);

const TierCheckGold = () => (
  <svg viewBox="0 0 10 10" width="14" height="14" className="svcTierCheck" aria-hidden="true">
    <rect x="1.5" y="1.5" width="7" height="7" rx="1" fill="none" stroke="rgba(212,168,67,0.55)" strokeWidth="1.2" />
    <circle cx="5" cy="5" r="1.5" fill="rgba(212,168,67,0.75)" />
  </svg>
);

function goToContactWithService(serviceId) {
  const qs = serviceId ? `?service=${encodeURIComponent(serviceId)}` : '';
  window.history.pushState({}, '', `/contact${qs}`);
  try {
    window.dispatchEvent(new PopStateEvent('popstate'));
  } catch {
    window.dispatchEvent(new Event('popstate'));
  }
}

function MobileTierCard({ tier, serviceId, tierIndex, t }) {
  const isPremium = !!tier.highlight || !!tier.phoenix;
  const inheritLabel = tierIndex > 0 ? tier.inheritLabel || null : null;
  const cls = ['svcTier', isPremium ? 'svcTierPremium' : '', tier.phoenix ? 'svcTierFire' : ''].filter(Boolean).join(' ');

  return (
    <article className={cls}>
      <div className="svcTierInner" aria-hidden="true" />
      <div className="svcTierHead">
        <div className="svcTierHole" aria-hidden="true" />
        <div className="svcTierPlate">
          <div className="svcTierScan" aria-hidden="true" />
          <div className="svcTierNotchFill" aria-hidden="true" />
          <div className="svcTierNotchBorder" aria-hidden="true" />
          <div className="svcTierPlateContent">
            <div className="svcTierId">{t('ui.tier')} 0{tierIndex + 1}</div>
            <span className="svcTierBadge" style={{ visibility: isPremium ? 'visible' : 'hidden' }}>
              {tier.phoenix ? t('svc.badge.fullPlatform') : t('svc.badge.premium')}
            </span>
            <div className="svcTierPrice">{tier.priceRange}</div>
            <h3 className="svcTierName">{tier.name}</h3>
            <p className="svcTierDesc">{tier.desc}</p>
          </div>
        </div>
      </div>

      <div className="svcTierActions">
        <details className="svcTierDetails">
          <summary><span>{tier.features.length} {t('svc.tier.includes')}</span><ArrowRight size={13} /></summary>
          <div className="svcTierFeatureWrap">
            {inheritLabel && <div className="svcTierInherit">{inheritLabel}</div>}
            <ul className="svcTierFeatures">
              {tier.features.map((f, fi) => (
                <li key={fi}>{isPremium ? <TierCheckGold /> : <TierCheckSilver />}<span>{f}</span></li>
              ))}
            </ul>
          </div>
        </details>
        <a href={`/contact?service=${encodeURIComponent(serviceId)}`} className="svcTierBuy" onClick={(e) => { e.preventDefault(); goToContactWithService(serviceId); }}>
          {t('ui.buy')} <ArrowRight size={14} />
        </a>
      </div>
    </article>
  );
}

export default function MobileServicesPage({ setPath }) {
  const [activeId, setActiveId] = useState(null);
  const [showImages, setShowImages] = useState(false);
  const t = useT();
  const active = useMemo(() => SERVICES.find((svc) => svc.id === activeId), [activeId]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const reveal = () => {
      if (!cancelled) setShowImages(true);
    };
    const id = window.requestIdleCallback
      ? window.requestIdleCallback(reveal, { timeout: 450 })
      : window.setTimeout(reveal, 120);
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback && typeof id === 'number') window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, []);

  const selectService = (id) => {
    setActiveId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setActiveId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const SVC_I18N = {
    web:    { title: t('svc.web.title'),    tagline: t('svc.web.tagline') },
    video:  { title: t('svc.video.title'),  tagline: t('svc.video.tagline') },
    stream: { title: t('svc.stream.title'), tagline: t('svc.stream.tagline') },
    tech:   { title: t('svc.tech.title'),   tagline: t('svc.tech.tagline') },
    'media-management': { title: t('svc.media.title'), tagline: t('svc.media.tagline') },
  };

  return (
    <div className="mobileServicesPage">
      <Navbar scrolled={true} context="services" />
      <main className="mobileServicesShell" aria-label="Services">
        <div className="svcHeader mobileServicesHeader">
          <div className="sectionKicker">{t('svc.kicker')}</div>
          <h1 className="sectionTitle">
            {active ? (SVC_I18N[active.id]?.title || active.title) : t('svc.title')}
          </h1>
        </div>

        {!active && (
          <div className="mobileServicesGrid">
            {SERVICES.map((svc, idx) => (
              <button key={svc.id} type="button" className={`svcCard mobileServicesCard ${svc.id === 'media-management' ? 'svcCardMediaManagement phoenix' : ''}`} onClick={() => selectService(svc.id)}>
                <div className="svcCardInner" aria-hidden="true" />
                {svc.id === 'media-management' && (
                  <>
                    <div className="fcard-fire-laser" style={{ opacity: 0.8, zIndex: 0 }} />
                    <div className="svcCardFlames" aria-hidden="true" />
                  </>
                )}
                <div className="svcCardHead">
                  <div className="svcCardChainHole" aria-hidden="true" />
                  <div className="svcCardPlate">
                    <div className="svcCardScanLines" aria-hidden="true" />
                    <div className="svcCardShine" aria-hidden="true" />
                    <div className="svcCardNotchFill" aria-hidden="true" />
                    <div className="svcCardNotchBorder" aria-hidden="true" />
                    <div className="svcCardPlateContent">
                      <div className="svcCardID">SVC - 0{idx + 1}</div>
                      <h2 className={`svcCardTitle ${svc.id === 'media-management' ? 'svcCardTitleSplit' : ''}`}>
                        {svc.id === 'media-management' ? (
                          <>
                            <span className="svcCardTitleMain">
                              <MetallicWordmark size="nav" />
                            </span>
                            <span className="svcCardTitleSub">{SVC_I18N[svc.id]?.title || svc.title}</span>
                          </>
                        ) : (
                          SVC_I18N[svc.id]?.title || svc.title
                        )}
                      </h2>
                      <p className="svcCardTag">{SVC_I18N[svc.id]?.tagline || svc.tagline}</p>
                    </div>
                  </div>
                </div>
                <div
                  className={`svcCardImg ${showImages ? 'mxBgLoaded' : ''}`}
                  style={showImages ? { backgroundImage: `url(${svc.image})` } : undefined}
                />
                <div className="svcCardPrompt">{t('svc.tap')} <ArrowRight size={14} /></div>
                <div className="svcCardTierBar" aria-hidden="true">
                  <span className="svcCardTierCount">{svc.tiers.length}</span>
                  <span className="svcCardTierLabel">{t(svc.tiers.length === 1 ? 'svc.tier.label.single' : 'svc.tier.label.multiple')}</span>
                </div>
                <div className="svcCardGlow" />
              </button>
            ))}
          </div>
        )}

        {active && (
          <section className="mobileServicesTiers" aria-label={SVC_I18N[active.id]?.title || active.title}>
            <button type="button" className="svcBackBtn svcBackBtnInline" onClick={goBack}>{t('svc.back')}</button>
            <div className="svcTierGrid svcTierGridMobile">
              {active.tiers.map((tier, i) => {
                const localizedTier = getLocalizedTier(tier, active.id, i, t);
                return <MobileTierCard key={`${localizedTier.name}-${i}`} tier={localizedTier} serviceId={active.id} tierIndex={i} t={t} />;
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
