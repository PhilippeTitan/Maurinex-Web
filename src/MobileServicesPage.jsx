import React, { useEffect, useMemo, useState } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';
import WebDevImg from './assets/img/services/Web Development.webp';
import VideoEditImg from './assets/img/services/Video Editing.webp';
import StreamImg from './assets/img/services/Streaming Setup.webp';
import TechImg from './assets/img/services/Tech Support.webp';

const ArrowRight = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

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

const SERVICES = [
  {
    id: 'web',
    titleKey: 'svc.web.title',
    taglineKey: 'svc.web.tagline',
    image: WebDevImg,
    tiers: [
      { name: 'Brand Only', priceRange: '$80 - $200', desc: 'You need an identity. No site yet.', features: ['Brand naming options tailored to your vision', 'Logo design + variants', 'Color palette (HEX/RGB/CMYK)', 'Typography selection and hierarchy', 'Instagram, TikTok, Facebook created and linked'] },
      { name: 'Web + Identity', priceRange: '$350 - $600', desc: 'Brand and site built together from zero.', inheritLabel: 'Everything in Brand Only', highlight: true, features: ['Static landing page built around your identity', 'Mobile-responsive design', 'Clean UI/UX', 'Contact integration', 'Lightweight backend'] },
      { name: 'Full Platform', priceRange: '$1,000 - $3,000+', desc: 'A complete brand ecosystem and a site that actually does something.', inheritLabel: 'Everything in Web + Identity', phoenix: true, features: ['YouTube, Twitch, X setup + linked', 'Auto DMs configured all platforms', 'Banner templates all formats', 'User authentication + accounts', 'Dynamic content + data storage', 'Product store + payment processing', 'Brand PDF guidelines + tech handoff'] },
    ],
  },
  {
    id: 'video',
    titleKey: 'svc.video.title',
    taglineKey: 'svc.video.tagline',
    image: VideoEditImg,
    tiers: [
      { name: 'Starter Pack', priceRange: '$150 - $400', desc: 'Clean edit for straightforward content.', features: ['Footage selection and organization', 'Single camera edit', 'Color grading and correction', 'Audio cleanup and leveling', 'Basic titles and lower thirds', 'Single format export (16:9)'] },
      { name: 'Premium Pack', priceRange: '$400 - $900', desc: 'Full production for brand-facing content.', highlight: true, features: ['Everything in Starter Pack', 'Multi-camera synchronization', 'Custom motion graphics and animated elements', 'Advanced sound design and SFX', 'Multi-format export', 'Pacing and retention optimization', 'Branded PDF project breakdown'] },
    ],
  },
  {
    id: 'stream',
    titleKey: 'svc.stream.title',
    taglineKey: 'svc.stream.tagline',
    image: StreamImg,
    tiers: [
      { name: 'Solo Stream', priceRange: '$140 - $180', desc: 'One person, one setup, go live across all platforms.', features: ['Gear assessment and setup evaluation', 'OBS installation and configuration', 'Camera and audio signal calibration', 'Live platform connection', 'Full signal routing'] },
      { name: 'Full Broadcast', priceRange: '$300 - $500', desc: 'Full show infrastructure for 2+ creators.', inheritLabel: 'Everything in Solo Stream', highlight: true, features: ['Multi-camera and microphone routing', 'Co-host signal configuration', 'Scene design and switching logic', 'MaurAIR integration', 'Branded PDF setup documentation'] },
    ],
  },
  {
    id: 'tech',
    titleKey: 'svc.tech.title',
    taglineKey: 'svc.tech.tagline',
    image: TechImg,
    tiers: [
      { name: 'Full System Checkup', priceRange: '$100 - $200', desc: 'Hardware assessment + software optimization, all in one.', highlight: true, features: ['Hardware health assessment', 'Driver and OS updates', 'Bloatware removal and app cleanup', 'Right apps installed for your workflow', 'Browser and software optimization', 'Quality of life improvements', 'Branded PDF hardware report', '1 free remote follow-up session'] },
    ],
  },
];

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
  const cls = ['svcMobileTier', isPremium ? 'svcMobileTierPremium' : '', tier.phoenix ? 'svcMobileTierFire' : ''].filter(Boolean).join(' ');

  return (
    <article className={cls}>
      <div className="svcMobileTierInner" aria-hidden="true" />
      <div className="svcMobileTierHead">
        <div className="svcMobileTierHole" aria-hidden="true" />
        <div className="svcMobileTierPlate">
          <div className="svcMobileTierScan" aria-hidden="true" />
          <div className="svcMobileTierNotchFill" aria-hidden="true" />
          <div className="svcMobileTierNotchBorder" aria-hidden="true" />
          <div className="svcMobileTierPlateContent">
            <div className="svcMobileTierId">{t('ui.tier')} 0{tierIndex + 1}</div>
            {isPremium && <span className="svcMobileTierBadge">{tier.phoenix ? 'Full Platform' : t('svc.badge.premium')}</span>}
            <div className="svcMobileTierPrice">{tier.priceRange}</div>
            <h3 className="svcMobileTierName">{tier.name}</h3>
            <p className="svcMobileTierDesc">{tier.desc}</p>
          </div>
        </div>
      </div>

      <div className="svcMobileTierActions">
        <details className="svcMobileTierDetails">
          <summary><span>{tier.features.length} includes</span><ArrowRight size={13} /></summary>
          <div className="svcMobileTierFeatureWrap">
            {inheritLabel && <div className="svcMobileTierInherit">{inheritLabel}</div>}
            <ul className="svcMobileTierFeatures">
              {tier.features.map((f, fi) => (
                <li key={fi}>{isPremium ? <TierCheckGold /> : <TierCheckSilver />}<span>{f}</span></li>
              ))}
            </ul>
          </div>
        </details>
        <a href={`/contact?service=${encodeURIComponent(serviceId)}`} className="svcMobileTierBuy" onClick={(e) => { e.preventDefault(); goToContactWithService(serviceId); }}>
          {t('ui.buy')} <ArrowRight size={14} />
        </a>
      </div>
    </article>
  );
}

