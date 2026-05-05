import React, { Suspense, lazy, useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { LangProvider, useLang, useT } from './i18n';
import MobileNav from './components/MobileNav';

const WorkPage = lazy(() => import('./WorkPage'));
const ContactPage = lazy(() => import('./ContactPage'));
const PrivacyPage = lazy(() => import('./PrivacyPage'));
const TermsPage = lazy(() => import('./TermsPage'));
const MobileAboutPage = lazy(() => import('./MobileAboutPage'));
const MobileServicesPage = lazy(() => import('./MobileServicesPage'));
const ArrowRight = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
);

const Instagram = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
);

const Twitter = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
);

const Linkedin = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
);

const WhatsApp = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
);

import WebDevImg from './assets/img/services/Web Development.webp';
import VideoEditImg from './assets/img/services/Video Editing.webp';
import BrandImg from './assets/img/services/Brand & Identity.jpeg';
import StreamImg from './assets/img/services/Streaming Setup.webp';
import TechImg from './assets/img/services/Tech Support.webp';
import MeImg from './assets/img/services/Me.webp';

// ─── DATA ─────────────────────────────────────────────────────────────────────

const SERVICES = [
  {
    id: 'web',
    icon: '⬡',
    title: 'Web & Identity',
    tagline: 'Built together. Looks like it.',
    image: WebDevImg,
    tiers: [
      {
        name: 'Brand Only',
        price: 'Starter',
        priceRange: '$80 – $200',
        desc: 'You need an identity. No site yet.',
        features: [
          'Brand naming options tailored to your vision',
          'Logo design + variants',
          'Color palette (HEX/RGB/CMYK)',
          'Typography selection and hierarchy',
          'Instagram, TikTok, Facebook — created and linked to your email & WhatsApp',
        ],
      },
      {
        name: 'Web + Identity',
        price: 'Starter Bundle',
        priceRange: '$350 – $600',
        desc: 'Brand and site built together from zero.',
        inheritLabel: 'Everything in Brand Only',
        features: [
          'Static landing page built around your identity',
          'Mobile-responsive design',
          'Clean UI/UX',
          'Contact integration',
          'Lightweight backend',
        ],
        highlight: true,
      },
      {
        name: 'Full Platform',
        price: 'Premium',
        priceRange: '$1,000 – $3,000+',
        desc: 'A complete brand ecosystem and a site that actually does something.',
        phoenix: true,
        inheritLabel: 'Everything in Web + Identity',
        features: [
          'YouTube, Twitch, X — setup + linked',
          'Auto DMs configured all platforms',
          'Banner templates — all formats',
          'User authentication + accounts',
          'Dynamic content + data storage',
          'Product store + payment processing',
          'Brand PDF — guidelines + tech handoff',
        ],
      },
    ],
  },
  {
    id: 'video',
    icon: '◈',
    title: 'Video Editing',
    tagline: 'Cuts that hold attention.',
    image: VideoEditImg,
    tiers: [
      {
        name: 'Starter Pack',
        price: 'Starter',
        priceRange: '$150 – $400',
        desc: 'Clean edit for straightforward content.',
        features: [
          'Footage selection and organization',
          'Single camera edit',
          'Color grading and correction',
          'Audio cleanup and leveling',
          'Basic titles and lower thirds',
          'Single format export (16:9)',
        ],
      },
      {
        name: 'Premium Pack',
        price: 'Premium',
        priceRange: '$400 – $900',
        desc: 'Full production for brand-facing content.',
        features: [
          'Everything in Starter Pack',
          'Multi-camera synchronization',
          'Custom motion graphics and animated elements',
          'Advanced sound design and SFX',
          'Multi-format export (16:9, 9:16, 1:1)',
          'Pacing and retention optimization',
          'Branded PDF — full project breakdown + delivery notes',
        ],
        highlight: true,
      },
    ],
  },
  {
    id: 'stream',
    icon: '◉',
    title: 'Streaming Setup',
    tagline: 'Go live without the guesswork.',
    image: StreamImg,
    tiers: [
      {
        name: 'Solo Stream',
        price: 'Starter',
        priceRange: '$140 – $180',
        desc: 'One person, one setup, go live across all platforms.',
        features: [
          'Gear assessment and setup evaluation',
          'OBS installation and configuration',
          'Camera and audio signal calibration',
          'Live platform connection (YouTube, Twitch, Facebook, etc.)',
          'Full signal routing — mic, cam, audio, PC all working together',
        ],
      },
      {
        name: 'Full Broadcast',
        price: 'Premium',
        priceRange: '$300 – $500',
        desc: 'Full show infrastructure for 2+ creators.',
        features: [
          'Everything in Solo Stream',
          'Multi-camera and microphone routing',
          'Co-host signal configuration',
          'Scene design and switching logic',
          'MaurAIR integration — auto recording, file renaming, organized by name/date/time',
          'Branded PDF — full setup documentation + tips to level up',
        ],
        highlight: true,
      },
    ],
  },
  {
    id: 'tech',
    icon: '⬢',
    title: 'Tech Support',
    tagline: 'Systems that stay running.',
    image: TechImg,
    tiers: [
      {
        name: 'Full System Checkup',
        price: 'Premium',
        priceRange: '$100 – $200',
        desc: 'Hardware assessment + software optimization, all in one.',
        features: [
          'Hardware health assessment — CPU, RAM, GPU, battery, storage',
          'Driver and OS updates',
          'Bloatware removal and app cleanup',
          'Right apps installed for your workflow',
          'Browser and software optimization',
          'Quality of life improvements',
          'Branded PDF — full hardware report + software changes + recommendations',
          '1 free remote follow-up session included',
        ],
        highlight: true,
      },
    ],
  },
];


