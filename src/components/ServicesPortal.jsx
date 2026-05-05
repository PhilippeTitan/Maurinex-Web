import React, { useState, useRef, useEffect } from 'react';
import { useT } from '../i18n';
import { SERVICES } from '../data/services';
import HudButton from './HudButton';

const ArrowRight = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
);

// ─── LAZY BG IMAGE HOOK ───────────────────────────────────────────────────────

function useLazyBg(url) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !url) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (el.dataset.bgLoaded === url) {
          el.classList.add('mxBgLoaded');
          el.classList.remove('mxSkeleton');
          obs.disconnect();
          return;
        }

        el.classList.add('mxSkeleton');
        const img = new Image();
        img.onload = () => {
          el.style.backgroundImage = `url(${url})`;
          el.dataset.bgLoaded = url;
          el.classList.add('mxBgLoaded');
          el.classList.remove('mxSkeleton');
        };
        img.onerror = () => {
          el.classList.remove('mxSkeleton');
        };
        img.src = url;
        obs.disconnect();
      }
    }, { rootMargin: '200px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [url]);
  return ref;
}

function LazySvcCardImg({ image }) {
  const ref = useLazyBg(image);
  return <div className="svcCardImg mxSkeleton" ref={ref} />;
}

// Capacity data per-tier-index (0-based)
const TIER_CAP = [
  { pct: 40, dots: 5, filled: 2 },
  { pct: 60, dots: 5, filled: 3 },
  { pct: 90, dots: 5, filled: 4 },
];

// SVG check marks for tier feature list
const TierCheckSilver = () => (
  <svg viewBox="0 0 10 10" width="14" height="14" className="svcTierCheck" aria-hidden="true">
    <rect x="1.5" y="1.5" width="7" height="7" rx="1" fill="none" stroke="rgba(180,190,220,0.4)" strokeWidth="1.2"/>
    <circle cx="5" cy="5" r="1.5" fill="rgba(180,190,220,0.55)"/>
  </svg>
);
const TierCheckGold = () => (
  <svg viewBox="0 0 10 10" width="14" height="14" className="svcTierCheck" aria-hidden="true">
    <rect x="1.5" y="1.5" width="7" height="7" rx="1" fill="none" stroke="rgba(212,168,67,0.55)" strokeWidth="1.2"/>
    <circle cx="5" cy="5" r="1.5" fill="rgba(212,168,67,0.75)"/>
  </svg>
);

function goToContactWithService(serviceId) {
  document.body.style.overflow = '';
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.width = '';

  const qs = serviceId ? `?service=${encodeURIComponent(serviceId)}` : '';
  window.history.pushState({}, '', `/contact${qs}`);
  try {
    window.dispatchEvent(new PopStateEvent('popstate'));
  } catch {
    window.dispatchEvent(new Event('popstate'));
  }
}

