import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { serviceDetails as serviceDetailsByLang } from './services-data.js';

const copyByLang = {
  en: {
    nav: { home: 'Home', services: 'Services', contact: 'Contact' },
    hero: {
      eyebrow: '✦',
      cta: 'View Services',
      scroll: 'Scroll to Explore'
    },
    sections: {
      stats: {
        items: [
          { n: '10+', l: 'Projects shipped' },
          { n: '72h', l: 'Fast turnaround' },
          { n: '1:1', l: 'Direct communication' },
          { n: 'A+', l: 'Detail finish' }
        ]
      },
      about: {
        label: 'About',
        title: 'A boutique studio with a clean finish.',
        body: [
          'Maurinex blends design, planning, and systems into deliverables that feel premium and work in the real world.',
          'From events to websites, everything is built with clarity, pace, and a sharp eye for detail.'
        ],
        quote: 'Simple, intentional, and launch-ready.',
        cta: 'Contact'
      },
      work: {
        title: 'How We Work',
        cards: [
          { title: 'Strategy', text: 'Scope, deliverables, timelines, milestones — clear before we start.' },
          { title: 'Execution', text: 'Design + build + iterate with fast feedback loops.' },
          { title: 'Delivery', text: 'Launch-ready output with a clean handoff.' }
        ]
      },
      services: {
        title: 'Services',
        cta: 'See all services',
        items: [
          { title: 'Event Planning', icon: 'E', href: '/services/' },
          { title: 'Websites', icon: 'W', href: '/services/' },
          { title: 'Digital Systems', icon: 'S', href: '/services/' },
          { title: 'Brand & Visual', icon: 'B', href: '/services/' },
          { title: 'Support', icon: '+', href: '/services/' }
        ]
      },
      cta: {
        title: 'Ready to build?',
        body: 'Pick a service, then send a lightweight request so we can move from idea → result.',
        primary: 'View Services',
        secondary: 'Contact'
      }
    },
    footer: {
      blurb: 'Portfolio-first services: clear offers, clean execution, fast turnaround.',
      cols: {
        explore: 'Explore',
        legal: 'Legal'
      },
      links: {
        services: 'Services',
        contact: 'Contact',
        privacy: 'Privacy',
        terms: 'Terms'
      },
      social: {
        instagram: 'Instagram',
        tiktok: 'TikTok',
        email: 'Email'
      },
      copy: '© Maurinex. All rights reserved.'
    }
  },
  fr: {
    nav: { home: 'Accueil', services: 'Services', contact: 'Contact' },
    hero: {
      eyebrow: '✦',
      cta: 'Voir les services',
      scroll: 'Scroll to Explore'
    },
    sections: {
      stats: {
        items: [
          { n: '10+', l: 'Projets livrés' },
          { n: '72h', l: 'Délai rapide' },
          { n: '1:1', l: 'Communication directe' },
          { n: 'A+', l: 'Finition soignée' }
        ]
      },
      about: {
        label: 'À propos',
        title: 'Un studio boutique, une finition propre.',
        body: [
          'Maurinex mélange design, organisation et systèmes pour livrer des résultats premium, faits pour le terrain.',
          'Des événements aux sites web, tout est construit avec clarté, rythme et un œil fort pour le détail.'
        ],
        quote: 'Simple, intentionnel, prêt à lancer.',
        cta: 'Contact'
      },
      work: {
        title: 'Comment on travaille',
        cards: [
          { title: 'Stratégie', text: 'Portée, livrables, délais, jalons — clair avant de démarrer.' },
          { title: 'Exécution', text: 'Design + build + itération avec feedback rapide.' },
          { title: 'Livraison', text: 'Livraison propre + handoff clair.' }
        ]
      },
      services: {
        title: 'Services',
        cta: 'Voir tous les services',
        items: [
          { title: "Organisation d'événements", icon: 'E', href: '/services/' },
          { title: 'Sites web', icon: 'W', href: '/services/' },
          { title: 'Systèmes digitaux', icon: 'S', href: '/services/' },
          { title: 'Brand & visuels', icon: 'B', href: '/services/' },
          { title: 'Support', icon: '+', href: '/services/' }
        ]
      },
      cta: {
        title: 'On lance ça ?',
        body: "Choisis un service, puis envoie une demande légère pour passer vite de l'idée → au résultat.",
        primary: 'Voir les services',
        secondary: 'Contact'
      }
    },
    footer: {
      blurb: 'Services portfolio-first : offres claires, exécution propre, livraison rapide.',
      cols: {
        explore: 'Explorer',
        legal: 'Légal'
      },
      links: {
        services: 'Services',
        contact: 'Contact',
        privacy: 'Confidentialité',
        terms: 'Conditions'
      },
      social: {
        instagram: 'Instagram',
        tiktok: 'TikTok',
        email: 'Email'
      },
      copy: '© Maurinex. Tous droits réservés.'
    }
  }
};

