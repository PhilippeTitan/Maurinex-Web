import React, { useEffect, useRef, useState, useCallback } from 'react';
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
    title: 'Web Development',
    tagline: 'From landing pages to full platforms.',
    image: WebDevImg,
    tiers: [
      {
        name: 'Digital Presence',
        price: 'Tier I',
        desc: 'High-converting landing pages and portfolio sites.',
        features: ['Custom Design System', 'Mobile Responsive', 'SEO Optimization', 'Basic CMS Integration'],
      },
      {
        name: 'Full Platform',
        price: 'Tier II',
        desc: 'Scalable web applications and complex portals.',
        features: ['Custom Backend / API', 'Advanced State Management', 'User Authentication', 'High-Performance Architecture'],
        highlight: true,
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
        name: 'Social Engagement',
        price: 'Tier I',
        desc: 'Fast-paced, optimized cuts for TikTok, Reels, and Shorts.',
        features: ['Dynamic Subtitles', 'Trend-focused pacing', 'Basic Color Correction', 'Quick Turnaround'],
      },
      {
        name: 'Cinematic Broadcast',
        price: 'Tier II',
        desc: 'Long-form, broadcast-ready narrative editing.',
        features: ['Advanced Color Grading', 'Sound Design & Mixing', 'Motion Graphics', 'Multi-cam Syncing'],
        highlight: true,
      },
    ],
  },
  {
    id: 'brand',
    icon: '◇',
    title: 'Brand & Identity',
    tagline: 'Visual systems that mean something.',
    image: BrandImg,
    tiers: [
      {
        name: 'Core Identity',
        price: 'Tier I',
        desc: 'The foundational elements of your visual brand.',
        features: ['Primary Logo Design', 'Color Palette', 'Typography Selection', 'Basic Brand Guidelines'],
      },
      {
        name: 'Comprehensive System',
        price: 'Tier II',
        desc: 'A complete, adaptable visual language for all mediums.',
        features: ['Logo Variations & Submarks', 'Custom Iconography', 'Social Media Kits', 'Extensive Brand Book'],
        highlight: true,
      },
    ],
  },
  {
    id: 'stream',
    icon: '◉',
    title: 'Streaming Setup',
    tagline: 'Broadcast-ready from day one.',
    image: StreamImg,
    tiers: [
      {
        name: 'Creator Baseline',
        price: 'Tier I',
        desc: 'Professional overlay and scene configurations.',
        features: ['Custom Overlays', 'Alert Configurations', 'Audio Routing Basic', 'OBS/Streamlabs Setup'],
      },
      {
        name: 'Studio Grade',
        price: 'Tier II',
        desc: 'Advanced, multi-system setups for high-end production.',
        features: ['Dual-PC Configuration', 'Advanced Audio Processing', 'Custom Stinger Transitions', 'Hardware Integrations'],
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
        name: 'On-Demand Rescue',
        price: 'Tier I',
        desc: 'Rapid response for critical system failures.',
        features: ['Priority Ticketing', 'Malware Removal', 'System Diagnostics', 'Data Recovery Basics'],
      },
      {
        name: 'Dedicated Retainer',
        price: 'Tier II',
        desc: 'Proactive maintenance and ongoing system monitoring.',
        features: ['Continuous Monitoring', 'Automated Backups', 'Security Patching', 'Direct Engineering Access'],
        highlight: true,
      },
    ],
  },
];

const WORK = [
  {
    id: 'maurair',
    name: 'MaurAIR',
    type: 'Broadcast Automation App',
    year: '2026',
    desc: 'Desktop app for automatic broadcast recording, renaming, and folder monitoring. Launching May 20th.',
    url: null,
    badge: 'Launching May 20',
  },
  {
    id: 'maurflow',
    name: 'MaurFlow',
    type: 'File Transfer Platform',
    year: '2025',
    desc: 'WeTransfer + CloudConvert fusion hosted on Cloudflare R2. Deep navy, electric cyan, gold.',
    url: null,
    badge: null,
  },
  {
    id: 'victoria',
    name: "Victoria's Platform",
    type: 'Author Website',
    year: '2025',
    desc: 'Next.js author platform with Neon Postgres, Prisma, NextAuth, three-theme system.',
    url: null,
    badge: null,
  },
  {
    id: 'mccee',
    name: 'MCCEE',
    type: 'Institution Website',
    year: '2025',
    desc: 'Maximalist luxury editorial site for an entrepreneurship institution. 12 program modules.',
    url: null,
    badge: null,
  },
];