export default function MobileServicesPage({ setPath }) {
  const [activeId, setActiveId] = useState(null);
  const t = useT();
  const active = useMemo(() => SERVICES.find((svc) => svc.id === activeId), [activeId]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const selectService = (id) => {
    setActiveId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setActiveId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mobileServicesPage">
      <Navbar scrolled={true} context="services" />
      <main className="mobileServicesShell" aria-label="Services">
        <div className="svcHeader mobileServicesHeader">
          <div className="sectionKicker">{t('svc.kicker')}</div>
          <h1 className="sectionTitle">{active ? t(active.titleKey) : t('svc.title')}</h1>
        </div>

        {!active && (
          <div className="mobileServicesGrid">
            {SERVICES.map((svc, idx) => (
              <button key={svc.id} type="button" className="svcCard mobileServicesCard" onClick={() => selectService(svc.id)}>
                <div className="svcCardInner" aria-hidden="true" />
                <div className="svcCardHead">
                  <div className="svcCardChainHole" aria-hidden="true" />
                  <div className="svcCardPlate">
                    <div className="svcCardScanLines" aria-hidden="true" />
                    <div className="svcCardShine" aria-hidden="true" />
                    <div className="svcCardNotchFill" aria-hidden="true" />
                    <div className="svcCardNotchBorder" aria-hidden="true" />
                    <div className="svcCardPlateContent">
                      <div className="svcCardID">SVC - 0{idx + 1}</div>
                      <h2 className="svcCardTitle">{t(svc.titleKey)}</h2>
                      <p className="svcCardTag">{t(svc.taglineKey)}</p>
                    </div>
                  </div>
                </div>
                <div className="svcCardImg mxBgLoaded" style={{ backgroundImage: `url(${svc.image})` }} />
                <div className="svcCardPrompt">{t('svc.tap')} <ArrowRight size={14} /></div>
                <div className="svcCardTierBar" aria-hidden="true">
                  <span className="svcCardTierCount">{svc.tiers.length}</span>
                  <span className="svcCardTierLabel">{svc.tiers.length === 1 ? 'TIER' : 'TIERS'}</span>
                </div>
                <div className="svcCardGlow" />
              </button>
            ))}
          </div>
        )}

        {active && (
          <section className="mobileServicesTiers" aria-label={t(active.titleKey)}>
            <button type="button" className="svcBackBtn svcBackBtnInline" onClick={goBack}>{t('svc.back')}</button>
            <div className="svcTierGrid svcTierGridMobile">
              {active.tiers.map((tier, i) => (
                <MobileTierCard key={tier.name} tier={tier} serviceId={active.id} tierIndex={i} t={t} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