function splitHudLabel(label) {
  const raw = String(label || '').trim();
  if (!raw) return { left: '', right: '' };

  const bySpace = raw.split(/\s+/);
  if (bySpace.length >= 2) {
    return { left: bySpace[0], right: bySpace.slice(1).join(' ') };
  }

  return { left: raw, right: '' };
}

const HudButton = React.forwardRef(function HudButton(
  { href, label, className = '', ariaLabel, style, icon, ...rest },
  ref
) {
  const { left, right } = splitHudLabel(label);
  const a11y = ariaLabel || label;
  const iconNode = typeof icon === 'function' ? React.createElement(icon, {}) : icon;

  return (
    <a ref={ref} className={`hudBtn ${className}`.trim()} href={href} aria-label={a11y} style={style} {...rest}>
      <span className="hudBrkt hudBrktTl" aria-hidden="true" />
      <span className="hudBrkt hudBrktTr" aria-hidden="true" />
      <span className="hudBrkt hudBrktBl" aria-hidden="true" />
      <span className="hudBrkt hudBrktBr" aria-hidden="true" />

      <span className="hudCenter" aria-hidden="true">
        <span className="hudText hudLeft">{left}</span>
        <span className="hudIcon" aria-hidden="true">
          {iconNode || (
            <svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-label="Target">
              <path
                fill="currentColor"
                d="M12 2a10 10 0 1 0 10 10A10.012 10.012 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8a8.009 8.009 0 0 1-8 8Zm0-14a6 6 0 1 0 6 6a6.006 6.006 0 0 0-6-6Zm0 10a4 4 0 1 1 4-4a4.005 4.005 0 0 1-4 4Zm0-6a2 2 0 1 0 2 2a2 2 0 0 0-2-2Z"
              />
            </svg>
          )}
        </span>
        {right ? <span className="hudText hudRight">{right}</span> : null}
      </span>

      <span className="hudBar" aria-hidden="true" />
      <span className="hudBarFill" aria-hidden="true" />
      <span className="hudScan" aria-hidden="true" />
    </a>
  );
});

HudButton.displayName = 'HudButton';
function useLang() {
  const pickAuto = () => {
    const raw = (
      (typeof navigator !== 'undefined' && (navigator.languages?.[0] || navigator.language)) ||
      (typeof document !== 'undefined' && document.documentElement.lang) ||
      'en'
    );

    const lower = String(raw).toLowerCase();
    return lower.startsWith('fr') ? 'fr' : 'en';
  };

  const [mode, setMode] = useState(() => {
    try {
      const storedMode = localStorage.getItem('maurine_lang_mode');
      const storedLang = localStorage.getItem('maurine_lang');
      if (storedMode) return storedMode;
      return storedLang ? 'manual' : 'auto';
    } catch {
      return 'auto';
    }
  });

  const [lang, setLang] = useState(() => {
    try {
      const stored = localStorage.getItem('maurine_lang');
      if (stored) return stored;
    } catch {}
    return pickAuto();
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('maurine_lang', lang);
      localStorage.setItem('maurine_lang_mode', mode);
    } catch {}
  }, [lang, mode]);

  useEffect(() => {
    if (mode !== 'auto') return;

    const sync = () => setLang(pickAuto());
    sync();

    window.addEventListener('languagechange', sync);
    return () => window.removeEventListener('languagechange', sync);
  }, [mode]);

  const set = (next) => {
    setMode('manual');
    setLang(next);
  };

  return [lang, set];
}
function useHeaderScrolled() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return scrolled;
}

function useLockBodyScroll(locked) {
  useEffect(() => {
    document.documentElement.classList.toggle('noScroll', locked);
    document.body.classList.toggle('noScroll', locked);
    return () => {
      document.documentElement.classList.remove('noScroll');
      document.body.classList.remove('noScroll');
    };
  }, [locked]);
}



function IconHome(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" {...props}>
      <path
        fill="currentColor"
        d="M12 3.1 3 10.6v10.3h6.4v-6.1h5.2v6.1H21V10.6L12 3.1Zm7 15.8h-2.4v-6.1H7.4v6.1H5V11.5l7-5.8 7 5.8v7.4Z"
      />
    </svg>
  );
}

function IconGrid(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" {...props}>
      <path fill="currentColor" d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z" />
    </svg>
  );
}