const HOW_WE_WORK_KEYS = [
  { step: '01', titleKey: 'how.step1.title', bodyKey: 'how.step1.body', accentKey: 'how.step1.accent' },
  { step: '02', titleKey: 'how.step2.title', bodyKey: 'how.step2.body', accentKey: 'how.step2.accent' },
  { step: '03', titleKey: 'how.step3.title', bodyKey: 'how.step3.body', accentKey: 'how.step3.accent' },
  { step: '04', titleKey: 'how.step4.title', bodyKey: 'how.step4.body', accentKey: 'how.step4.accent' },
];

// ─── UTILITY ──────────────────────────────────────────────────────────────────

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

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

// ─── HERO BACKGROUND (Three.js + Ember Canvas — preserved from original) ──────

function HeroBackground() {
  const wrapRef = useRef(null);
  const threeMountRef = useRef(null);

  useEffect(() => {
    const wrapper = wrapRef.current;
    const mount = threeMountRef.current;
    if (!wrapper || !mount) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isMobile = () => window.matchMedia?.('(max-width: 1024px)').matches;
    if (prefersReduced || isMobile()) return;

    let cleanup = () => {};
    import('three').then((THREE) => {
    if (!wrapRef.current || !threeMountRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(0, 40, 120);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'heroCanvas heroCanvasThree';
    mount.appendChild(renderer.domElement);

    const count = 15000;
    const positions = new Float32Array(count * 3);
    const aspect = Math.max(1, (wrapper.clientWidth || 1) / (wrapper.clientHeight || 1));
    const cols = Math.round(clamp(Math.sqrt(count * aspect), 120, 260));
    const rows = Math.ceil(count / cols);

    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      positions[i * 3] = (col - (cols - 1) / 2) * 2.5;
      positions[i * 3 + 1] = (row - (rows - 1) / 2) * 3.2;
      positions[i * 3 + 2] = 0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const GOLD = [0.85, 0.65, 0.15];
    const MUTED = [0.4, 0.3, 0.1];

    const material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        uniform float uTime;
        varying float vOpacity;
        varying vec3 vColor;
        void main() {
          vec3 pos = position;
          float d = distance(pos.xy, vec2(0.0));
          float wave = sin(pos.x * 0.1 - uTime * 1.8) * 4.0
                     + cos(pos.y * 0.12 + uTime * 1.2) * 3.0
                     + sin(d * 0.04 - uTime * 2.5) * 2.0;
          pos.z += wave;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = (900.0 / length(mvPosition.xyz)) * (0.8 + wave * 0.12);
          vColor = mix(vec3(${MUTED.join(',')}), vec3(${GOLD.join(',')}), clamp(wave / 5.0 + 0.5, 0.0, 1.0));
          vColor += sin(pos.x * 0.5 + uTime * 4.0) * 0.15;
          vOpacity = smoothstep(-10.0, 10.0, wave) * 0.7 + 0.3;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vOpacity;
        void main() {
          float r = distance(gl_PointCoord, vec2(0.5));
          if (r > 0.5) discard;
          float strength = pow(1.0 - (r * 2.0), 1.5);
          gl_FragColor = vec4(vColor, vOpacity * strength);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    points.rotation.x = -Math.PI / 3;
    scene.add(points);

    const resize = () => {
      const w = Math.max(1, wrapper.clientWidth);
      const h = Math.max(1, wrapper.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrapper);

    let raf = 0;
    const animate = () => {
      if (isMobile()) return;
      material.uniforms.uTime.value = performance.now() * 0.0005;
      points.rotation.z = performance.now() * 0.0005 * 0.03;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    cleanup = () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      try { if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement); } catch {}
    };
    }); // end dynamic import

    return () => cleanup();
  }, []);

  return (
    <div className="heroBg" ref={wrapRef} aria-hidden="true">
      <div className="heroThreeMount" ref={threeMountRef} />
    </div>
  );
}

// ─── METALLIC WORDMARK ────────────────────────────────────────────────────────

function MetallicWordmark({ size = 'hero' }) {
  const cls = size === 'nav'    ? 'metallic-wordmark mx-nav'
            : size === 'footer' ? 'metallic-wordmark mx-footer'
            : 'h1-brand metallic-wordmark';
  return (
    <span className={cls} aria-hidden="true">
      <span className="mx-letter mx-gold q-font"><span className="mx-fill">M</span></span>
      <span className="mx-letter mx-crimson mx-flipped-a q-font"><span className="mx-fill">Λ</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">U</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">R</span></span>
      <span className="mx-letter mx-crimson o-font"><span className="mx-fill">I</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">N</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">E</span></span>
      <span className="mx-letter mx-gold o-font"><span className="mx-fill">X</span></span>
    </span>
  );
}

// ─── HUD BUTTON ───────────────────────────────────────────────────────────────

function HudButton({ href, label, className = '', onClick, ariaLabel }) {
  const props = {
    className: `hudBtn ${className}`.trim(),
    'aria-label': ariaLabel || label,
  };

  const inner = (
    <>
      <span className="hudBrkt hudBrktTl" aria-hidden="true" />
      <span className="hudBrkt hudBrktTr" aria-hidden="true" />
      <span className="hudBrkt hudBrktBl" aria-hidden="true" />
      <span className="hudBrkt hudBrktBr" aria-hidden="true" />
      
      <span className="hudCenter" aria-hidden="true">
        <span className="link-text">{label}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" className="link-icon">
          <path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10.012 10.012 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8a8.009 8.009 0 0 1-8 8Zm0-14a6 6 0 1 0 6 6a6.006 6.006 0 0 0-6-6Zm0 10a4 4 0 1 1 4-4a4.005 4.005 0 0 1-4 4Zm0-6a2 2 0 1 0 2 2a2 2 0 0 0-2-2Z" />
        </svg>
      </span>
      
      <span className="hudBar" aria-hidden="true" />
      <span className="hudBarFill" aria-hidden="true" />
      <span className="hudScan" aria-hidden="true" />
    </>
  );

  if (onClick) return <button {...props} type="button" onClick={onClick}>{inner}</button>;
  return <a {...props} href={href}>{inner}</a>;
}

// ─── LAZY SERVICE CARD IMAGE ─────────────────────────────────────────────────

function LazySvcCardImg({ image }) {
  const ref = useLazyBg(image);
  return <div className="svcCardImg mxSkeleton" ref={ref} />;
}


// ─── TIER CAROUSEL ───────────────────────────────────────────────────────────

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
  // If ServicesPortal locked scroll, release it before routing away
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

  // Split features: first tier shows all; second tier shows inherit note + its own
  const inheritLabel = tierIndex > 0 ? tier.inheritLabel || null : null;

  return (
    <div className={isPremium ? 'svcTier svcTierPremium' : 'svcTier'}>
      <div className="svcTierInner" aria-hidden="true" />

      {/* DOG TAG HEAD */}
      <div className="svcTierHead">
        <div className="svcTierChainHole" aria-hidden="true" />
        <div className="svcTierPlate">
          <div className="svcTierScanLines" aria-hidden="true" />
          {isPremium && <div className="svcTierShine" aria-hidden="true" />}
          <div className="svcTierNotchFill" aria-hidden="true" />
          <div className="svcTierNotchBorder" aria-hidden="true" />
          <div className="svcTierPlateContent">
            <div className="svcTierID">
              {t('ui.tier')} 0{tierIndex + 1}
            </div>
            {isPremium && <span className="svcTierBadge">{t('svc.badge.premium')}</span>}
            <div className="svcTierPriceFrom">{t('ui.startingAt')}</div>
            <div className="svcTierPriceVal">{tier.priceRange}</div>
            <div className="svcTierName">{tier.name}</div>
            <p className="svcTierDesc" style={{fontSize:'13px',color:'rgba(255,255,255,0.38)',lineHeight:'1.55'}}>{tier.desc}</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="svcTierCta">
        <a
          href={serviceId ? `/contact?service=${encodeURIComponent(serviceId)}` : '/contact'}
          className={isPremium ? 'hudBtn hudBtnTier hudBtnTierPremium' : 'hudBtn hudBtnTier'}
          onClick={(e) => { e.preventDefault(); goToContactWithService(serviceId); }}
        >
          <span className="hudBrkt hudBrktTl" aria-hidden="true" />
          <span className="hudBrkt hudBrktTr" aria-hidden="true" />
          <span className="hudBrkt hudBrktBl" aria-hidden="true" />
          <span className="hudBrkt hudBrktBr" aria-hidden="true" />
          <span className="hudCenter" aria-hidden="true">
            <span className="link-text">{t('ui.buy')}</span>
            <svg viewBox="0 0 24 24" width="18" height="18" className="link-icon">
              <path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10.012 10.012 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8a8.009 8.009 0 0 1-8 8Zm0-14a6 6 0 1 0 6 6a6.006 6.006 0 0 0-6-6Zm0 10a4 4 0 1 1 4-4a4.005 4.005 0 0 1-4 4Zm0-6a2 2 0 1 0 2 2a2 2 0 0 0-2-2Z" />
            </svg>
          </span>
          <span className="hudScan" aria-hidden="true" />
        </a>
        <div className="svcTierCtaNote">
          {capPct >= 90 ? 'Limited — 1 spot available' : capPct >= 50 ? 'No upfront commitment' : 'Open — no waitlist'}
        </div>
      </div>

      {/* FEATURES */}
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

// ─── PHOENIX TIER CARD (Full Platform — fire aesthetic) ──────────────────────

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
        .fcard-tier-id {
          font-size: 9px; letter-spacing: 5px; text-transform: uppercase;
          font-weight: 700; color: rgba(200,100,30,0.55);
          display: flex; align-items: center; gap: 8px; margin-bottom: 12px;
        }
        .fcard-tier-id::after {
          content: ''; flex: 1; height: 1px;
          background: linear-gradient(90deg, rgba(200,100,30,0.22) 0%, transparent 100%);
        }
        .fcard-badge-fire {
          display: inline-block; font-size: 8px; letter-spacing: 2.5px;
          text-transform: uppercase; font-weight: 700;
          padding: 2px 8px; margin-bottom: 10px;
          background: rgba(255,100,0,0.1); border: 1px solid rgba(255,100,0,0.3);
          color: #e05010; text-shadow: 0 0 8px rgba(255,100,0,0.5);
        }
        .fcard-price-from {
          font-size: 9px; letter-spacing: 3px; text-transform: uppercase;
          color: rgba(255,255,255,0.18); margin-bottom: 3px;
        }
        .fcard-price-val {
          font-size: 26px; font-weight: 700; letter-spacing: -0.5px; line-height: 1; margin-bottom: 10px;
          background: linear-gradient(180deg, #ffcc44 0%, #ff6a00 45%, #e03000 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          filter: drop-shadow(0 0 8px rgba(255,120,0,0.7)) drop-shadow(0 0 20px rgba(220,60,0,0.4));
          animation: fcEmberPulse 2.5s ease-in-out infinite;
        }
        @keyframes fcEmberPulse {
          0%,100%{filter:drop-shadow(0 0 8px rgba(255,120,0,0.7)) drop-shadow(0 0 20px rgba(220,60,0,0.4))}
          50%{filter:drop-shadow(0 0 14px rgba(255,170,0,0.9)) drop-shadow(0 0 30px rgba(255,80,0,0.6))}
        }
        .fcard-tier-name {
          font-size: 16px; letter-spacing: 3px; text-transform: uppercase; font-weight: 700; margin-bottom: 6px;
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
          padding: 0 0 8px; flex: 1; overflow-y: auto; max-height: 260px;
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
          position: absolute; bottom: -14px; left: 50%; transform: translateX(-50%);
          font-size: 7px; letter-spacing: 3px; text-transform: uppercase; font-weight: 700;
          color: rgba(200,80,20,0.55); white-space: nowrap; padding: 3px 12px;
          border: 1px solid rgba(200,80,20,0.2); background: #080401;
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

// Capacity data per-tier-index (0-based)
const TIER_CAP = [
  { pct: 40, dots: 5, filled: 2 },
  { pct: 60, dots: 5, filled: 3 },
  { pct: 90, dots: 5, filled: 4 },
];

function MobileTierCard({ tier, serviceId, tierIndex, t }) {
  const isPremium = !!tier.highlight || !!tier.phoenix;
  const inheritLabel = tierIndex > 0 ? tier.inheritLabel || null : null;
  const cls = [
    'svcMobileTier',
    isPremium ? 'svcMobileTierPremium' : '',
    tier.phoenix ? 'svcMobileTierFire' : '',
  ].filter(Boolean).join(' ');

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
          <summary>
            <span>{tier.features.length} includes</span>
            <ArrowRight size={13} />
          </summary>
          <div className="svcMobileTierFeatureWrap">
            {inheritLabel && (
              <div className="svcMobileTierInherit">{inheritLabel}</div>
            )}
            <ul className="svcMobileTierFeatures">
              {tier.features.map((f, fi) => (
                <li key={fi}>
                  {isPremium ? <TierCheckGold /> : <TierCheckSilver />}
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </details>

        <a
          href={serviceId ? `/contact?service=${encodeURIComponent(serviceId)}` : '/contact'}
          className="svcMobileTierBuy"
          onClick={(e) => { e.preventDefault(); goToContactWithService(serviceId); }}
        >
          {t('ui.buy')} <ArrowRight size={14} />
        </a>
      </div>
    </article>
  );
}

function TierCarousel({ tiers, serviceId, t, isMobile = false }) {
  const isMarquee = tiers.length >= 3 && !isMobile;

  if (isMarquee) {
    const looped = [...tiers, ...tiers];
    return (
      <div className="svcTierCarouselWrap">
        <div className="svcTierTrack">
          {looped.map((tier, i) => {
            const idx = i % tiers.length;
            const cap = TIER_CAP[idx] || TIER_CAP[0];
            if (tier.phoenix) {
              return <PhoenixTierCard key={`${tier.name}-${i}`} tier={tier} serviceId={serviceId} t={t} tierIndex={idx} />;
            }
            return (
              <TierCard key={`${tier.name}-${i}`} tier={tier} serviceId={serviceId} t={t}
                tierIndex={idx} capPct={cap.pct} capDots={cap.dots} capDotsFilled={cap.filled} />
            );
          })}
        </div>
      </div>
    );
  }

  // 1–2 tiers: centred static grid
  return (
    <div className={isMobile ? 'svcTierGrid svcTierGridMobile' : 'svcTierGrid'}>
      {tiers.map((tier, i) => {
        if (isMobile) {
          return <MobileTierCard key={tier.name} tier={tier} serviceId={serviceId} t={t} tierIndex={i} />;
        }
        const cap = TIER_CAP[i] || TIER_CAP[0];
        if (tier.phoenix) {
          return <PhoenixTierCard key={tier.name} tier={tier} serviceId={serviceId} t={t} tierIndex={i} />;
        }
        return (
          <TierCard key={tier.name} tier={tier} serviceId={serviceId} t={t}
            tierIndex={i} capPct={cap.pct} capDots={cap.dots} capDotsFilled={cap.filled} />
        );
      })}
    </div>
  );
}


// ─── SERVICES SECTION (carousel + door-in-door) ──────────────────────────────

function ServicesPortal() {
  const [activeId, setActiveId] = useState(null);
  const [transitioning, setTransitioning] = useState(false);
  const tierViewRef = useRef(null);
  const isMobile = useIsMobile();
  const t = useT();

  // Merge i18n into services data
  const SVC_I18N = {
    web:    { title: t('svc.web.title'),    tagline: t('svc.web.tagline') },
    video:  { title: t('svc.video.title'),  tagline: t('svc.video.tagline') },
    stream: { title: t('svc.stream.title'), tagline: t('svc.stream.tagline') },
    tech:   { title: t('svc.tech.title'),   tagline: t('svc.tech.tagline') },
  };

  const active = SERVICES.find(s => s.id === activeId);

  const selectService = (id) => {
    // Persist selection in URL so browser back restores it (e.g. /?svc=web)
    window.history.replaceState({}, '', `/?svc=${encodeURIComponent(id)}`);

    setTransitioning(true);
    setTimeout(() => {
      setActiveId(id);
      setTransitioning(false);

      if (isMobile) {
        requestAnimationFrame(() => {
          const services = document.getElementById('services');
          const navbar = document.querySelector('.navbar');
          const navHeight = navbar ? navbar.offsetHeight : 0;
          if (!services) return;
          const top = services.getBoundingClientRect().top + window.scrollY - navHeight - 10;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        });
        return;
      }

      // Double rAF ensures React has fully painted the tier cards before measuring
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const view = tierViewRef.current;
        const navbar = document.querySelector('.navbar');
        const navHeight = navbar ? navbar.offsetHeight : 0;
        document.documentElement.style.setProperty('--nav-h', `${navHeight}px`);
        if (!view) return;

        // Target the tier cards themselves — not the full svcTierView which
        // includes the back button above, skewing the center for shorter layouts.
        const tierCards =
          view.querySelector('.svcTierCarouselWrap') ||
          view.querySelector('.svcTierGrid');

        const target = tierCards || view;
        const rect = target.getBoundingClientRect();
        const elTop    = rect.top + window.scrollY;
        const elHeight = rect.height;
        const availH   = window.innerHeight - navHeight;

        // Center the tier cards in the available viewport below the navbar
        const targetScrollY = elTop + elHeight / 2 - navHeight - availH / 2;
        const finalScrollY  = Math.max(0, targetScrollY);

        window.scrollTo({ top: finalScrollY, behavior: 'smooth' });

        // Lock scroll after smooth scroll lands (~600ms)
        setTimeout(() => {
          document.body.style.overflow   = 'hidden';
          document.body.style.position   = 'fixed';
          document.body.style.top        = `-${finalScrollY}px`;
          document.body.style.width      = '100%';
        }, 650);
      }));
    }, 180);
  };

  const goBack = () => {
    // Clear persisted selection
    window.history.replaceState({}, '', '/');

    if (!isMobile) {
      // restore scroll position before unlocking
      const lockedScrollY = parseInt(document.body.style.top || '0') * -1;
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo({ top: lockedScrollY, behavior: 'instant' });
    }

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

  // Restore service from URL (e.g. coming back from /contact)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const svc = params.get('svc');
    if (!svc) return;
    if (activeId) return;
    if (!SERVICES.some(s => s.id === svc)) return;
    selectService(svc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

          {/* ── CAROUSEL VIEW (Infinite Marquee) ── */}
          {!activeId && (
            <div className="svcCarousel">
              <div className="svcTrack">
                {(isMobile ? SERVICES : [...SERVICES, ...SERVICES]).map((svc, idx) => (
                  <button
                    key={`${svc.id}-${idx}`}
                    onClick={() => selectService(svc.id)}
                    className="svcCard"
                  >
                    <div className="svcCardInner" aria-hidden="true" />

                    {/* ── DOG-TAG PLATE ── */}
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

                    {/* ── PHOTO ── */}
                    <LazySvcCardImg image={svc.image} />

                    {/* ── HOVER CTA ── */}
                    <div className="svcCardPrompt">
                      {t('svc.tap')} <ArrowRight size={14} />
                    </div>

                    {/* ── TIER BAR ── */}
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

          {/* ── TIER VIEW ── */}
          {activeId && active && (
            <div className="svcTierView" ref={tierViewRef}>
              <button
                className={active.tiers.length <= 2 ? 'svcBackBtn svcBackBtnInline' : 'svcBackBtn'}
                onClick={goBack}
                type="button"
                aria-label="Back to services"
              >
                {t('svc.back')}
              </button>
              <TierCarousel tiers={active.tiers} serviceId={activeId} t={t} isMobile={isMobile} />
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

// ─── LANG SWITCHER ────────────────────────────────────────────────────────────

const LANGS = [
  { code: 'en', label: 'EN', name: 'English', region: 'United States' },
  { code: 'fr', label: 'FR', name: 'Français', region: 'France' },
  { code: 'es', label: 'ES', name: 'Español', region: 'España' },
  { code: 'ht', label: 'HT', name: 'Kreyòl', region: 'Ayiti' },
];

function LangSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const current = LANGS.find(l => l.code === lang) || LANGS[0];

  return (
    <div className="langSwitcher" ref={ref}>
      <button
        className="langSwitcherBtn"
        onClick={() => setOpen(o => !o)}
        type="button"
        aria-label="Switch language"
        aria-expanded={open}
      >
        <span className="langSwitcherCurrent">{current.label}</span>
        <svg className={`langSwitcherChevron ${open ? 'langSwitcherChevronOpen' : ''}`} width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && createPortal((
        <div className="langDropdown" role="listbox" aria-label="Language selection">
          {LANGS.map(l => (
            <button
              key={l.code}
              className={`langOption ${l.code === lang ? 'langOptionActive' : ''}`}
              onClick={() => { setLang(l.code); setOpen(false); }}
              type="button"
              role="option"
              aria-selected={l.code === lang}
            >
              {l.label}
            </button>
          ))}
        </div>
      ), document.body)}
    </div>
  );
}

function MobileLangPanel({ onDone }) {
  const { lang, setLang } = useLang();

  return (
    <div className="navMobileLangPanel" role="listbox" aria-label="Language selection">
      <div className="navMobileLangEyebrow">Language</div>
      <div className="navMobileLangGrid">
        {LANGS.map((l) => (
          <button
            key={l.code}
            type="button"
            role="option"
            aria-selected={l.code === lang}
            className={`navMobileLangCard navMobileLangCard-${l.code} ${l.code === lang ? 'navMobileLangCardActive' : ''}`}
            onClick={() => { setLang(l.code); onDone?.(); }}
          >
            <span className="navMobileLangShade" aria-hidden="true" />
            <span className="navMobileLangCode">{l.label}</span>
            <span className="navMobileLangName">{l.name}</span>
            <span className="navMobileLangRegion">{l.region}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────

function FloatingLangSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const current = LANGS.find(l => l.code === lang) || LANGS[0];

  return (
    <div className={`floatingLang ${open ? 'floatingLangOpen' : ''}`} aria-label="Language switcher">
      <div className="floatingLangOptions" aria-hidden={!open}>
        {LANGS.filter(l => l.code !== lang).map((l, i) => (
          <button
            key={l.code}
            type="button"
            className={`floatingLangBall floatingLangFlag floatingLangFlag-${l.code}`}
            style={{ '--i': i }}
            onClick={() => { setLang(l.code); setOpen(false); }}
            aria-label={`Switch language to ${l.name}`}
          />
        ))}
      </div>
      <button
        type="button"
        className={`floatingLangBall floatingLangMain floatingLangFlag floatingLangFlag-${current.code}`}
        onClick={() => setOpen(o => !o)}
        aria-label="Open language switcher"
        aria-expanded={open}
      />
    </div>
  );
}

export const Navbar = ({ scrolled, context = 'home' }) => {
  const [open, setOpen] = useState(false);
  const t = useT();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const scrollToServicesCentered = () => {
    const target = document.querySelector('.svcCarousel') || document.getElementById('services');
    if (!target) return;
    const navbar = document.querySelector('.navbar');
    const navHeight = navbar ? navbar.offsetHeight : 0;
    const rect = target.getBoundingClientRect();
    const elTop = rect.top + window.scrollY;
    const elHeight = rect.height;
    const viewHeight = window.innerHeight;
    const availH = viewHeight - navHeight;
    const targetScrollY = elTop + elHeight / 2 - navHeight - availH / 2;
    window.scrollTo({ top: Math.max(0, targetScrollY), behavior: 'smooth' });
  };

  const handleNav = (e, sectionId) => {
    e.preventDefault();
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
      setTimeout(() => {
        window.dispatchEvent(new Event('mxScrollFade'));
        if (sectionId === '#services') scrollToServicesCentered();
        else {
          const el = document.getElementById(sectionId.replace('#', ''));
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      window.dispatchEvent(new Event('mxScrollFade'));
      if (sectionId === '#services') scrollToServicesCentered();
      else {
        const el = document.getElementById(sectionId.replace('#', ''));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setOpen(false);
  };

  const navLinks = [
    { labelKey: 'nav.about',    href: '#about' },
    { labelKey: 'nav.work',     href: '#work' },
    { labelKey: 'nav.services', href: '#services' },
    { labelKey: 'nav.contact',  href: '#contact' },
  ];

  return (
    <nav className={`navbar ${scrolled ? 'navScrolled' : ''} ${open ? 'navMenuOpen' : ''}`} aria-label="Primary navigation">
      <a className="navBrand" href="/" aria-label="Maurinex Home">
        <img src="/assets/img/logo.webp" className="navLogoMark" alt="Maurinex Logo" />
        <span className="navBrandText" aria-label="Maurinex"><MetallicWordmark size="nav" /></span>
      </a>

      <div className="navLinks" role="list">
        {navLinks.map(l => (
          <a key={l.href} href={l.href} className="navLink" onClick={(e) => handleNav(e, l.href)} role="listitem">{t(l.labelKey)}</a>
        ))}
      </div>

      <div className="navRight">
        <HudButton href="#services" label={t('nav.services')} className="hudBtnNav hudBtnHero" onClick={(e) => handleNav(e, '#services')} />
        <button
          className={`navBurger ${open ? 'navBurgerOpen' : ''}`}
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          type="button"
          aria-expanded={open}
        >
          <span /><span /><span />
        </button>
      </div>

      {open && (
        <div className="navMobile navMobilePortal" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <button className="navMobileClose" onClick={() => setOpen(false)} type="button" aria-label="Close menu">✕</button>
          <MobileLangPanel onDone={() => setOpen(false)} />
        </div>
      )}
    </nav>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const onLocationChange = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onLocationChange);
    return () => window.removeEventListener('popstate', onLocationChange);
  }, []);

  return (
    <LangProvider>
      <AppInner path={path} setPath={setPath} />
    </LangProvider>
  );
}

function RouteView({ path, setPath }) {
  if (path === '/about') return <Suspense fallback={null}><MobileAboutPage setPath={setPath} /></Suspense>;
  if (path === '/services') return <Suspense fallback={null}><MobileServicesPage setPath={setPath} /></Suspense>;
  if (path === '/work') return <Suspense fallback={null}><WorkPage setPath={setPath} /></Suspense>;
  if (path === '/contact') return <Suspense fallback={null}><ContactPage setPath={setPath} /></Suspense>;
  if (path === '/legal/privacy') return <Suspense fallback={null}><PrivacyPage setPath={setPath} /></Suspense>;
  if (path === '/legal/terms') return <Suspense fallback={null}><TermsPage setPath={setPath} /></Suspense>;
  return <HomeView setPath={setPath} />;
}

function AppInner({ path, setPath }) {
  const [renderedPath, setRenderedPath] = useState(path);
  const [phase, setPhase] = useState('in'); // 'in' | 'out'
  const isMobile = useIsMobile();

  useEffect(() => {
    if (path === renderedPath) return;
    setPhase('out');
    const t = setTimeout(() => {
      setRenderedPath(path);
      setPhase('in');
    }, 180);
    return () => clearTimeout(t);
  }, [path, renderedPath]);

  return (
    <>
      <div className={phase === 'out' ? 'routeFade routeFadeOut' : 'routeFade routeFadeIn'}>
        <RouteView path={renderedPath} setPath={setPath} />
      </div>
      {isMobile && <MobileNav path={path} setPath={setPath} />}
      {!isMobile && <FloatingLangSwitcher />}
    </>
  );
}


function HomeView({ setPath }) {
  const [scrolled, setScrolled] = useState(false);
  const [heroScroll, setHeroScroll] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollFade, setScrollFade] = useState(false);
  const heroRef = useRef(null);
  const isMobile = useIsMobile();
  const t = useT();

  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      setScrolled(sy > 40);
      setShowScrollTop(sy > 900);
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (sy - vh * 0.2) / (vh * 0.7)));
      setHeroScroll(progress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onFade = () => {
      setScrollFade(true);
      setTimeout(() => setScrollFade(false), 260);
    };
    window.addEventListener('mxScrollFade', onFade);
    return () => window.removeEventListener('mxScrollFade', onFade);
  }, []);

  return (
    <div className="app">
      <Navbar scrolled={scrolled} />
      <div className={scrollFade ? 'scrollFadeOverlay scrollFadeOverlayShow' : 'scrollFadeOverlay'} aria-hidden="true" />

      {/* ── HERO ── */}
      <section
        className="hero"
        aria-label="Hero"
        ref={heroRef}
        style={{
          filter: isMobile ? 'none' : `blur(${heroScroll * 12}px)`,
          opacity: isMobile ? 1 : 1 - heroScroll * 0.85,
          transform: isMobile ? 'none' : `scale(${1 - heroScroll * 0.04})`,
          pointerEvents: !isMobile && heroScroll > 0.8 ? 'none' : 'auto',
        }}
      >
        {!isMobile && <HeroBackground />}
        <div className="heroPattern" aria-hidden="true" />
        <div className="heroGlow" aria-hidden="true" />

        <div className="heroContent">
          <div className="heroEyebrow" aria-hidden="true">
            <span className="heroSigil">✦</span>
          </div>
          <h1 className="heroTitle" aria-label="Maurinex">
            <MetallicWordmark />
          </h1>
          <div className="heroTagline" aria-label="Services that reflect">
            <span className="heroTagWord">{t('hero.tagline.word1')}</span>
            <span className="heroTagDot">.</span>
            <span className="heroTagWord">{t('hero.tagline.word2')}</span>
            <span className="heroTagDot">.</span>
            <span className="heroTagWord">{t('hero.tagline.word3')}</span>
          </div>
          <div className="heroActions">
            <HudButton href="#contact" label={t('nav.cta')} className="hudBtnHero" />
          </div>
        </div>

        <div className="scrollHint" aria-hidden="true">
          <span className="scrollText">{t('hero.scroll')}</span>
          <div className="scrollLine" />
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section className="section aboutSection" id="about" aria-label="About">
        <div className="sectionInner aboutInner">
          <div className="aboutLeft" aria-hidden="true">
            <div className="svcCard aboutCard">
              <LazySvcCardImg image={MeImg} />
              <div className="svcCardGlow" />
            </div>
            <div className="aboutCornerTl" />
            <div className="aboutCorner" />
            <div className="aboutFrameMeta">
              <span className="aboutMetaRole">{t('about.role')}</span>
              <span>{t('about.location')}</span>
              <span>{t('about.est')}</span>
            </div>
          </div>

          <div className="aboutRight">
            <div className="sectionKicker">{t('about.kicker')}</div>
            <h2 className="sectionTitle aboutTitle">Melchisedek Philippe Maurice</h2>

            <div className="aboutBioBlock">
              <p className="aboutBioLead">{t('about.bio.lead')}</p>
              <p className="aboutBody">{t('about.bio.body')}</p>
            </div>

            <div className="aboutStats">
              <div className="aboutStat">
                <span className="aboutStatNum">10+</span>
                <span className="aboutStatLabel">{t('about.stat.projects')}</span>
              </div>
              <div className="aboutStat">
                <span className="aboutStatNum">3</span>
                <span className="aboutStatLabel">{t('about.stat.years')}</span>
              </div>
              <div className="aboutStat">
                <span className="aboutStatNum">1:1</span>
                <span className="aboutStatLabel">{t('about.stat.access')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW WE WORK ── */}
      <section className="section howSection" id="how" aria-label="How we work">
        <div className="sectionInner">
          <div className="sectionKicker">{t('how.kicker')}</div>
          <h2 className="sectionTitle">{t('how.title')}</h2>

          <div className="howTimeline">
            <div className="howTimelineTrack" aria-hidden="true">
              <div className="howTimelineLine" />
              {HOW_WE_WORK_KEYS.map((step, i) => (
                <div
                  key={step.step}
                  className="howTimelineDot"
                  style={{ left: `${(i / (HOW_WE_WORK_KEYS.length - 1)) * 100}%` }}
                  aria-hidden="true"
                />
              ))}
            </div>
            <div className="howGrid">
              {HOW_WE_WORK_KEYS.map((step, i) => (
                <article className="howCard" key={step.step}>
                  <div className="howStepNum" aria-hidden="true">{step.step}</div>
                  <div className="howCardBody">
                    <h3 className="howTitle">{t(step.titleKey)}</h3>
                    <p className="howBody">{t(step.bodyKey)}</p>
                    <div className="howAccent">{t(step.accentKey)}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {!isMobile && <ServicesPortal />}

      {/* ── WORK ── */}
      <section className="section workSection" id="work" aria-label="Selected work">
        <div className="sectionInner">
          <div className="sectionKicker">{t('work.kicker')}</div>
          <h2 className="sectionTitle">{t('work.title')}</h2>
          <p className="workTeaser">{t('work.teaser')}</p>

          <div className="workPortalGrid">
            <button
              className="workCard"
              onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/work'); setPath('/work'); }}
              aria-label="MCCEE — Editorial institution website"
            >
              <div className="workCardImg workCardImgMccee" />
              <div className="workCardGlow" />
              <div className="workCardInfo">
                <div className="workCardContent">
                  <h3 className="workCardTitle">MCCEE</h3>
                  <p className="workCardTag">{t('work.tag.mccee')}</p>
                  <div className="workCardPrompt">
                    {t('work.caseStudy')} <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            </button>

            <button
              className="workCard"
              onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/work'); setPath('/work'); }}
              aria-label="MaurAIR — Full-stack booking platform"
            >
              <div className="workCardImg workCardImgMaurair" />
              <div className="workCardGlow" />
              <div className="workCardInfo">
                <div className="workCardContent">
                  <h3 className="workCardTitle">MaurAIR</h3>
                  <p className="workCardTag">{t('work.tag.maurair')}</p>
                  <div className="workCardPrompt">
                    {t('work.caseStudy')} <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            </button>

            <button
              className="workCard"
              onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/work'); setPath('/work'); }}
              aria-label="MauricElle — Brand identity & web"
            >
              <div className="workCardImg workCardImgMauricelle" />
              <div className="workCardGlow" />
              <div className="workCardInfo">
                <div className="workCardContent">
                  <h3 className="workCardTitle">MauricElle</h3>
                  <p className="workCardTag">{t('work.tag.mauricelle')}</p>
                  <div className="workCardPrompt">
                    {t('work.caseStudy')} <ArrowRight size={14} />
                  </div>
                </div>
              </div>
            </button>
          </div>

          <button
            className="workViewAll"
            onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/work'); setPath('/work'); }}
          >
            {t('work.viewAll')} <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* ── CONTACT CTA ── */}
      <section className="section ctaSection" id="contact" aria-label="Get in touch">
        <div className="sectionInner">
          <div className="sectionKicker">{t('cta.kicker')}</div>
          <h2 className="sectionTitle">{t('cta.title')}</h2>
          <p className="workTeaser">{t('cta.body')}</p>

          <div className="ctaPortalGrid">
            <button
              className="ctaCard"
              onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/contact'); setPath('/contact'); }}
              aria-label="Open contact form"
            >
              <div className="ctaCardGlow" />
              <div className="ctaCardInner">
                <div className="ctaCardContent">
                  <div className="ctaCardIcon">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  </div>
                  <div className="ctaCardChannel">{t('cta.form.channel')}</div>
                  <h3 className="ctaCardTitle">{t('cta.form.title')}</h3>
                  <p className="ctaCardDesc">{t('cta.form.desc')}</p>
                  <div className="ctaCardPrompt">{t('cta.form.open')} <ArrowRight size={14} /></div>
                </div>
              </div>
            </button>

            <a
              className="ctaCard"
              href="https://wa.me/50646056792"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contact via WhatsApp"
            >
              <div className="ctaCardGlow" />
              <div className="ctaCardInner">
                <div className="ctaCardContent">
                  <div className="ctaCardIcon">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
                  </div>
                  <div className="ctaCardChannel">{t('cta.wa.channel')}</div>
                  <h3 className="ctaCardTitle">{t('cta.wa.title')}</h3>
                  <p className="ctaCardDesc">{t('cta.wa.desc')}</p>
                  <div className="ctaCardPrompt">{t('cta.wa.open')} <ArrowRight size={14} /></div>
                </div>
              </div>
            </a>
          </div>

          <div className="ctaPortalDivider">
            <span className="socialPortalLine" />
            <span className="socialPortalLabel">{t('cta.social.label')}</span>
            <span className="socialPortalLine" />
          </div>

          <div className="ctaSocialRow">
            <a href="https://wa.me/50646056792" className="ctaSocialCard" target="_blank" rel="noopener noreferrer">
              <span className="ctaSocialIcon"><WhatsApp size={18} /></span>
              <span className="ctaSocialName">WhatsApp</span>
              <span className="ctaSocialHandle">+509 46 05 6792</span>
            </a>
            <a href="#" className="ctaSocialCard" target="_blank" rel="noopener noreferrer">
              <span className="ctaSocialIcon"><Instagram size={18} /></span>
              <span className="ctaSocialName">Instagram</span>
              <span className="ctaSocialHandle">@maurinex</span>
            </a>
            <a href="https://www.facebook.com/profile.php?id=61586755045304" className="ctaSocialCard" target="_blank" rel="noopener noreferrer">
              <span className="ctaSocialIcon"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></span>
              <span className="ctaSocialName">Facebook</span>
              <span className="ctaSocialHandle">Maurinex</span>
            </a>
          </div>
        </div>
      </section>
      <footer className="footer" aria-label="Footer">
        <div className="footerInner">
          <div className="footerBrand">
            <span className="footerLogo" aria-label="Maurinex"><MetallicWordmark size="footer" /></span>
            <p className="footerBlurb">{t('footer.blurb')}</p>
          </div>
          <div className="footerCol">
            <div className="footerColTitle">{t('footer.nav.title')}</div>
            <a href="#about">{t('nav.about')}</a>
            <a href="#work">{t('nav.work')}</a>
            <a href="#services">{t('nav.services')}</a>
            <a href="#contact">{t('nav.contact')}</a>
          </div>
          <div className="footerCol">
            <div className="footerColTitle">{t('footer.legal.title')}</div>
            <a href="/legal/privacy" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/legal/privacy'); setPath('/legal/privacy'); }}>{t('footer.legal.privacy')}</a>
            <a href="/legal/terms" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/legal/terms'); setPath('/legal/terms'); }}>{t('footer.legal.terms')}</a>
          </div>
          <div className="footerCol">
            <div className="footerColTitle">{t('footer.social.title')}</div>
            <div className="footerSocial">
              <a href="#" aria-label="Instagram"><Instagram size={18} /></a>
              <a href="https://www.facebook.com/profile.php?id=61586755045304" aria-label="Facebook"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a>
            </div>
          </div>
        </div>
        <div className="footerBottom">
          <div className="footerLine" aria-hidden="true" />
          <div className="footerCopy">{t('footer.copy')}</div>
        </div>
      </footer>

      <button
        type="button"
        className={`scrollTopBtn ${showScrollTop ? 'scrollTopBtnShow' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 5l-7 7m7-7l7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