const HOW_WE_WORK = [
  {
    step: '01',
    title: 'You reach out',
    body: 'Send a message via WhatsApp or email. Describe what you need — no formal brief required. We respond within 24 hours.',
    accent: 'WhatsApp · Email',
  },
  {
    step: '02',
    title: 'We scope it',
    body: "We align on deliverables, timeline, and the right service tier — Starter or Premium. You'll know exactly what you're getting before anything moves.",
    accent: 'Starter Pack · Premium Pack',
  },
  {
    step: '03',
    title: 'You pay to start',
    body: 'Payment via MonCash or NatCash. A deposit unlocks the production window. Remaining balance on delivery.',
    accent: 'MonCash · NatCash',
  },
  {
    step: '04',
    title: 'We build & deliver',
    body: 'Fast feedback loops. You review, request revisions within your tier, and we ship a clean handoff.',
    accent: 'Revisions · Clean Handoff',
  },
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

// ─── SERVICES SECTION (carousel + door-in-door) ──────────────────────────────

function ServicesPortal() {
  const [activeId, setActiveId] = useState(null);
  const [transitioning, setTransitioning] = useState(false);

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
          <div>
            <div className="sectionKicker">What we offer</div>
            <h2 className="sectionTitle">
              {activeId ? (
                <span className="svcTitleActive">
                  <span className="svcTitleIcon">{active?.icon}</span>
                  {active?.title}
                </span>
              ) : 'Service Portals'}
            </h2>
            </div>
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
                        <h3 className="svcCardTitle">{svc.title}</h3>
                        <p className="svcCardTag">{svc.tagline}</p>
                        <div className="svcCardPrompt">
                          TAP TO VIEW TIERS <ArrowRight size={14} />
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
              <div className="svcTierGrid">
                {active.tiers.map((tier, i) => (
                  <div key={i} className={`svcTier ${tier.highlight ? 'svcTierPremium' : ''}`}>
                    <div className="svcTierInner">
                      {tier.highlight && (
                        <div className="svcTierBadge">✦ Premium</div>
                      )}
                      <div className="svcTierHead">
                        <span className="svcTierPrice">{tier.price}</span>
                        <h3 className="svcTierName">{tier.name}</h3>
                        <p className="svcTierDesc">{tier.desc}</p>
                      </div>
                      <ul className="svcTierList">
                        {tier.features.map(f => (
                          <li key={f}>
                            <span className="svcTierCheck" aria-hidden="true">◆</span>
                            {f}
                          </li>
                        ))}
                      </ul>
                      <HudButton
                        href="#contact"
                        label={tier.highlight ? 'Select Premium' : `Select ${tier.price}`}
                        className={`hudBtnTier ${tier.highlight ? 'hudBtnTierPremium' : ''}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <button className="svcBackBtn" onClick={goBack} type="button" aria-label="Back to services">
                ← Back
              </button>
            </div>
          )}
        </div>

        {/* Payment Accounts (Imported from MaurAIR) */}
        <div className="pay-section">
          <div className="pay-section-grain" />
          <div className="blob blob-mc" />
          <div className="blob blob-nc" />
          <div className="blob blob-gold" />
          <div className="pay-section-label">Send Payment</div>
          <div className="pay-wrap">
            <div className="pay-card mc">
              <div className="orb" />
              <div className="pay-wm">MON</div>
              <div className="pay-top">
                <span className="pay-badge">MonCash</span>
                <div className="pay-dot-line" />
              </div>
              <div className="pay-num">4605 6792</div>
              <div className="pay-sub">Include your name in note</div>
            </div>
            <div className="pay-card nc">
              <div className="orb" />
              <div className="pay-wm">NAT</div>
              <div className="pay-top">
                <span className="pay-badge">NatCash</span>
                <div className="pay-dot-line" />
              </div>
              <div className="pay-num">3544 6969</div>
              <div className="pay-sub">Include your name in note</div>
            </div>
          </div>
        </div>

        {/* Payment Procedure (Imported from MaurAIR) */}
        <div className="howpay">
          <div className="howpay-title">Payment Procedure</div>
          <div className="howpay-steps">
            <div className="howpay-step">
              <div className="howpay-badge">
                <span className="howpay-phase">PHASE</span>
                <span className="howpay-n">01</span>
              </div>
              <div className="howpay-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>
              </div>
              <div className="howpay-k">Transfer Funds</div>
              <div className="howpay-v">Send payment via MonCash or NatCash to our official accounts.</div>
            </div>
            <div className="howpay-step">
              <div className="howpay-badge">
                <span className="howpay-phase">PHASE</span>
                <span className="howpay-n">02</span>
              </div>
              <div className="howpay-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
              </div>
              <div className="howpay-k">Verify Receipt</div>
              <div className="howpay-v">Send a screenshot to WhatsApp: <strong>+509 46056792</strong> or email us.</div>
            </div>
            <div className="howpay-step">
              <div className="howpay-badge">
                <span className="howpay-phase">PHASE</span>
                <span className="howpay-n">03</span>
              </div>
              <div className="howpay-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3" /></svg>
              </div>
              <div className="howpay-k">Lock in Window</div>
              <div className="howpay-v">Once verified, your project is officially queued in our production calendar.</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── CONTACT SECTION ─────────────────────────────────────────────────────────

function ContactSection() {
  const [fields, setFields] = useState({ name: '', email: '', service: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const isTyping = fields.name || fields.email || fields.service || fields.message;

  const set = (k) => (e) => setFields(f => ({ ...f, [k]: e.target.value }));

  const handleEmail = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      // TODO: Replace YOUR_FORM_ID with your real Formspree form ID (e.g. xabc1234)
      await fetch('https://formspree.io/f/YOUR_FORM_ID', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(fields),
      });
      setSubmitted(true);
    } catch {
      setSending(false);
    }
  };

  const handleWhatsApp = () => {
    const parts = [
      `Hi, I'm ${fields.name || 'a potential client'}.`,
      fields.service ? `I'm interested in: ${fields.service}.` : '',
      fields.message ? `Here's what I need:\n${fields.message}` : '',
    ].filter(Boolean).join('\n');
    const url = `https://wa.me/50646056792?text=${encodeURIComponent(parts)}`;
    window.open(url, '_blank', 'noopener');
  };

  const SOCIALS = [
    { label: 'Instagram', handle: '@maurinex', href: '#', cls: 'socialPortalInsta', icon: <Instagram size={20} /> },
    { label: 'Twitter / X', handle: '@maurinex', href: '#', cls: 'socialPortalTwitter', icon: <Twitter size={20} /> },
    { label: 'LinkedIn', handle: 'Melchi Maurice', href: '#', cls: 'socialPortalLinkedin', icon: <Linkedin size={20} /> },
  ];

  return (
    <section className="section ctaSection" id="contact" aria-label="Get in touch">
      <div className="sectionInner ctaInner">
        <div className="sectionKicker">Ready?</div>
        <h2 className="sectionTitle ctaTitle">Let's build something.</h2>
        <p className="ctaBody">Describe your idea — then choose how to send it.</p>

        {submitted ? (
          <div className="ctaSent">
            <span className="ctaSentIcon">✦</span>
            <p className="ctaSentTitle">Message received.</p>
            <p className="ctaSentSub">We'll get back to you within 24 hours.</p>
          </div>
        ) : (
          <div className="ctaCompose">
            {/* ── FIELDS ── */}
            <div className="ctaFormRow">
              <div className="ctaFieldWrap">
                <label className="ctaLabel" htmlFor="cta-name">Name</label>
                <input id="cta-name" className="ctaInput" type="text" placeholder="Name" value={fields.name} onChange={set('name')} />
              </div>
              <div className="ctaFieldWrap">
                <label className="ctaLabel" htmlFor="cta-email">Email</label>
                <input id="cta-email" className="ctaInput" type="email" placeholder="hello@example.com" value={fields.email} onChange={set('email')} />
              </div>
            </div>
            <div className="ctaFieldWrap">
              <label className="ctaLabel" htmlFor="cta-service">Service</label>
              <select id="cta-service" className="ctaInput ctaSelect" value={fields.service} onChange={set('service')}>
                <option value="">Select a service…</option>
                <option>Web Development</option>
                <option>Video Editing</option>
                <option>Brand &amp; Identity</option>
                <option>Streaming Setup</option>
                <option>Tech Support</option>
                <option>Other</option>
              </select>
            </div>
            <div className="ctaFieldWrap">
              <label className="ctaLabel" htmlFor="cta-message">Message</label>
              <textarea id="cta-message" className="ctaInput ctaTextarea" placeholder="Describe your idea — scope, timeline, budget…" value={fields.message} onChange={set('message')} />
            </div>

            {/* ── SEND CHANNELS ── */}
            <div className={`ctaChannels ${isTyping ? 'ctaChannelsActive' : ''}`}>
              <div className="ctaChannelsDivider">
                <span className="socialPortalLine" />
                <span className="socialPortalLabel">{isTyping ? 'send via' : 'or find me on'}</span>
                <span className="socialPortalLine" />
              </div>

              {isTyping ? (
                /* ── COMPOSE MODE: two send buttons ── */
                <div className="ctaSendRow">
                  <button type="button" className="ctaSendBtn ctaSendEmail" onClick={handleEmail} disabled={sending}>
                    <span className="ctaSendBtnIcon">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                    </span>
                    <span className="ctaSendBtnLabel">{sending ? 'Sending…' : 'Send via Email'}</span>
                    <span className="ctaSendBtnSub">maurinex.contact@gmail.com</span>
                  </button>
                  <button type="button" className="ctaSendBtn ctaSendWA" onClick={handleWhatsApp}>
                    <span className="ctaSendBtnIcon"><WhatsApp size={18} /></span>
                    <span className="ctaSendBtnLabel">Send via WhatsApp</span>
                    <span className="ctaSendBtnSub">Opens with your message pre-filled</span>
                  </button>
                </div>
              ) : (
                /* ── IDLE MODE: social links ── */
                <div className="socialPortalGrid">
                  <a href="https://wa.me/50646056792" className="socialPortalCard socialPortalWhatsapp" target="_blank" rel="noopener noreferrer">
                    <span className="socialPortalIcon"><WhatsApp size={20} /></span>
                    <span className="socialPortalName">WhatsApp</span>
                    <span className="socialPortalHandle">+509 46 05 6792</span>
                  </a>
                  {SOCIALS.map(s => (
                    <a key={s.label} href={s.href} className={`socialPortalCard ${s.cls}`} target="_blank" rel="noopener noreferrer">
                      <span className="socialPortalIcon">{s.icon}</span>
                      <span className="socialPortalName">{s.label}</span>
                      <span className="socialPortalHandle">{s.handle}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────

function Navbar({ scrolled }) {
  const [open, setOpen] = useState(false);

  const navLinks = [
    { label: 'About', href: '#about' },
    { label: 'Work', href: '#work' },
    { label: 'Services', href: '#services' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <nav className={`navbar ${scrolled ? 'navScrolled' : ''}`} aria-label="Primary navigation">
      <a className="navBrand" href="/" aria-label="Maurinex Home">
        <img src="/assets/img/logo.png" className="navLogoMark" alt="Maurinex Logo" />
        <span className="navBrandText" aria-label="Maurinex"><MetallicWordmark size="nav" /></span>
      </a>

      <div className="navLinks" role="list">
        {navLinks.map(l => (
          <a key={l.href} href={l.href} className="navLink" role="listitem">{l.label}</a>
        ))}
      </div>

      <HudButton href="#contact" label="Get Started" className="hudBtnNav" />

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
            <a key={l.href} href={l.href} className="navMobileLink" onClick={() => setOpen(false)}>{l.label}</a>
          ))}
          <HudButton href="#contact" label="Get Started" className="hudBtnMobileNav" onClick={() => setOpen(false)} />
        </div>
      )}
    </nav>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [scrolled, setScrolled] = useState(false);
  const [heroScroll, setHeroScroll] = useState(0);
  const heroRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const sy = window.scrollY;
      setScrolled(sy > 40);
      // hero blur/fade: starts at 20% of viewport height, completes at 90%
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
          <div aria-label="Services that reflect" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'16px',fontFamily:"'Barlow Condensed',sans-serif"}}>
            {/* Silver pill */}
            {['SERVICES','THAT'].map((word, i) => (
              <React.Fragment key={word}>
                <span style={{position:'relative',display:'inline-flex',alignItems:'center',justifyContent:'center',padding:'8px 24px',borderRadius:'999px',fontWeight:800,fontSize:'clamp(13px,1.6vw,18px)',letterSpacing:'6px',color:'#111',textShadow:'0 1px 0 rgba(255,255,255,0.4)',background:'linear-gradient(160deg,#e8e8e8 0%,#c2c2c2 20%,#f5f5f5 38%,#a8a8a8 55%,#d4d4d4 70%,#b0b0b0 85%,#e0e0e0 100%)',boxShadow:'inset 0 2px 0 #888,inset 0 -1px 0 rgba(255,255,255,0.5),0 4px 14px rgba(0,0,0,0.65)',border:'1px solid #999',overflow:'hidden'}}>
                  <span style={{position:'relative',zIndex:2}}>{word}</span>
                  <span style={{position:'absolute',inset:0,borderRadius:'999px',backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",backgroundSize:'200px',mixBlendMode:'overlay',opacity:0.6,pointerEvents:'none',zIndex:1}} />
                </span>
                {/* Sphere separator */}
                <span style={{display:'inline-block',width:'11px',height:'11px',borderRadius:'50%',background:'radial-gradient(circle at 35% 35%,#f0f0f0,#a0a0a0 55%,#686868 100%)',boxShadow:'0 2px 5px rgba(0,0,0,0.7),inset 0 1px 0 rgba(255,255,255,0.6)',flexShrink:0}} />
              </React.Fragment>
            ))}
            {/* Gold pill */}
            <span style={{position:'relative',display:'inline-flex',alignItems:'center',justifyContent:'center',padding:'8px 24px',borderRadius:'999px',fontWeight:800,fontSize:'clamp(13px,1.6vw,18px)',letterSpacing:'6px',color:'#111',textShadow:'0 1px 0 rgba(255,255,255,0.5)',background:'linear-gradient(160deg,#ffe066 0%,#c8940a 18%,#ffe680 36%,#a87200 54%,#f0c040 70%,#b8820e 85%,#ffd54f 100%)',boxShadow:'inset 0 2px 0 #8a5f00,inset 0 -1px 0 rgba(255,255,255,0.5),0 4px 14px rgba(0,0,0,0.65)',border:'1px solid #b8900a',overflow:'hidden'}}>
              <span style={{position:'relative',zIndex:2}}>REFLECT</span>
              <span style={{position:'absolute',inset:0,borderRadius:'999px',backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",backgroundSize:'200px',mixBlendMode:'overlay',opacity:0.6,pointerEvents:'none',zIndex:1}} />
            </span>
          </div>
          <div className="heroActions">
            <HudButton href="#services" label="SERVICES" className="hudBtnHero" />
          </div>
        </div>

        <div className="scrollHint" aria-hidden="true">
          <span className="scrollText">Scroll</span>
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
              <span className="aboutMetaName">Melchisedek Maurice</span>
              <span className="aboutMetaRole">Founder &amp; Lead Developer</span>
              <span>Port-au-Prince, Haiti</span>
              <span>Est. 2023</span>
            </div>
          </div>

          <div className="aboutRight">
            <div className="sectionKicker">About</div>
            <h2 className="sectionTitle aboutTitle">Melchisedek Philippe Maurice</h2>

            <div className="aboutBioBlock">
              <p className="aboutBioLead">
                Founder &amp; Lead Developer — developer, video editor, and graphic designer.
                I built the Maurinex ecosystem.
              </p>
              <p className="aboutBody">
                3 years of experience shipping web platforms, video systems, broadcast tools, and brand identities.
                Everything handled directly by me — my services reflect you.
              </p>
            </div>

            <div className="aboutStats">
              <div className="aboutStat">
                <span className="aboutStatNum">10+</span>
                <span className="aboutStatLabel">Projects Shipped</span>
              </div>
              <div className="aboutStat">
                <span className="aboutStatNum">3</span>
                <span className="aboutStatLabel">Years Experience</span>
              </div>
              <div className="aboutStat">
                <span className="aboutStatNum">1:1</span>
                <span className="aboutStatLabel">Direct Access</span>
              </div>
            </div>

            <a className="aboutArtLine" href="https://instagram.com/philippedezign" target="_blank" rel="noopener noreferrer">
              <span className="aboutArtLineLabel">Graphic Design</span>
              <span className="aboutArtLineSep">→</span>
              <span className="aboutArtLineHandle">@philippedezign</span>
            </a>

            <HudButton href="#contact" label="Contact Us" className="hudBtnInline" />
          </div>
        </div>
      </section>

      {/* ── HOW WE WORK ── */}
      <section className="section howSection" id="how" aria-label="How we work">
        <div className="sectionInner">
          <div className="sectionKicker">Process</div>
          <h2 className="sectionTitle">How we work</h2>

          <div className="howGrid">
            {HOW_WE_WORK.map((step) => (
              <article className="howCard" key={step.step}>
                <div className="howStep" aria-hidden="true">{step.step}</div>
                <h3 className="howTitle">{step.title}</h3>
                <p className="howBody">{step.body}</p>
                <div className="howAccent">{step.accent}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ServicesPortal />

      {/* ── WORK ── */}
      <section className="section workSection" id="work" aria-label="Selected work">
        <div className="sectionInner">
          <div className="sectionKicker">Portfolio</div>
          <h2 className="sectionTitle">Things I've built</h2>

          <div className="workGrid">
            {WORK.map((item) => (
              <article className="workCard" key={item.id}>
                <div className="workCardHead">
                  <div>
                    <h3 className="workCardName">{item.name}</h3>
                    <div className="workCardMeta">{item.type} · {item.year}</div>
                  </div>
                  {item.badge && (
                    <span className="workBadge">{item.badge}</span>
                  )}
                </div>
                <p className="workCardDesc">{item.desc}</p>
                <div className="workCardFooter">
                  {item.url ? (
                    <a href={item.url} className="workCardLink" target="_blank" rel="noopener noreferrer">Visit Site →</a>
                  ) : (
                    <span className="workCardLinkDisabled">URL coming soon</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTACT CTA ── */}
      <ContactSection />
      <footer className="footer" aria-label="Footer">
        <div className="footerInner">
          <div className="footerBrand">
            <span className="footerLogo" aria-label="Maurinex"><MetallicWordmark size="footer" /></span>
            <p className="footerBlurb">Portfolio-first digital services. Clear offers, clean execution, fast turnaround.</p>
          </div>
          <div className="footerCol">
            <div className="footerColTitle">Navigate</div>
            <a href="#about">About</a>
            <a href="#work">Work</a>
            <a href="#services">Services</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="footerCol">
            <div className="footerColTitle">Legal</div>
            <a href="/legal/privacy/">Privacy</a>
            <a href="/legal/terms/">Terms</a>
          </div>
          <div className="footerCol">
            <div className="footerColTitle">Social</div>
            <div className="footerSocial">
              <a href="#" aria-label="Instagram"><Instagram size={18} /></a>
              <a href="#" aria-label="Twitter"><Twitter size={18} /></a>
              <a href="#" aria-label="LinkedIn"><Linkedin size={18} /></a>
            </div>
          </div>
        </div>
        <div className="footerBottom">
          <div className="footerLine" aria-hidden="true" />
          <div className="footerCopy">© 2026 Maurinex · Delmas, Haiti · All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}