function IconMail(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" {...props}>
      <path
        fill="currentColor"
        d="M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 2v.4l-8 5.4-8-5.4V7h16ZM4 17V9.2l7.4 5a1 1 0 0 0 1.2 0l7.4-5V17H4Z"
      />
    </svg>
  );
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function GatedKineticNav({ items }) {
  const itemRefs = useRef([]);
  const rafRef = useRef(0);
  const [widths, setWidths] = useState(() => items.map(() => 66));
  const [hovered, setHovered] = useState(-1);

  const compute = (clientX) => {
    const base = 62;
    const max = 150;
    const radius = 170;

    const next = items.map((_, i) => {
      const el = itemRefs.current[i];
      if (!el) return base;
      const r = el.getBoundingClientRect();
      const center = r.left + r.width / 2;
      const dist = Math.abs(clientX - center);
      const t = clamp(1 - dist / radius, 0, 1);
      return Math.round(base + t * (max - base));
    });

    setWidths(next);
  };

  const onPointerMove = (e) => {
    const x = e.clientX;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => compute(x));
  };

  const reset = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    setHovered(-1);
    setWidths(items.map(() => 66));
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="gkNav" role="group" aria-label="Primary navigation" onPointerMove={onPointerMove} onPointerLeave={reset}>
      {items.map((item, i) => {
        const isOpen = hovered === i;
        const Icon = item.icon;

        return (
          <HudButton
            key={item.href}
            href={item.href}
            label={item.label}
            ariaLabel={item.label}
            icon={Icon}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className={'hudBtnHeader gkHud ' + (isOpen ? 'isOpen' : '')}
            style={{ width: widths[i] + 'px' }}
            onPointerEnter={() => setHovered(i)}
            onPointerLeave={() => setHovered(-1)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(-1)}
          />
        );
      })}
    </div>
  );
}
function MetallicWordmark() {
  return (
    <span className="h1-brand no-animate metallic-wordmark" aria-hidden="true">
      <span className="mx-letter mx-gold">
        <span className="mx-fill">M</span>
      </span>
      <span className="mx-letter mx-crimson mx-a">
        <span className="mx-lambda-container">
          <svg className="mx-lambda-svg" viewBox="0 0 100 100" role="img" aria-label="A">
            <defs>
              <linearGradient id="mx-crimson-grad-r1" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#fca5a5" />
                <stop offset="20%" stopColor="#ef4444" />
                <stop offset="45%" stopColor="#fee2e2" />
                <stop offset="55%" stopColor="#991b1b" />
                <stop offset="85%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#450a0a" />
              </linearGradient>
            </defs>
            <path
              d="M10,95 L50,20 L90,95"
              fill="none"
              stroke="url(#mx-crimson-grad-r1)"
              strokeWidth="14"
              strokeLinecap="butt"
            />
          </svg>
        </span>
      </span>
      <span className="mx-letter mx-gold">
        <span className="mx-fill">U</span>
      </span>
      <span className="mx-letter mx-gold">
        <span className="mx-fill">R</span>
      </span>
      <span className="mx-letter mx-crimson">
        <span className="mx-fill">I</span>
      </span>
      <span className="mx-letter mx-gold">
        <span className="mx-fill">N</span>
      </span>
      <span className="mx-letter mx-gold">
        <span className="mx-fill">E</span>
      </span>
      <span className="mx-letter mx-gold">
        <span className="mx-fill">X</span>
      </span>
    </span>
  );
}

