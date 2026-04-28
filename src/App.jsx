import React, { useEffect, useRef, useState, useCallback } from 'react';
import { LangProvider, useLang, useT } from './i18n';
import WorkPage from './WorkPage';
import ContactPage from './ContactPage';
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
        features: [
          'Everything in Brand Only',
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
        features: [
          'Everything in Web + Identity — or audit & refinement of existing brand assets',
          'YouTube, Twitch, Twitter/X — created and linked to your email & WhatsApp',
          'Auto DMs configured across all platforms',
          'Banner templates — all formats (16:9, 9:16, 1:1)',
          'User authentication and accounts',
          'Dynamic content and data storage',
          'Product store and payment processing',
          'Branded PDF — brand guidelines + full technical handoff',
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

// ─── LAZY BG IMAGE HOOK ───────────────────────────────────────────────────────

function useLazyBg(url) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !url) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.style.backgroundImage = `url(${url})`;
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
  return <div className="svcCardImg" ref={ref} />;
}


// ─── TIER CAROUSEL ───────────────────────────────────────────────────────────

function TierCarousel({ tiers, t, onBack }) {
  const trackRef = useRef(null);
  const [activeDot, setActiveDot] = useState(0);
  const isMulti = tiers.length > 2;

  useEffect(() => {
    if (!isMulti) return;
    const el = trackRef.current;
    if (!el) return;
    let isDown = false, startX = 0, scrollLeft = 0;
    const onDown = (e) => {
      isDown = true;
      startX = (e.pageX != null ? e.pageX : (e.touches && e.touches[0] ? e.touches[0].pageX : 0)) - el.offsetLeft;
      scrollLeft = el.scrollLeft;
    };
    const onUp = () => { isDown = false; };
    const onMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = (e.pageX != null ? e.pageX : (e.touches && e.touches[0] ? e.touches[0].pageX : 0)) - el.offsetLeft;
      el.scrollLeft = scrollLeft - (x - startX) * 1.2;
    };
    const onScroll = () => {
      const cardW = 320 + 20;
      setActiveDot(Math.round(el.scrollLeft / cardW));
    };
    el.addEventListener('mousedown', onDown);
    el.addEventListener('mouseleave', onUp);
    el.addEventListener('mouseup', onUp);
    el.addEventListener('mousemove', onMove);
    el.addEventListener('touchstart', onDown, { passive: true });
    el.addEventListener('touchend', onUp);
    el.addEventListener('touchmove', onMove, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('mousedown', onDown);
      el.removeEventListener('mouseleave', onUp);
      el.removeEventListener('mouseup', onUp);
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('touchstart', onDown);
      el.removeEventListener('touchend', onUp);
      el.removeEventListener('touchmove', onMove);
      el.removeEventListener('scroll', onScroll);
    };
  }, [isMulti]);

  const scrollToCard = (i) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * (320 + 20), behavior: 'smooth' });
    setActiveDot(i);
  };

  return (
    <>
      <div ref={trackRef} className={isMulti ? 'svcTierGrid svcTierGridScroll' : 'svcTierGrid'}>
        {tiers.map((tier, i) => (
          <div key={tier.name} className={tier.highlight ? 'svcTier svcTierPremium' : 'svcTier'}>
            <div className="svcTierInner">
              {tier.highlight && (
                <div className="svcTierBadge">{t('svc.badge.premium')}</div>
              )}
              <div className="svcTierHead">
                <span className="svcTierPrice">{tier.price}</span>
                <h3 className="svcTierName">{tier.name}</h3>
                <p className="svcTierDesc">{tier.desc}</p>
              </div>
              <ul className="svcTierList">
                {tier.features.map((f, fi) => (
                  <li key={fi}>
                    <span className="svcTierCheck" aria-hidden="true">◆</span>
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href="#contact"
                className={tier.highlight ? 'hudBtn hudBtnTier hudBtnTierPremium svcTierBtn' : 'hudBtn hudBtnTier svcTierBtn'}
                onClick={(e) => { e.preventDefault(); document.getElementById('contact') && document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }); }}
              >
                <span className="hudBrkt hudBrktTl" aria-hidden="true" />
                <span className="hudBrkt hudBrktTr" aria-hidden="true" />
                <span className="hudBrkt hudBrktBl" aria-hidden="true" />
                <span className="hudBrkt hudBrktBr" aria-hidden="true" />
                <span className="hudCenter">
                  <span className="svcTierBtnPrice">{tier.priceRange}</span>
                  <span className="svcTierBtnLabel">{t('svc.tier.select')}</span>
                </span>
                <span className="hudBarFill" aria-hidden="true" />
                <span className="hudScan" aria-hidden="true" />
              </a>
            </div>
          </div>
        ))}
      </div>
      {isMulti && (
        <div className="svcTierDots" aria-hidden="true">
          {tiers.map((_, i) => (
            <button
              key={i}
              className={i === activeDot ? 'svcTierDot svcTierDotActive' : 'svcTierDot'}
              onClick={() => scrollToCard(i)}
              type="button"
            />
          ))}
        </div>
      )}
    </>
  );
}


