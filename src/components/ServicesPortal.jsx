import React, { useState, useRef, useEffect } from 'react';
import { useT } from '../i18n';
import { SERVICES } from '../data/services';
import HudButton from './HudButton';
import MetallicWordmark from './MetallicWordmark';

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
          <div className="svcTierShine" aria-hidden="true" style={{ opacity: isPremium ? 1 : 0 }} />
          <div className="svcTierNotchFill" aria-hidden="true" />
          <div className="svcTierNotchBorder" aria-hidden="true" />
          <div className="svcTierPlateContent">
            <div className="svcTierID">{t('ui.tier')} 0{tierIndex + 1}</div>
            <span className="svcTierBadge" style={{ visibility: isPremium ? 'visible' : 'hidden' }}>{t('svc.badge.premium')}</span>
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
      <div className="svcTierList" style={{overflowY:'auto',maxHeight:'360px'}}>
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
      <style>{`
        .fcard {
          width: 320px; position: relative; flex-shrink: 0;
          display: flex; flex-direction: column;
          background: #0a0602;
          border: 1px solid rgba(220,100,20,0.3);
          overflow: hidden;
          font-family: var(--ff-ui);
        }
        .fcard-fire-laser {
          position: absolute; inset: -140%; z-index: 0;
          background: conic-gradient(from 0deg, transparent 0%, transparent 18%, #ff6a00 22%, #ff8c00 28%, #ffa500 33%, transparent 38%, transparent 62%, #ff4500 66%, #ff6a00 72%, #ff8c00 78%, transparent 82%, transparent 100%);
          animation: fireLaser 3s linear infinite;
          opacity: 0.55; filter: blur(7px);
        }
        @keyframes fireLaser { to { transform: rotate(360deg); } }
        .fcard-inner-cover { position: absolute; inset: 2px; background: #0a0602; z-index: 1; }
        .fcard > *:not(.fcard-fire-laser):not(.fcard-inner-cover) { position: relative; z-index: 2; }
        .fcard-head { display: flex; flex-direction: column; align-items: center; }
        .fcard-chain-hole {
          width: 12px; height: 12px; border-radius: 50%;
          background: #080401;
          border: 1.5px solid rgba(220,100,20,0.5);
          margin-bottom: -1px; z-index: 3; position: relative;
          box-shadow: inset 0 1px 3px rgba(0,0,0,1), 0 0 0 2px rgba(220,100,20,0.15), 0 0 8px rgba(200,80,10,0.2);
        }
        .fcard-plate {
          width: 100%; position: relative; overflow: hidden;
          border-bottom: 1px solid rgba(220,90,10,0.2);
          background: linear-gradient(160deg, #110601 0%, #1a0a02 14%, #220d03 28%, #130702 42%, #1e0c03 56%, #110601 70%, #190b03 85%, #110601 100%);
          clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%);
        }
        .fcard-plate::before {
          content: ''; position: absolute; inset: 0;
          background-image: repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,100,0,0.025) 3px, rgba(255,100,0,0.025) 4px);
          pointer-events: none; z-index: 1;
        }
        .fcard-notch-fill {
          position: absolute; top: 0; right: 0; width: 18px; height: 18px;
          background: #050301; clip-path: polygon(100% 0, 0 0, 100% 100%); z-index: 4;
        }
        .fcard-notch-border {
          position: absolute; top: 0; right: 0; width: 0; height: 0;
          border-top: 19px solid rgba(220,90,10,0.4);
          border-left: 19px solid transparent; z-index: 5;
        }
        .fcard-plate-shine {
          position: absolute; inset: 0; overflow: hidden;
          clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%);
          z-index: 3; pointer-events: none;
        }
        .fcard-plate-shine::after {
          content: ''; position: absolute; top: -100%; left: -60%; width: 40%; height: 300%;
          background: linear-gradient(105deg, transparent 0%, rgba(255,160,40,0) 35%, rgba(255,160,40,0.1) 48%, rgba(255,200,80,0.18) 50%, rgba(255,160,40,0.1) 52%, rgba(255,160,40,0) 65%, transparent 100%);
          animation: fcFireShine 2.8s cubic-bezier(0.4,0,0.6,1) infinite; animation-delay: 0.4s;
        }
        @keyframes fcFireShine {
          0%{transform:translateX(0);opacity:0} 6%{opacity:1}
          52%{transform:translateX(480px);opacity:1} 58%{opacity:0;transform:translateX(520px)} 100%{transform:translateX(520px);opacity:0}
        }
        .fcard-plate-content { position: relative; z-index: 6; padding: 18px 20px; }
        /* Price absolutely positioned to right — does not affect left column flow */
        .fcard-price-from { position: absolute; right: 18px; top: 26px; margin: 0; font-size: 9px; color: rgba(255,255,255,0.18); letter-spacing: 2.5px; }
        .fcard-price-val { position: absolute; right: 18px; top: 46px; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; line-height: 1; background: linear-gradient(180deg, #ffcc44 0%, #ff6a00 45%, #e03000 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; filter: drop-shadow(0 0 8px rgba(255,120,0,0.7)) drop-shadow(0 0 20px rgba(220,60,0,0.4)); animation: fcEmberPulse 2.5s ease-in-out infinite; }

        .fcard-tier-id {
          font-size: 9px; letter-spacing: 5px; text-transform: uppercase;
          font-weight: 700; color: rgba(200,100,30,0.55);
          display: flex; align-items: center; gap: 8px; margin-bottom: 36px;
        }
        .fcard-tier-id::after {
          content: ''; flex: 1; height: 1px;
          background: linear-gradient(90deg, rgba(200,100,30,0.22) 0%, transparent 100%);
        }
        .fcard-badge-fire {
          display: inline-block; font-size: 8px; letter-spacing: 2.5px;
          text-transform: uppercase; font-weight: 700;
          padding: 2px 8px; margin-bottom: 28px;
          background: rgba(255,100,0,0.1); border: 1px solid rgba(255,100,0,0.3);
          color: #e05010; text-shadow: 0 0 8px rgba(255,100,0,0.5);
        }
        @keyframes fcEmberPulse {
          0%,100%{filter:drop-shadow(0 0 8px rgba(255,120,0,0.7)) drop-shadow(0 0 20px rgba(220,60,0,0.4))}
          50%{filter:drop-shadow(0 0 14px rgba(255,170,0,0.9)) drop-shadow(0 0 30px rgba(255,80,0,0.6))}
        }
        .fcard-tier-name {
          font-size: 18px; letter-spacing: 3px; text-transform: uppercase; font-weight: 700; margin-bottom: 6px;
          color: rgba(255,180,80,0.92);
          text-shadow: 0 0 10px rgba(255,120,0,0.5), 0 -1px 0 rgba(0,0,0,0.7);
          animation: fcNameFire 2.5s ease-in-out infinite; animation-delay: 0.3s;
        }
        @keyframes fcNameFire {
          0%,100%{text-shadow:0 0 10px rgba(255,120,0,0.5),0 -1px 0 rgba(0,0,0,0.7)}
          50%{text-shadow:0 0 18px rgba(255,170,0,0.75),0 -1px 0 rgba(0,0,0,0.7)}
        }
        .fcard-tier-desc { font-size: 13px; color: rgba(255,255,255,0.38); line-height: 1.55; }
        .fcard-cta-area {
          padding: 14px 20px;
          border-bottom: 1px solid rgba(200,80,10,0.12);
          display: flex; flex-direction: column; gap: 8px;
        }
        .fcard-hud {
          position: relative; display: flex; align-items: center; justify-content: center;
          width: 100%; padding: 14px 0;
          font-size: 18px; font-weight: 800; letter-spacing: 6px; text-transform: uppercase;
          cursor: pointer; overflow: hidden; background: transparent;
          border: 1px solid rgba(220,90,20,0.38); color: #e06020;
          transition: color 0.25s ease; text-decoration: none;
        }
        .fcard-hb { position: absolute; width: 7px; height: 7px; border-color: rgba(220,100,20,0.55); border-style: solid; transition: all 0.28s ease; }
        .fcard-hbtl{top:0;left:0;border-width:1px 0 0 1px} .fcard-hbtr{top:0;right:0;border-width:1px 1px 0 0}
        .fcard-hbbl{bottom:0;left:0;border-width:0 0 1px 1px} .fcard-hbbr{bottom:0;right:0;border-width:0 1px 1px 0}
        .fcard-hcenter { display: flex; align-items: center; justify-content: center; height: 22px; overflow: hidden; position: relative; }
        .fcard-htext,.fcard-hicon { display: block; transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.4,0,0.2,1); }
        .fcard-hicon { position: absolute; opacity: 0; transform: translate(14px, 14px); color: #e06020; }
        .fcard-hscan { position: absolute; top: -100%; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,120,0,0.7), transparent); transition: top 0.4s ease; z-index: 2; }
        .fcard-hud:hover .fcard-hb { width: 100%; height: 100%; background: #d05810; border-color: #d05810; }
        .fcard-hud:hover { color: #fff8f0; }
        .fcard-hud:hover .fcard-hcenter { position: relative; z-index: 3; }
        .fcard-hud:hover .fcard-htext { opacity: 0; transform: translate(-14px, -14px); }
        .fcard-hud:hover .fcard-hicon { opacity: 1; transform: translate(0,0); color: #fff8f0; }
        .fcard-hud:hover .fcard-hscan { top: 100%; }
        .fcard-cta-note { font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(255,255,255,0.22); text-align: center; }
        .fcard-feat-zone {
          padding: 0 0 8px; flex: 1; overflow-y: auto; max-height: 360px;
        }
        .fcard-feat-zone::-webkit-scrollbar { width: 3px; }
        .fcard-feat-zone::-webkit-scrollbar-track { background: transparent; }
        .fcard-feat-zone::-webkit-scrollbar-thumb { background: rgba(255,100,0,0.25); border-radius: 0; }
        .fcard-list-label {
          padding: 12px 20px 8px; font-size: 8px; letter-spacing: 4px;
          text-transform: uppercase; color: rgba(255,255,255,0.18);
          display: flex; align-items: center; gap: 10px;
        }
        .fcard-list-label::after { content: ''; flex: 1; height: 1px; background: rgba(255,80,0,0.1); }
        .fcard-inherit-row {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 20px; margin-bottom: 2px;
          background: rgba(220,80,0,0.05);
          border-top: 1px solid rgba(220,80,0,0.12);
          border-bottom: 1px solid rgba(220,80,0,0.12);
          font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase;
          color: rgba(220,110,20,0.6);
        }
        .fcard-feat-items { padding: 0 20px 12px; list-style: none; display: flex; flex-direction: column; }
        .fcard-feat-items li {
          display: flex; align-items: flex-start; gap: 10px;
          padding: 7px 0; border-bottom: 1px solid rgba(255,60,0,0.06);
          font-size: 13px; line-height: 1.45; color: rgba(255,255,255,0.72);
        }
        .fcard-feat-items li:last-child { border-bottom: none; }
        .fcard-rank-tag {
          position: absolute; top: 10px; right: 10px; z-index: 4;
          font-size: 9px; letter-spacing: 3px; text-transform: uppercase; font-weight: 800;
          color: #ffd06a; white-space: nowrap; padding: 5px 14px;
          border: 1px solid rgba(255,170,40,0.62);
          background: linear-gradient(180deg, rgba(90,36,4,0.98), rgba(26,9,1,0.98));
          box-shadow: 0 0 14px rgba(255,120,0,0.38), inset 0 1px 0 rgba(255,220,120,0.28);
          text-shadow: 0 0 8px rgba(255,180,60,0.75);
        }
      `}</style>
      <div className="fcard">
        <div className="fcard-fire-laser" />
        <div className="fcard-inner-cover" />
        <div className="fcard-head">
          <div className="fcard-chain-hole" />
          <div className="fcard-plate">
            <div className="fcard-plate-shine" />
            <div className="fcard-notch-fill" />
            <div className="fcard-notch-border" />
            <div className="svcTierPlateContent">
              <div className="svcTierID">{t('ui.tier')} 0{tierIndex + 1}</div>
              <span className="svcTierBadge">⬡ Full Platform</span>
              <div className="svcTierPriceFrom">{t('ui.startingAt')}</div>
              <div className="svcTierPriceVal">{tier.priceRange}</div>
              <div className="svcTierName">{tier.name}</div>
              <p className="svcTierDesc">{tier.desc}</p>
            </div>
          </div>
        </div>
        <div className="fcard-cta-area">
          <a
            href={serviceId ? `/contact?service=${encodeURIComponent(serviceId)}` : '/contact'}
            className="fcard-hud"
            onClick={(e) => { e.preventDefault(); goToContactWithService(serviceId); }}
          >
            <span className="fcard-hb fcard-hbtl" />
            <span className="fcard-hb fcard-hbtr" />
            <span className="fcard-hb fcard-hbbl" />
            <span className="fcard-hb fcard-hbbr" />
            <span className="fcard-hcenter">
              <span className="fcard-htext">{t('ui.buy')}</span>
              <svg viewBox="0 0 24 24" width="18" height="18" className="fcard-hicon">
                <path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8Zm0-14a6 6 0 1 0 6 6 6 6 0 0 0-6-6Zm0 10a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm0-6a2 2 0 1 0 2 2 2 2 0 0 0-2-2Z"/>
              </svg>
            </span>
            <span className="fcard-hscan" />
          </a>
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
                  <button key={`${svc.id}-${idx}`} onClick={() => selectService(svc.id)} className={`svcCard ${svc.id === 'media-management' ? 'svcCardMediaManagement' : ''}`}>
                    <div className="svcCardInner" aria-hidden="true" />
                    {svc.id === 'media-management' && <div className="svcCardFlames" aria-hidden="true" />}
                    <div className="svcCardHead">
                      <div className="svcCardChainHole" aria-hidden="true" />
                      <div className="svcCardPlate">
                        <div className="svcCardScanLines" aria-hidden="true" />
                        <div className="svcCardShine" aria-hidden="true" />
                        <div className="svcCardNotchFill" aria-hidden="true" />
                        <div className="svcCardNotchBorder" aria-hidden="true" />
                        <div className="svcCardPlateContent">
                          <div className="svcCardID">SVC — 0{idx % SERVICES.length + 1}</div>
                          <h3 className={`svcCardTitle ${svc.id === 'media-management' ? 'svcCardTitleSplit' : ''}`}>
                            {svc.id === 'media-management' ? (
                              <>
                                <span className="svcCardTitleMain">
                                  <MetallicWordmark size="nav" />
                                </span>
                                <span className="svcCardTitleSub">MEDIA MANAGEMENT</span>
                              </>
                            ) : (
                              SVC_I18N[svc.id]?.title || svc.title
                            )}
                          </h3>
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