function HeroBackground() {
  const wrapRef = useRef(null);
  const threeMountRef = useRef(null);
  const bgRef = useRef(null);
  const cursorRef = useRef(null);

  useEffect(() => {
    const wrapper = wrapRef.current;
    const mount = threeMountRef.current;
    if (!wrapper || !mount) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileMode = () => window.matchMedia && window.matchMedia('(max-width: 1024px)').matches;

    if (prefersReduced || isMobileMode()) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(0, 40, 120);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'heroCanvas heroCanvasThree';
    mount.appendChild(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const count = 15000;
    const positions = new Float32Array(count * 3);
    const aspect = Math.max(1, (wrapper.clientWidth || 1) / (wrapper.clientHeight || 1));
    const cols = Math.round(clamp(Math.sqrt(count * aspect), 120, 260));
    const rows = Math.ceil(count / cols);

    const spacingX = 2.5;
    const spacingY = 3.2;

    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      positions[i * 3] = (col - (cols - 1) / 2) * spacingX;
      positions[i * 3 + 1] = (row - (rows - 1) / 2) * spacingY;
      positions[i * 3 + 2] = 0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const GOLD = [0.85, 0.65, 0.15];
    const MUTED = [0.4, 0.3, 0.1];

    const vertexShader = `
      uniform float uTime;
      varying float vOpacity;
      varying vec3 vColor;

      void main() {
        vec3 pos = position;
        float d = distance(pos.xy, vec2(0.0));

        float wave = sin(pos.x * 0.1 - uTime * 1.8) * 4.0;
        wave += cos(pos.y * 0.12 + uTime * 1.2) * 3.0;
        wave += sin(d * 0.04 - uTime * 2.5) * 2.0;

        pos.z += wave;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = (900.0 / length(mvPosition.xyz)) * (0.8 + wave * 0.12);

        vColor = mix(vec3(${MUTED.join(',')}), vec3(${GOLD.join(',')}), clamp(wave / 5.0 + 0.5, 0.0, 1.0));
        float shimmer = sin(pos.x * 0.5 + uTime * 4.0) * 0.15;
        vColor += shimmer;

        vOpacity = smoothstep(-10.0, 10.0, wave) * 0.7 + 0.3;

        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    const fragmentShader = `
      varying vec3 vColor;
      varying float vOpacity;

      void main() {
        float r = distance(gl_PointCoord, vec2(0.5));
        if (r > 0.5) discard;

        float strength = pow(1.0 - (r * 2.0), 1.5);
        gl_FragColor = vec4(vColor, vOpacity * strength);
      }
    `;

    const material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader,
      fragmentShader,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const points = new THREE.Points(geometry, material);
    points.rotation.x = -Math.PI / 3;
    scene.add(points);

    let raf = 0;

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

    const animate = () => {
      if (isMobileMode()) return;
      const time = performance.now() * 0.0005;
      material.uniforms.uTime.value = time;
      points.rotation.z = time * 0.03;
      renderer.render(scene, camera);
      raf = window.requestAnimationFrame(animate);
    };

    raf = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      try {
        if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
      } catch {}
    };
  }, []);

  useEffect(() => {
    const wrapper = wrapRef.current;
    const bg = bgRef.current;
    if (!wrapper || !bg) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = bg.getContext('2d');
    if (!ctx) return;

    let W = 1;
    let H = 1;
    let dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

    let rafId = 0;
    let running = false;

    let mx = -9999;
    let my = -9999;

    const isMobileMode = () => window.matchMedia && window.matchMedia('(max-width: 1024px)').matches;
    const isMobileVfx = () => window.matchMedia && window.matchMedia('(max-width: 560px)').matches;

    function rng(a, b) {
      return a + Math.random() * (b - a);
    }

    function pick(a) {
      return a[Math.floor(Math.random() * a.length)];
    }

    const EMBER_COLS = ['#FFD700', '#FFA500', '#FF8C00', '#DAA520', '#FFCC44', '#FFB347', '#FF6000'];

    function Ember() {
      this.reset(true);
    }

    Ember.prototype.reset = function (init) {
      this.x = rng(0, W);
      this.y = init ? rng(0, H) : H + rng(10, 40);
      this.vx = rng(-0.25, 0.25);
      this.vy = -(rng(0.25, 0.95));
      this.r = rng(0.6, 2.8);
      this.maxA = rng(0.2, 0.65);
      this.a = init ? rng(0, this.maxA) : 0;
      this.color = pick(EMBER_COLS);
      this.glowR = this.r * rng(5, 11);
      this.tw = rng(0, Math.PI * 2);
      this.twSpd = rng(0.008, 0.022);
      this.curl = rng(-0.006, 0.006);
    };

    Ember.prototype.update = function () {
      this.tw += this.twSpd;
      const t = Math.sin(this.tw) * 0.18;
      this.x += this.vx + t;
      this.y += this.vy;
      this.vx += this.curl;

      if (this.x < -10) this.x = W + 10;
      if (this.x > W + 10) this.x = -10;

      if (this.a < this.maxA) this.a += 0.01;
      if (this.y < -40) this.reset(false);
    };

    Ember.prototype.draw = function () {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, this.a);
      const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.glowR);
      g.addColorStop(0, this.color);
      g.addColorStop(0.45, this.color + '55');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = Math.max(0, this.a);
      ctx.fillStyle = '#FFFDE4';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    let trail = [];

    function updateTrail() {
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].a -= 0.016;
        if (trail[i].a <= 0) trail.splice(i, 1);
      }
    }

    function drawTrail() {
      if (trail.length < 2) return;

      for (let i = 1; i < trail.length; i++) {
        const a = Math.min(trail[i].a, trail[i - 1].a);
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255,215,0,' + a + ')';
        ctx.lineWidth = 1.0;
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }

      if (trail.length > 0) {
        const tip = trail[trail.length - 1];
        ctx.save();
        ctx.globalAlpha = tip.a * 0.45;
        const g = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 28);
        g.addColorStop(0, 'rgba(255,215,0,0.4)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    const FLAME_LINK_DIST = 110;

    function drawFlameLinks(embers) {
      if (isMobileVfx()) return;
      if (mx === -9999) return;

      const dist = FLAME_LINK_DIST;
      const d2Max = dist * dist;

      for (let i = 0; i < embers.length; i++) {
        const dx = mx - embers[i].x;
        const dy = my - embers[i].y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= d2Max) continue;

        const d = Math.sqrt(d2);
        const a = (1 - d / dist) * 1.08;
        const grad = ctx.createLinearGradient(mx, my, embers[i].x, embers[i].y);
        grad.addColorStop(0, 'rgba(255,215,0,' + a + ')');
        grad.addColorStop(1, 'rgba(255,120,0,' + a * 0.5 + ')');
        ctx.beginPath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.57;
        ctx.moveTo(mx, my);
        ctx.lineTo(embers[i].x, embers[i].y);
        ctx.stroke();
      }
    }

    function drawSmoke(t) {
      const wisps = [
        { ox: 0.15, spd: 0.00014, size: 200 },
        { ox: 0.52, spd: 0.00011, size: 250 },
        { ox: 0.82, spd: 0.00017, size: 175 }
      ];

      for (let i = 0; i < wisps.length; i++) {
        const w = wisps[i];
        const cy = H - (((t * w.spd * H) + (i * H) / 3) % H);
        const cx = w.ox * W + Math.sin(t * 0.0007 + i) * 50;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w.size);
        g.addColorStop(0, 'rgba(28,16,4,0.028)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
    }

    let ripples = [];

    function spawnRipple(x, y) {
      ripples.push({ x: x, y: y, r: 0, a: 0.6 });
      setTimeout(() => ripples.push({ x: x, y: y, r: 0, a: 0.45 }), 115);
      setTimeout(() => ripples.push({ x: x, y: y, r: 0, a: 0.3 }), 250);
    }

    function updateDrawRipples() {
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].r += 2.2;
        ripples[i].a -= 0.012;
        if (ripples[i].a <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = ripples[i].a;
        ctx.strokeStyle = 'rgba(255,215,0,1)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(ripples[i].x, ripples[i].y, ripples[i].r, ripples[i].r * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    let embers = [];

    function buildEmbers() {
      const isMobile = isMobileMode();
      const areaDivisor = isMobile ? 3600 : 5200;
      const maxCount = 45;
      const count = Math.min(Math.floor((W * H) / areaDivisor), maxCount);
      embers = [];
      for (let i = 0; i < count; i++) embers.push(new Ember());
    }

    function resize() {
      const r = wrapper.getBoundingClientRect();
      W = Math.max(1, Math.floor(r.width));
      H = Math.max(1, Math.floor(r.height));
      dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

      bg.width = Math.floor(W * dpr);
      bg.height = Math.floor(H * dpr);
      bg.style.width = W + 'px';
      bg.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildEmbers();
      ctx.clearRect(0, 0, W, H);

      if (isMobileMode()) stopLoop();
      else startLoop();
    }

    const ro = new ResizeObserver(resize);
    ro.observe(wrapper);

    let t = 0;

    function loop() {
      if (prefersReduced || isMobileMode()) {
        stopLoop();
        ctx.clearRect(0, 0, W, H);
        return;
      }

      t++;
      ctx.clearRect(0, 0, W, H);
      drawSmoke(t);
      updateTrail();
      drawTrail();
      drawFlameLinks(embers);
      for (let i = 0; i < embers.length; i++) {
        embers[i].update();
        embers[i].draw();
      }
      updateDrawRipples();
      rafId = window.requestAnimationFrame(loop);
    }

    function startLoop() {
      if (running) return;
      running = true;
      rafId = window.requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (!running) return;
      running = false;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    function toLocal(e) {
      const r = wrapper.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function onPointerMove(e) {
      const p = toLocal(e);
      mx = p.x;
      my = p.y;
      trail.push({ x: p.x, y: p.y, a: 0.6 });
      if (trail.length > 60) trail.shift();
    }

    function onPointerLeave() {
      mx = -9999;
      my = -9999;
    }

    function onPointerDown(e) {
      const p = toLocal(e);
      spawnRipple(p.x, p.y);
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    wrapper.addEventListener('pointerdown', onPointerDown);

    resize();

    return () => {
      stopLoop();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
      wrapper.removeEventListener('pointerdown', onPointerDown);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const wrapper = wrapRef.current;
    const canvas = cursorRef.current;
    if (!wrapper || !canvas) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 1;
    let H = 1;
    let dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

    let raf = 0;
    const mouse = { x: -9999, y: -9999 };
    const prevMouse = { x: 0, y: 0 };

    let globalAlpha = 0;

    const mainTrail = [];
    const MAIN_LEN = 26;

    class Spirit {
      constructor(lag, r, g, b, len) {
        this.pos = { x: 600, y: 400 };
        this.lag = lag;
        this.r = r;
        this.g = g;
        this.b = b;
        this.len = len;
        this.trail = [];
      }
      update(t) {
        this.pos.x += (t.x - this.pos.x) * this.lag;
        this.pos.y += (t.y - this.pos.y) * this.lag;
        this.trail.push({ x: this.pos.x, y: this.pos.y });
        if (this.trail.length > this.len) this.trail.shift();
      }
      draw(ctx2, alpha) {
        if (alpha <= 0.01) return;
        for (let i = 1; i < this.trail.length; i++) {
          const t = i / this.trail.length;
          const a = this.trail[i];
          const b = this.trail[i - 1];
          ctx2.beginPath();
          ctx2.moveTo(b.x, b.y);
          ctx2.lineTo(a.x, a.y);
          ctx2.strokeStyle = `rgba(${this.r},${this.g},${this.b},${t * 0.35 * alpha})`;
          ctx2.lineWidth = t * 2;
          ctx2.lineCap = 'round';
          ctx2.stroke();
        }

        const g = ctx2.createRadialGradient(this.pos.x, this.pos.y, 0, this.pos.x, this.pos.y, 12);
        g.addColorStop(0, `rgba(${this.r},${this.g},${this.b},${0.55 * alpha})`);
        g.addColorStop(1, 'transparent');
        ctx2.beginPath();
        ctx2.arc(this.pos.x, this.pos.y, 12, 0, Math.PI * 2);
        ctx2.fillStyle = g;
        ctx2.fill();

        ctx2.beginPath();
        ctx2.arc(this.pos.x, this.pos.y, 2, 0, Math.PI * 2);
        ctx2.fillStyle = `rgba(255,240,180,${0.85 * alpha})`;
        ctx2.shadowColor = `rgba(${this.r},${this.g},${this.b},0.8)`;
        ctx2.shadowBlur = 8;
        ctx2.fill();
        ctx2.shadowBlur = 0;
      }
    }

    const spirit1 = new Spirit(0.045, 220, 150, 30, 22);
    const spirit2 = new Spirit(0.028, 255, 220, 100, 18);

    const resize = () => {
      const r = wrapper.getBoundingClientRect();
      W = Math.max(1, Math.floor(r.width));
      H = Math.max(1, Math.floor(r.height));
      dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrapper);

    const onPointerMove = (e) => {
      const r = wrapper.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;

      const dx = mouse.x - prevMouse.x;
      const dy = mouse.y - prevMouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 1) globalAlpha = Math.min(1, globalAlpha + 0.08);

      prevMouse.x = mouse.x;
      prevMouse.y = mouse.y;
    };

    const onPointerLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);

    const drawCursor = () => {
      ctx.clearRect(0, 0, W, H);

      if (mouse.x === -9999) globalAlpha = Math.max(0, globalAlpha - 0.06);
      else globalAlpha = Math.max(0.08, Math.min(1, globalAlpha));

      if (globalAlpha <= 0.01) return;

      const target = { x: mouse.x, y: mouse.y };
      spirit1.update(target);
      spirit2.update(target);

      mainTrail.push({ x: target.x, y: target.y, a: globalAlpha });
      if (mainTrail.length > MAIN_LEN) mainTrail.shift();

      for (let i = 1; i < mainTrail.length; i++) {
        const t = i / mainTrail.length;
        const a = mainTrail[i];
        const b = mainTrail[i - 1];
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(a.x, a.y);
        ctx.strokeStyle = `rgba(255,215,120,${t * 0.12 * a.a})`;
        ctx.lineWidth = t * 1.4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      spirit1.draw(ctx, globalAlpha);
      spirit2.draw(ctx, globalAlpha);
    };

    const loop = () => {
      if (!prefersReduced) drawCursor();
      raf = window.requestAnimationFrame(loop);
    };

    raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="heroBg" aria-hidden="true" ref={wrapRef}>
      <div ref={threeMountRef} className="heroThreeMount" />
      <canvas ref={bgRef} className="heroCanvas heroCanvasSmoke" />
      <canvas ref={cursorRef} className="heroCanvas heroCanvasCursor" />
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useLang();
  const copy = useMemo(() => copyByLang[lang] || copyByLang.en, [lang]);
  const scrolled = useHeaderScrolled();
  const [mobileOpen, setMobileOpen] = useState(false);
  useLockBodyScroll(mobileOpen);
  const servicesCatalog = useMemo(() => serviceDetailsByLang[lang] || serviceDetailsByLang.en || [], [lang]);
  const featuredServices = useMemo(() => {
    const out = [];
    for (let catIndex = 0; catIndex < servicesCatalog.length; catIndex++) {
      const services = Array.isArray(servicesCatalog[catIndex]?.services) ? servicesCatalog[catIndex].services : [];
      for (let svcIndex = 0; svcIndex < services.length; svcIndex++) {
        const svc = services[svcIndex];
        if (!svc?.title) continue;
        out.push({ catIndex, svcIndex, title: svc.title, icon: svc.icon || '' });
        if (out.length >= 9) return out;
      }
    }
    return out;
  }, [servicesCatalog]);
  const navItems = useMemo(
    () => [
      { label: copy.nav.home, href: '/', icon: IconHome },
      { label: copy.nav.services, href: '/services/', icon: IconGrid },
      { label: copy.nav.contact, href: '/contact/', icon: IconMail }
    ],
    [copy.nav.contact, copy.nav.home, copy.nav.services]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="page">
      <header className={`header ${scrolled ? 'scrolled' : ''}`}>
        <div className="headerInner">
          <a className="brand" aria-label="Maurinex" href="/">
            <img
              className="brandLogo"
              src="/assets/img/brand/logo.webp"
              alt="Maurinex home"
              width="128"
              height="128"
              decoding="async"
            />
          </a>

          <div className="headerCenter">
            <GatedKineticNav items={navItems} />
          </div>
          <button
            className="navToggle"
            type="button"
            aria-label="Menu"
            aria-expanded={mobileOpen ? 'true' : 'false'}
            aria-controls="mobileNav"
            onClick={() => setMobileOpen((s) => !s)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div id="mobileNav" className={`mobileNav ${mobileOpen ? 'open' : ''}`} aria-hidden={mobileOpen ? 'false' : 'true'}>
        <div className="mobilePanel" role="dialog" aria-label="Mobile menu">
          <div className="mobileTop">
            <div className="mobileTitle">
              <img className="mobileLogo" src="/assets/img/brand/logo.webp" alt="Maurinex" width="80" height="80" />
            </div>
            <button className="mobileClose" type="button" onClick={() => setMobileOpen(false)}>
              Close
            </button>
          </div>

          <div className="mobileLinks">
            <a className="mobileLink" href="/" onClick={() => setMobileOpen(false)}>
              {copy.nav.home}
            </a>
            <a className="mobileLink" href="/services/" onClick={() => setMobileOpen(false)}>
              {copy.nav.services}
            </a>
            <a className="mobileLink mobileCta" href="/contact/" onClick={() => setMobileOpen(false)}>
              {copy.nav.contact}
            </a>
          </div>

          <div className="mobileLang" aria-label="Language">
            <button className={`langBtn ${lang === 'en' ? 'isActive' : ''}`} onClick={() => setLang('en')} type="button">
              EN
            </button>
            <button className={`langBtn ${lang === 'fr' ? 'isActive' : ''}`} onClick={() => setLang('fr')} type="button">
              FR
            </button>
          </div>

          <div className="mobileMeta">{copy.footer.copy}</div>
        </div>
      </div>

      <main>
        <section className="hero" aria-label="Hero">
          <HeroBackground />
          <div className="heroPattern" aria-hidden="true" />
          <div className="heroGlow" aria-hidden="true" />

          <div className="heroContent vis" data-fu="true">
            <div className="heroEyebrow" aria-hidden="true">
              <span className="heroSigil">{copy.hero.eyebrow}</span>
            </div>

            <h1 className="heroTitle" aria-label="Maurinex">
              <MetallicWordmark />
            </h1>

            <div className="heroTagline" aria-label="Services that reflect">
              <span className="heroTagWord">SERVICES</span>
              <span className="heroTagDot">.</span>
              <span className="heroTagWord">THAT</span>
              <span className="heroTagDot">.</span>
              <span className="heroTagWord">REFLECT</span>
            </div>

            <div className="heroActions">
              <HudButton href="/services/" label={copy.hero.cta} className="hudBtnHero" />
            </div>
          </div>

          <div className="scroll-hint">{copy.hero.scroll}</div>
        </section>

        <section className="statsBar" aria-label="Highlights">
          <div className="statsInner">
            {copy.sections.stats.items.map((s, idx) => (
              <React.Fragment key={`${s.n}-${s.l}`}>
                <div className="stat">
                  <div className="statN">{s.n}</div>
                  <div className="statL">{s.l}</div>
                </div>
                {idx !== copy.sections.stats.items.length - 1 && <div className="statDiv" aria-hidden="true" />}
              </React.Fragment>
            ))}
          </div>
        </section>

        <section aria-label={copy.sections.about.label}>
          <div className="aboutSection">
            <div className="aboutLeft">
              <div className="aboutFrame" aria-hidden="true">
                <div className="aboutPlaceholder">M</div>
              </div>
              <div className="aboutCornerTl" aria-hidden="true" />
              <div className="aboutCorner" aria-hidden="true" />
            </div>
            <div>
              <div className="label">{copy.sections.about.label}</div>
              <h2 className="display aboutTitle">{copy.sections.about.title}</h2>
              {copy.sections.about.body.map((p) => (
                <p className="aboutBody" key={p}>
                  {p}
                </p>
              ))}
              <div className="aboutQuote">{copy.sections.about.quote}</div>
              <div className="aboutCta">
                <HudButton href="/contact/" label={copy.sections.about.cta} className="hudBtnInline" />
              </div>
            </div>
          </div>
        </section>

        <section className="section" aria-label="How we work">
          <div className="workSection">
            <div className="sectionInner">
              <h2 className="sectionTitle">{copy.sections.work.title}</h2>
              <div className="workGrid">
                {copy.sections.work.cards.map((c) => (
                  <article className="workCard" key={c.title}>
                    <h3 className="workCardTitle">{c.title}</h3>
                    <p className="workCardText">{c.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="preview" aria-label="Services preview">
          <div className="sectionInner">
            <div className="previewHeader">
              <div>
                <h2 className="sectionTitle">{copy.sections.services.title}</h2>
              </div>
              <HudButton href="/services/" label={copy.sections.services.cta} className="hudBtnInline" />
            </div>

            <div className="previewGrid">
              {featuredServices.map((svc) => (
                <a
                  className="svcMini"
                  href={`/services/?cat=${svc.catIndex}&svc=${svc.svcIndex}`}
                  key={`${svc.catIndex}-${svc.svcIndex}`}
                  aria-label={svc.title}
                >
                  {svc.icon ? (
                    <span className="svcMiniIcon" aria-hidden="true">
                      {svc.icon}
                    </span>
                  ) : null}
                  <span className="svcMiniTitle">{svc.title}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <div className="divider" aria-hidden="true" />

        <section aria-label="Call to action">
          <div className="ctaBanner">
            <div>
              <h2 className="ctaTitle">{copy.sections.cta.title}</h2>
              <p className="ctaBody">{copy.sections.cta.body}</p>
            </div>
            <div className="ctaActions">
              <HudButton href="/services/" label={copy.sections.cta.primary} className="hudBtnInline" />
              <HudButton href="/contact/" label={copy.sections.cta.secondary} className="hudBtnInline" />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer" aria-label="Footer">
        <div className="footerInner">
          <div>
            <div className="footerLogo">
              <img className="footerLogoImg" src="/assets/img/brand/logo.webp" alt="Maurinex" width="72" height="72" />
            </div>
            <p className="footerBlurb">{copy.footer.blurb}</p>
            <div className="footerSocial">
              <a href="#" aria-label={copy.footer.social.instagram}>
                {copy.footer.social.instagram}
              </a>
              <a href="#" aria-label={copy.footer.social.tiktok}>
                {copy.footer.social.tiktok}
              </a>
              <a href="/contact/" aria-label={copy.footer.social.email}>
                {copy.footer.social.email}
              </a>
            </div>
          </div>

          <div className="footerCol">
            <div className="footerColTitle">{copy.footer.cols.explore}</div>
            <ul>
              <li>
                <a href="/services/">{copy.footer.links.services}</a>
              </li>
              <li>
                <a href="/contact/">{copy.footer.links.contact}</a>
              </li>
            </ul>
          </div>

          <div className="footerCol">
            <div className="footerColTitle">{copy.footer.cols.legal}</div>
            <ul>
              <li>
                <a href="/legal/privacy/">{copy.footer.links.privacy}</a>
              </li>
              <li>
                <a href="/legal/terms/">{copy.footer.links.terms}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footerBottom">
          <div className="footerLine" aria-hidden="true" />
          <div className="footerCopy">{copy.footer.copy}</div>
        </div>
      </footer>
    </div>
  );
}