// ─── SERVICES SECTION (carousel + door-in-door) ──────────────────────────────

function ServicesPortal() {
  const [activeId, setActiveId] = useState(null);
  const [transitioning, setTransitioning] = useState(false);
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
    setTransitioning(true);
    setTimeout(() => {
      setActiveId(id);
      setTransitioning(false);
      
      // Auto-center view on selection with Navbar offset
      const timer = setTimeout(() => {
        const el = document.querySelector('.svcTierGrid');
        if (!el) return;

        const navbar = document.querySelector('.navbar');
        const navHeight = navbar ? navbar.offsetHeight : 0;
        const rect = el.getBoundingClientRect();
        const elTop = rect.top + window.scrollY;
        const elHeight = rect.height;
        const viewHeight = window.innerHeight;
        
        const visibleCenterY = navHeight + (viewHeight - navHeight) / 2;
        const targetScrollY = (elTop + elHeight / 2) - visibleCenterY;

        window.scrollTo({
          top: targetScrollY,
          behavior: 'smooth'
        });
      }, 50);
    }, 180);
  };

  const goBack = () => {
    setTransitioning(true);
    setTimeout(() => {
      setActiveId(null);
      setTransitioning(false);
      
      // Precise centering logic moved here
      const timer = setTimeout(() => {
        const el = document.querySelector('.svcCarousel');
        if (!el) return;

        const navbar = document.querySelector('.navbar');
        const navHeight = navbar ? navbar.offsetHeight : 0;
        const rect = el.getBoundingClientRect();
        const elTop = rect.top + window.scrollY;
        const elHeight = rect.height;
        const viewHeight = window.innerHeight;
        
        const visibleCenterY = navHeight + (viewHeight - navHeight) / 2;
        const targetScrollY = (elTop + elHeight / 2) - visibleCenterY;

        window.scrollTo({
          top: targetScrollY,
          behavior: 'smooth'
        });
      }, 50);
    }, 180);
  };

  // Removed useEffect for auto-centering on change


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
                {[...SERVICES, ...SERVICES].map((svc, idx) => (
                  <button
                    key={`${svc.id}-${idx}`}
                    onClick={() => selectService(svc.id)}
                    className="svcCard"
                  >
                    <LazySvcCardImg image={svc.image} />
                    <div className="svcCardInfo">
                      <div className="svcCardContent">
                        <h3 className="svcCardTitle">{SVC_I18N[svc.id]?.title || svc.title}</h3>
                        <p className="svcCardTag">{SVC_I18N[svc.id]?.tagline || svc.tagline}</p>
                        <div className="svcCardPrompt">
                          {t('svc.tap')} <ArrowRight size={14} />
                        </div>
                      </div>
                    </div>
                    <div className="svcCardGlow" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── TIER VIEW ── */}
          {activeId && active && (
            <div className="svcTierView">
              <button className="svcBackBtn" onClick={goBack} type="button" aria-label="Back to services">
                {t('svc.back')}
              </button>
              <TierCarousel tiers={active.tiers} t={t} />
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
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'es', label: 'ES' },
  { code: 'ht', label: 'KR' },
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
      {open && (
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
      )}
    </div>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────

export const Navbar = ({ scrolled, context = 'home' }) => {
  const [open, setOpen] = useState(false);
  const t = useT();

  const handleNav = (e, sectionId) => {
    e.preventDefault();
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
      setTimeout(() => {
        const el = document.getElementById(sectionId.replace('#', ''));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(sectionId.replace('#', ''));
      if (el) el.scrollIntoView({ behavior: 'smooth' });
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
    <nav className={`navbar ${scrolled ? 'navScrolled' : ''}`} aria-label="Primary navigation">
      <a className="navBrand" href="/" aria-label="Maurinex Home">
        <img src="/assets/img/logo.png" className="navLogoMark" alt="Maurinex Logo" />
        <span className="navBrandText" aria-label="Maurinex"><MetallicWordmark size="nav" /></span>
      </a>

      <div className="navLinks" role="list">
        {navLinks.map(l => (
          <a key={l.href} href={l.href} className="navLink" onClick={(e) => handleNav(e, l.href)} role="listitem">{t(l.labelKey)}</a>
        ))}
      </div>

      <div className="navRight">
        <LangSwitcher />
        <HudButton href="#contact" onClick={(e) => handleNav(e, '#contact')} label={t('nav.cta')} className="hudBtnNav" />
      </div>

      <button
        className={`navBurger ${open ? 'navBurgerOpen' : ''}`}
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
        type="button"
        aria-expanded={open}
      >
        <span /><span /><span />
      </button>

      {open && (
        <div className="navMobile" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <button className="navMobileClose" onClick={() => setOpen(false)} type="button" aria-label="Close menu">✕</button>
          {navLinks.map(l => (
            <a key={l.href} href={l.href} className="navMobileLink" onClick={(e) => handleNav(e, l.href)}>{t(l.labelKey)}</a>
          ))}
          <div className="navMobileLang"><LangSwitcher /></div>
          <HudButton href="#contact" label={t('nav.cta')} className="hudBtnMobileNav" onClick={(e) => handleNav(e, '#contact')} />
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

function AppInner({ path, setPath }) {  if (path === '/work') return <WorkPage setPath={setPath} />;
  if (path === '/contact') return <ContactPage setPath={setPath} />;

  return <HomeView setPath={setPath} />;
}


function HomeView({ setPath }) {
  const [scrolled, setScrolled] = useState(false);
  const [heroScroll, setHeroScroll] = useState(0);
  const heroRef = useRef(null);
  const t = useT();

  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      setScrolled(sy > 40);
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (sy - vh * 0.2) / (vh * 0.7)));
      setHeroScroll(progress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="app">
      <Navbar scrolled={scrolled} />

      {/* ── HERO ── */}
      <section
        className="hero"
        aria-label="Hero"
        ref={heroRef}
        style={{
          filter: `blur(${heroScroll * 12}px)`,
          opacity: 1 - heroScroll * 0.85,
          transform: `scale(${1 - heroScroll * 0.04})`,
          pointerEvents: heroScroll > 0.8 ? 'none' : 'auto',
        }}
      >
        <HeroBackground />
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
            <HudButton href="#services" label={t('hero.btn.services')} className="hudBtnHero" />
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

      <ServicesPortal />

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
            <a href="#" className="ctaSocialCard" target="_blank" rel="noopener noreferrer">
              <span className="ctaSocialIcon"><Twitter size={18} /></span>
              <span className="ctaSocialName">Twitter / X</span>
              <span className="ctaSocialHandle">@maurinex</span>
            </a>
            <a href="#" className="ctaSocialCard" target="_blank" rel="noopener noreferrer">
              <span className="ctaSocialIcon"><Linkedin size={18} /></span>
              <span className="ctaSocialName">LinkedIn</span>
              <span className="ctaSocialHandle">Melchi Maurice</span>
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
              <a href="#" aria-label="Twitter"><Twitter size={18} /></a>
              <a href="#" aria-label="LinkedIn"><Linkedin size={18} /></a>
            </div>
          </div>
        </div>
        <div className="footerBottom">
          <div className="footerLine" aria-hidden="true" />
          <div className="footerCopy">{t('footer.copy')}</div>
        </div>
      </footer>
    </div>
  );
}