function TierCard({ tier, serviceId, capPct, capDots, capDotsFilled, tierIndex, t }) {
  const isPremium = !!tier.highlight;
  const inheritLabel = tierIndex > 0 ? tier.inheritLabel || null : null;

  return (
    <div className={isPremium ? 'svcTier svcTierPremium' : 'svcTier'}>
      <div className="svcTierInner" aria-hidden="true" />
      <div className="svcTierHead">
        <div className="svcTierChainHole" aria-hidden="true" />
        <div className="svcTierPlate">
          <div className="svcTierScanLines" aria-hidden="true" />
          {isPremium && <div className="svcTierShine" aria-hidden="true" />}
          <div className="svcTierNotchFill" aria-hidden="true" />
          <div className="svcTierNotchBorder" aria-hidden="true" />
          <div className="svcTierPlateContent">
            <div className="svcTierID">{t('ui.tier')} 0{tierIndex + 1}</div>
            {isPremium && <span className="svcTierBadge">{t('svc.badge.premium')}</span>}
            <div className="svcTierPriceFrom">{t('ui.startingAt')}</div>
            <div className="svcTierPriceVal">{tier.priceRange}</div>
            <div className="svcTierName">{tier.name}</div>
            <p className="svcTierDesc" style={{fontSize:'13px',color:'rgba(255,255,255,0.38)',lineHeight:'1.55'}}>{tier.desc}</p>
          </div>
        </div>
      </div>
      <div className="svcTierCta">
        <HudButton label={t('ui.buy')} className={isPremium ? 'hudBtnTier hudBtnTierPremium' : 'hudBtnTier'} onClick={() => goToContactWithService(serviceId)} />
        <div className="svcTierCtaNote">
          {capPct >= 90 ? 'Limited — 1 spot available' : capPct >= 50 ? 'No upfront commitment' : 'Open — no waitlist'}
        </div>
      </div>
      <div className="svcTierList" style={{overflowY:'auto',maxHeight:'260px'}}>
        {inheritLabel && (
          <div className="svcTierInherit">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path d="M1 5h8M6 2l3 3-3 3" stroke="rgba(212,168,67,0.6)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {inheritLabel}
          </div>
        )}
        <div className="svcTierListLabel">{inheritLabel ? 'Also includes' : "What's included"}</div>
        <ul className="svcTierItems">
          {tier.features.map((f, fi) => (
            <li key={fi}>
              {isPremium ? <TierCheckGold /> : <TierCheckSilver />}
              {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function PhoenixTierCard({ tier, serviceId, tierIndex, t }) {
  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      {/* (Styles omitted for brevity, keeping existing Phoenix card aesthetic) */}
      <div className="fcard">
        <div className="fcard-fire-laser" />
        <div className="fcard-inner-cover" />
        <div className="fcard-head">
          <div className="fcard-chain-hole" />
          <div className="fcard-plate">
            <div className="fcard-plate-shine" />
            <div className="fcard-notch-fill" />
            <div className="fcard-notch-border" />
            <div className="fcard-plate-content">
              <div className="fcard-tier-id">{t('ui.tier')} 0{tierIndex + 1}</div>
              <div className="fcard-badge-fire">⬡ Full Platform</div>
              <div className="fcard-price-from">{t('ui.startingAt')}</div>
              <div className="fcard-price-val">{tier.priceRange}</div>
              <div className="fcard-tier-name">{tier.name}</div>
              <p className="fcard-tier-desc">{tier.desc}</p>
            </div>
          </div>
        </div>
        <div className="fcard-cta-area">
          <HudButton label={t('ui.buy')} className="fcard-hud-btn" onClick={() => goToContactWithService(serviceId)} />
          <div className="fcard-cta-note">Custom scope — let's talk</div>
        </div>
        <div className="fcard-feat-zone">
          {tier.inheritLabel && (
            <div className="fcard-inherit-row">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1 5h8M6 2l3 3-3 3" stroke="rgba(220,100,20,0.6)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {tier.inheritLabel}
            </div>
          )}
          <div className="fcard-list-label">Also includes</div>
          <ul className="fcard-feat-items">
            {tier.features.map((f, fi) => (
              <li key={fi}>
                <TierCheckGold />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="fcard-rank-tag">Premium</div>
    </div>
  );
}

function TierCarousel({ tiers, serviceId, t }) {
  const isMarquee = tiers.length >= 3;
  if (isMarquee) {
    const looped = [...tiers, ...tiers];
    return (
      <div className="svcTierCarouselWrap">
        <div className="svcTierTrack">
          {looped.map((tier, i) => {
            const idx = i % tiers.length;
            const cap = TIER_CAP[idx] || TIER_CAP[0];
            if (tier.phoenix) return <PhoenixTierCard key={`${tier.name}-${i}`} tier={tier} serviceId={serviceId} t={t} tierIndex={idx} />;
            return <TierCard key={`${tier.name}-${i}`} tier={tier} serviceId={serviceId} t={t} tierIndex={idx} capPct={cap.pct} capDots={cap.dots} capDotsFilled={cap.filled} />;
          })}
        </div>
      </div>
    );
  }
  return (
    <div className="svcTierGrid">
      {tiers.map((tier, i) => {
        const cap = TIER_CAP[i] || TIER_CAP[0];
        return <TierCard key={tier.name} tier={tier} serviceId={serviceId} t={t} tierIndex={i} capPct={cap.pct} capDots={cap.dots} capDotsFilled={cap.filled} />;
      })}
    </div>
  );
}

export default function ServicesPortal() {
  const [activeId, setActiveId] = useState(null);
  const [transitioning, setTransitioning] = useState(false);
  const tierViewRef = useRef(null);
  const t = useT();

  const SVC_I18N = {
    web:    { title: t('svc.web.title'),    tagline: t('svc.web.tagline') },
    video:  { title: t('svc.video.title'),  tagline: t('svc.video.tagline') },
    stream: { title: t('svc.stream.title'), tagline: t('svc.stream.tagline') },
    tech:   { title: t('svc.tech.title'),   tagline: t('svc.tech.tagline') },
  };

  const active = SERVICES.find(s => s.id === activeId);

  const selectService = (id) => {
    window.history.replaceState({}, '', `/?svc=${encodeURIComponent(id)}`);
    setTransitioning(true);
    setTimeout(() => {
      setActiveId(id);
      setTransitioning(false);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const view = tierViewRef.current;
        const navbar = document.querySelector('.navbar');
        const navHeight = navbar ? navbar.offsetHeight : 0;
        document.documentElement.style.setProperty('--nav-h', `${navHeight}px`);
        if (!view) return;
        const tierCards = view.querySelector('.svcTierCarouselWrap') || view.querySelector('.svcTierGrid');
        const target = tierCards || view;
        const rect = target.getBoundingClientRect();
        const elTop = rect.top + window.scrollY;
        const elHeight = rect.height;
        const availH = window.innerHeight - navHeight;
        const targetScrollY = elTop + elHeight / 2 - navHeight - availH / 2;
        const finalScrollY = Math.max(0, targetScrollY);
        window.scrollTo({ top: finalScrollY, behavior: 'smooth' });
        setTimeout(() => {
          document.body.style.overflow = 'hidden';
          document.body.style.position = 'fixed';
          document.body.style.top = `-${finalScrollY}px`;
          document.body.style.width = '100%';
        }, 650);
      }));
    }, 180);
  };

  const goBack = () => {
    window.history.replaceState({}, '', '/');
    const lockedScrollY = parseInt(document.body.style.top || '0') * -1;
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    window.scrollTo({ top: lockedScrollY, behavior: 'instant' });
    setTransitioning(true);
    setTimeout(() => {
      setActiveId(null);
      setTransitioning(false);
      setTimeout(() => {
        const el = document.querySelector('.svcCarousel');
        if (!el) return;
        const navbar = document.querySelector('.navbar');
        const navHeight = navbar ? navbar.offsetHeight : 0;
        const rect = el.getBoundingClientRect();
        const elTop = rect.top + window.scrollY;
        const elHeight = rect.height;
        const viewHeight = window.innerHeight;
        const availH = viewHeight - navHeight;
        const targetScrollY = elTop + elHeight / 2 - navHeight - availH / 2;
        window.scrollTo({ top: Math.max(0, targetScrollY), behavior: 'smooth' });
      }, 50);
    }, 180);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const svc = params.get('svc');
    if (svc && !activeId && SERVICES.some(s => s.id === svc)) selectService(svc);
  }, []);

  return (
    <section className="section servicesSection" id="services" aria-label="Services">
      <div className="sectionInner">
        <div className="svcHeader">
          <div className="sectionKicker">{t('svc.kicker')}</div>
          <h2 className="sectionTitle">
            {activeId ? (
              <span className="svcTitleActive">
                <span className="svcTitleIcon">{active?.icon}</span>
                {SVC_I18N[activeId]?.title || active?.title}
              </span>
            ) : t('svc.title')}
          </h2>
        </div>
        <div className={`svcBody ${transitioning ? 'svcFadeOut' : 'svcFadeIn'}`}>
          {!activeId && (
            <div className="svcCarousel">
              <div className="svcTrack">
                {[...SERVICES, ...SERVICES].map((svc, idx) => (
                  <button key={`${svc.id}-${idx}`} onClick={() => selectService(svc.id)} className="svcCard">
                    <div className="svcCardInner" aria-hidden="true" />
                    <div className="svcCardHead">
                      <div className="svcCardChainHole" aria-hidden="true" />
                      <div className="svcCardPlate">
                        <div className="svcCardScanLines" aria-hidden="true" />
                        <div className="svcCardShine" aria-hidden="true" />
                        <div className="svcCardNotchFill" aria-hidden="true" />
                        <div className="svcCardNotchBorder" aria-hidden="true" />
                        <div className="svcCardPlateContent">
                          <div className="svcCardID">SVC — 0{idx % SERVICES.length + 1}</div>
                          <h3 className="svcCardTitle">{SVC_I18N[svc.id]?.title || svc.title}</h3>
                          <p className="svcCardTag">{SVC_I18N[svc.id]?.tagline || svc.tagline}</p>
                        </div>
                      </div>
                    </div>
                    <LazySvcCardImg image={svc.image} />
                    <div className="svcCardPrompt">{t('svc.tap')} <ArrowRight size={14} /></div>
                    <div className="svcCardTierBar" aria-hidden="true">
                      <span className="svcCardTierCount">{svc.tiers.length}</span>
                      <span className="svcCardTierLabel">{svc.tiers.length === 1 ? 'TIER' : 'TIERS'}</span>
                    </div>
                    <div className="svcCardGlow" />
                  </button>
                ))}
              </div>
            </div>
          )}
          {activeId && active && (
            <div className="svcTierView" ref={tierViewRef}>
              <button className={active.tiers.length <= 2 ? 'svcBackBtn svcBackBtnInline' : 'svcBackBtn'} onClick={goBack} type="button" aria-label="Back to services">{t('svc.back')}</button>
              <TierCarousel tiers={active.tiers} serviceId={activeId} t={t} />
            </div>
          )}
        </div>

        <div className="pay-section">
          <div className="pay-section-grain" />
          <div className="blob blob-mc" />
          <div className="blob blob-nc" />
          <div className="blob blob-gold" />
          <div className="pay-section-label">{t('pay.sendLabel')}</div>
          <div className="pay-wrap">
            <div className="pay-card mc">
              <div className="orb" />
              <div className="pay-wm">MON</div>
              <div className="pay-top">
                <span className="pay-badge">MonCash</span>
                <div className="pay-dot-line" />
              </div>
              <div className="pay-num">4605 6792</div>
              <div className="pay-sub">{t('pay.note')}</div>
            </div>
            <div className="pay-card nc">
              <div className="orb" />
              <div className="pay-wm">NAT</div>
              <div className="pay-top">
                <span className="pay-badge">NatCash</span>
                <div className="pay-dot-line" />
              </div>
              <div className="pay-num">3544 6969</div>
              <div className="pay-sub">{t('pay.note')}</div>
            </div>
          </div>
        </div>

        {/* Payment Procedure */}
        <div className="howpay">
          <div className="howpay-title">{t('pay.procedure.title')}</div>
          <div className="howpay-steps">
            <div className="howpay-step">
              <div className="howpay-badge">
                <span className="howpay-phase">PHASE</span>
                <span className="howpay-n">01</span>
              </div>
              <div className="howpay-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>
              </div>
              <div className="howpay-k">{t('pay.phase1.title')}</div>
              <div className="howpay-v">{t('pay.phase1.body')}</div>
            </div>
            <div className="howpay-step">
              <div className="howpay-badge">
                <span className="howpay-phase">PHASE</span>
                <span className="howpay-n">02</span>
              </div>
              <div className="howpay-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
              </div>
              <div className="howpay-k">{t('pay.phase2.title')}</div>
              <div className="howpay-v">
                {t('pay.phase2.body').split('+509 46056792').map((part, i, arr) => 
                  i < arr.length - 1 ? <React.Fragment key={i}>{part}<strong>+509 46056792</strong></React.Fragment> : <React.Fragment key={i}>{part}</React.Fragment>
                )}
              </div>
            </div>
            <div className="howpay-step">
              <div className="howpay-badge">
                <span className="howpay-phase">PHASE</span>
                <span className="howpay-n">03</span>
              </div>
              <div className="howpay-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3" /></svg>
              </div>
              <div className="howpay-k">{t('pay.phase3.title')}</div>
              <div className="howpay-v">{t('pay.phase3.body')}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
