import React, { Component, useEffect, useRef, useState, useCallback, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { LangProvider, useLang, useT } from './i18n';

// Components
import MobileNav from './components/MobileNav.jsx';
import MetallicWordmark from './components/MetallicWordmark.jsx';
import HudButton from './components/HudButton.jsx';

// Data

// Lazy-loaded pages
const HeroBackground = lazy(() => import('./components/HeroBackground.jsx'));
const ServicesPortal = lazy(() => import('./components/ServicesPortal.jsx'));
const WorkPage = lazy(() => import('./WorkPage.jsx'));
const ContactPage = lazy(() => import('./ContactPage.jsx'));
const PrivacyPage = lazy(() => import('./PrivacyPage.jsx'));
const TermsPage = lazy(() => import('./TermsPage.jsx'));
const MobileAboutPage = lazy(() => import('./MobileAboutPage.jsx'));
const MobileServicesPage = lazy(() => import('./MobileServicesPage.jsx'));
const MobileHowWorkPage = lazy(() => import('./MobileHowWorkPage.jsx'));
const ArrowRight = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
);

class RouteErrorBoundary extends Component {
  state = { failed: false, error: null };

  static getDerivedStateFromError(error) {
    return { failed: true, error };
  }

  componentDidCatch(error) {
    const message = String(error?.message || error || '');
    console.error('Route Error:', error);
    
    const chunkLoadFailed = /import|module|chunk|fetch|loading/i.test(message);
    if (chunkLoadFailed && !sessionStorage.getItem('mx-route-reload')) {
      sessionStorage.setItem('mx-route-reload', '1');
      window.location.reload();
    }
  }

  componentDidUpdate(prevProps) {
    if (prevProps.path !== this.props.path && this.state.failed) {
      this.setState({ failed: false, error: null });
    }
  }

  render() {
    if (this.state.failed) {
      // If it's a known non-critical error, we could ignore it, but for now let's just allow manual reload
      return (
        <div className="routeError">
          <div className="routeErrorContent">
            <button type="button" onClick={() => {
              sessionStorage.removeItem('mx-route-reload');
              window.location.reload();
            }}>Reload</button>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <pre style={{ color: 'rgba(255,255,255,0.3)', fontSize: '9px', marginTop: '20px' }}>
                {this.state.error.message}
              </pre>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const Instagram = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
);

const WhatsApp = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
);

import MeImg from './assets/img/services/Me.webp';

const HOW_WE_WORK_KEYS = [
  { step: '01', titleKey: 'how.step1.title', bodyKey: 'how.step1.body', accentKey: 'how.step1.accent' },
  { step: '02', titleKey: 'how.step2.title', bodyKey: 'how.step2.body', accentKey: 'how.step2.accent' },
  { step: '03', titleKey: 'how.step3.title', bodyKey: 'how.step3.body', accentKey: 'how.step3.accent' },
  { step: '04', titleKey: 'how.step4.title', bodyKey: 'how.step4.body', accentKey: 'how.step4.accent' },
];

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

// ─── LAZY BG IMAGE HOOK (Used in About Section) ───────────────────────────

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
        img.onerror = () => el.classList.remove('mxSkeleton');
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

// ─── LANG SWITCHER ────────────────────────────────────────────────────────────

const LANGS = [
  { code: 'en', label: 'EN', name: 'English', region: 'United States' },
  { code: 'fr', label: 'FR', name: 'Francais', region: 'France' },
  { code: 'es', label: 'ES', name: 'Espanol', region: 'Spain' },
  { code: 'ht', label: 'HT', name: 'Kreyol', region: 'Haiti' },
];

function MobileLangPanel({ onDone }) {
  const { lang, setLang } = useLang();

  return (
    <div className="navMobileLangPanel">
      <div className="navMobileLangEyebrow">Language</div>
      <div className="navMobileLangGrid" role="listbox" aria-label="Choose language">
        {LANGS.map((l) => (
          <button
            key={l.code}
            className={`navMobileLangCard navMobileLangCard-${l.code} ${l.code === lang ? 'navMobileLangCardActive' : ''}`}
            type="button"
            role="option"
            aria-selected={l.code === lang}
            onClick={() => {
              setLang(l.code);
              onDone?.();
            }}
          >
            <span className="navMobileLangCode">{l.label}</span>
            <span className="navMobileLangName">{l.name}</span>
            <span className="navMobileLangRegion">{l.region}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FloatingLangSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const current = LANGS.find(l => l.code === lang) || LANGS[0];

  return (
    <div className={`floatingLang ${open ? 'floatingLangOpen' : ''}`} ref={ref}>
      <button
        className={`floatingLangBall floatingLangMain floatingLangFlag-${current.code}`}
        type="button"
        aria-label="Switch language"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        <span className="floatingLangLabel">{current.label}</span>
      </button>
      <div className="floatingLangOptions" role="listbox" aria-label="Choose language">
        {LANGS.filter(l => l.code !== lang).map((l, i) => (
          <button
            key={l.code}
            className={`floatingLangBall floatingLangFlag-${l.code}`}
            style={{ '--i': i }}
            type="button"
            role="option"
            aria-selected={false}
            aria-label={l.name}
            onClick={() => {
              setLang(l.code);
              setOpen(false);
            }}
          >
            <span className="floatingLangLabel">{l.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────

export const Navbar = ({ scrolled }) => {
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
    const targetScrollY = (rect.top + window.scrollY) + (rect.height / 2) - navHeight - (window.innerHeight - navHeight) / 2;
    window.scrollTo({ top: Math.max(0, targetScrollY), behavior: 'smooth' });
  };
  const handleNav = (e, sectionId) => {
    e.preventDefault();
    
    // Close any open overlays when navigating
    try {
      window.dispatchEvent(new CustomEvent('svcOverlayClose'));
    } catch {
      window.dispatchEvent(new Event('svcOverlayClose'));
    }

    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    setTimeout(() => {
      window.dispatchEvent(new Event('mxScrollFade'));
      if (sectionId === '#services') scrollToServicesCentered();
      else {
        const el = document.getElementById(sectionId.replace('#', ''));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
    setOpen(false);
  };
  const navLinks = [
    { labelKey: 'nav.about',    href: '#about' },
    { labelKey: 'nav.work',     href: '#work' },
    { labelKey: 'nav.contact',  href: '#contact' },
  ];
  return (
    <nav className={`navbar ${scrolled ? 'navScrolled' : ''} ${open ? 'navMenuOpen' : ''}`} aria-label="Primary navigation">
      <a className="navBrand" href="/">
        <img src="/assets/img/logo-nav.webp" className="navLogoMark" alt="Maurinex" />
        <span className="navBrandText"><MetallicWordmark size="nav" /></span>
      </a>
      <div className="navLinks">
        {navLinks.map(l => (
          <a key={l.href} href={l.href} className="navLink" onClick={(e) => handleNav(e, l.href)}>{t(l.labelKey)}</a>
        ))}
      </div>
      <div className="navRight">
        <HudButton href="#services" label={t('nav.services')} className="hudBtnNav" onClick={(e) => handleNav(e, '#services')} />
        <button className={`navBurger ${open ? 'navBurgerOpen' : ''}`} onClick={() => setOpen(!open)} type="button" aria-expanded={open} aria-label="Menu">
          <span /><span /><span />
        </button>
      </div>
      {open && createPortal(
        <div className="navMobile navMobilePortal">
          <button className="navMobileClose" onClick={() => setOpen(false)}>✕</button>
          <MobileLangPanel onDone={() => setOpen(false)} />
        </div>,
        document.body
      )}
    </nav>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    // Clear the reload flag on mount so we can auto-reload again if a new chunk failure occurs
    sessionStorage.removeItem('mx-route-reload');

    const onLocationChange = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onLocationChange);
    return () => window.removeEventListener('popstate', onLocationChange);
  }, []);
  return (
    <LangProvider>
      <RouteErrorBoundary path={path}>
        <Suspense fallback={<div className="mxLoadingScreen routeLoading" aria-label="Loading" />}>
          <AppInner path={path} setPath={setPath} />
        </Suspense>
      </RouteErrorBoundary>
    </LangProvider>
  );
}

function RouteView({ path, setPath }) {
  return (
    <RouteErrorBoundary path={path}>
      <Suspense fallback={<div className="routeLoading" aria-label="Loading" />}>
        {path === '/about' ? <MobileAboutPage setPath={setPath} /> :
         path === '/services' ? <MobileServicesPage setPath={setPath} /> :
         path === '/how' ? <MobileHowWorkPage setPath={setPath} /> :
         path === '/work' ? <WorkPage setPath={setPath} /> :
         path === '/contact' ? <ContactPage setPath={setPath} /> :
         path === '/legal/privacy' ? <PrivacyPage setPath={setPath} /> :
         path === '/legal/terms' ? <TermsPage setPath={setPath} /> :
         <HomeView setPath={setPath} />}
      </Suspense>
    </RouteErrorBoundary>
  );
}

function AppInner({ path, setPath }) {
  const [renderedPath, setRenderedPath] = useState(path);
  const [phase, setPhase] = useState('in');
  const isMobile = useIsMobile();
  const timeoutRef = useRef(null);
  const [svcActive, setSvcActive] = useState(false);

  useEffect(() => {
    if (!isMobile) return;

    let cancelled = false;
    const warmRoutes = () => {
      if (cancelled) return;
      import('./MobileServicesPage.jsx');
      import('./WorkPage.jsx');
    };
    const runWhenIdle = () => window.setTimeout(warmRoutes, 1100);
    const id = window.requestIdleCallback
      ? window.requestIdleCallback(runWhenIdle, { timeout: 1800 })
      : window.setTimeout(warmRoutes, 1400);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback && typeof id === 'number') window.cancelIdleCallback(id);
      else window.clearTimeout(id);
    };
  }, [isMobile]);

  useEffect(() => {
    const onOpen = () => setSvcActive(true);
    const onClose = () => setSvcActive(false);
    window.addEventListener('svcOverlayOpen', onOpen);
    window.addEventListener('svcOverlayClose', onClose);
    return () => {
      window.removeEventListener('svcOverlayOpen', onOpen);
      window.removeEventListener('svcOverlayClose', onClose);
    };
  }, []);

  useEffect(() => {
    if (path === renderedPath) return;
    
    if (isMobile) {
      setRenderedPath(path);
      setPhase('in');
      return;
    }
    
    setPhase('out');
    
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setRenderedPath(path);
      setPhase('in');
      timeoutRef.current = null;
    }, 180);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [path, renderedPath, isMobile]);

  return (
    <>
      <div className={phase === 'out' ? 'routeFade routeFadeOut' : 'routeFade routeFadeIn'}>
        <RouteView path={renderedPath} setPath={setPath} />
      </div>
      {isMobile && <MobileNav path={path} setPath={setPath} />}
      {!isMobile && !svcActive && <FloatingLangSwitcher />}
    </>
  );
}

function MobileHomeHub({ setPath }) {
  const t = useT();
  const goTo = (target) => {
    window.history.pushState({}, '', target);
    setPath(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const cards = [
    { target: '/services', kicker: t('nav.services'), title: t('svc.title'), body: t('svc.kicker') },
    { target: '/work', kicker: t('nav.work'), title: t('work.title'), body: t('work.kicker') },
    { target: '/about', kicker: t('nav.about'), title: 'About', body: t('about.kicker') },
    { target: '/contact', kicker: t('nav.contact'), title: t('nav.cta'), body: t('cta.kicker') },
  ];

  return (
    <section className="mobileHomeHub" aria-label="Maurinex mobile shortcuts">
      <div className="mobileHomeHubInner">
        {cards.map((card) => (
          <button key={card.target} type="button" className="mobileHomeHubCard" onClick={() => goTo(card.target)}>
            <span className="mobileHomeHubKicker">{card.kicker}</span>
            <span className="mobileHomeHubTitle">{card.title}</span>
            <span className="mobileHomeHubBody">{card.body}</span>
            <span className="mobileHomeHubArrow"><ArrowRight size={14} /></span>
          </button>
        ))}
      </div>
    </section>
  );
}

function HomeView({ setPath }) {
  const [scrolled, setScrolled] = useState(false);
  const [heroScroll, setHeroScroll] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollFade, setScrollFade] = useState(false);
  const isMobile = useIsMobile();
  const t = useT();
  const [svcOverlayActive, setSvcOverlayActive] = useState(false);

  useEffect(() => {
    const onSvcOpen = () => setSvcOverlayActive(true);
    const onSvcClose = () => setSvcOverlayActive(false);
    window.addEventListener('svcOverlayOpen', onSvcOpen);
    window.addEventListener('svcOverlayClose', onSvcClose);
    return () => {
      window.removeEventListener('svcOverlayOpen', onSvcOpen);
      window.removeEventListener('svcOverlayClose', onSvcClose);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    let lastScrolled = false;
    let lastShowScrollTop = false;
    let lastHeroScroll = 0;

    const updateScrollState = () => {
      raf = 0;
      const sy = window.scrollY;
      const nextScrolled = sy > 40;
      const nextShowScrollTop = sy > 900;
      const progress = Math.min(1, Math.max(0, (sy - window.innerHeight * 0.2) / (window.innerHeight * 0.7)));

      if (nextScrolled !== lastScrolled) {
        lastScrolled = nextScrolled;
        setScrolled(nextScrolled);
      }
      if (nextShowScrollTop !== lastShowScrollTop) {
        lastShowScrollTop = nextShowScrollTop;
        setShowScrollTop(nextShowScrollTop);
      }
      if (Math.abs(progress - lastHeroScroll) > 0.015 || progress === 0 || progress === 1) {
        lastHeroScroll = progress;
        setHeroScroll(progress);
      }
    };

    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(updateScrollState);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    updateScrollState();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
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
      {!svcOverlayActive && <Navbar scrolled={isMobile ? true : scrolled} />}
      <div className={scrollFade ? 'scrollFadeOverlay scrollFadeOverlayShow' : 'scrollFadeOverlay'} />

      <main>
      <section className="hero" style={{ filter: isMobile ? 'none' : `blur(${heroScroll * 12}px)`, opacity: isMobile ? 1 - heroScroll * 0.62 : 1 - heroScroll * 0.85 }}>
        {!isMobile && (
          <Suspense fallback={null}>
            <HeroBackground />
          </Suspense>
        )}
        {isMobile && (
          <div className="mobileHeroAmbient" aria-hidden="true">
            <span className="mobileHeroBackdrop" />
            <span className="mobileHeroAura mobileHeroAuraGold" />
            <span className="mobileHeroAura mobileHeroAuraRed" />
            <span className="mobileHeroGrid" />
            <span className="mobileHeroSparks" />
          </div>
        )}
        <div className="heroPattern" />
        <div className="heroGlow" />
        <div className="heroContent">
          <h1 className="heroTitle" aria-label="Maurinex"><MetallicWordmark /></h1>
          <div className="heroTagline">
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
          <div className="scrollArrows">
            <span className="scrollArrow" />
            <span className="scrollArrow" />
          </div>
        </div>
      </section>

      {isMobile ? (
        <MobileHomeHub setPath={setPath} />
      ) : (
      <>
      <section className="section aboutSection" id="about">
        <div className="sectionInner aboutInner">
          <div className="aboutLeft">
            <div className="svcCard aboutCard">
              <LazySvcCardImg image={MeImg} />
              <div className="svcCardGlow" />
            </div>
            <div className="aboutCornerTl" /><div className="aboutCorner" />
            <div className="aboutFrameMeta">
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
              <div className="aboutStat"><span className="aboutStatNum">10+</span><span className="aboutStatLabel">{t('about.stat.projects')}</span></div>
              <div className="aboutStat"><span className="aboutStatNum">3</span><span className="aboutStatLabel">{t('about.stat.years')}</span></div>
              <div className="aboutStat"><span className="aboutStatNum">1:1</span><span className="aboutStatLabel">{t('about.stat.access')}</span></div>
            </div>
          </div>
        </div>
      </section>

      {!isMobile && (
        <section className="section howSection" id="how">
          <div className="sectionInner">
            <div className="sectionKicker">{t('how.kicker')}</div>
            <h2 className="sectionTitle">{t('how.title')}</h2>
            <div className="howTimeline">
              <div className="howTimelineTrack"><div className="howTimelineLine" /></div>
              <div className="howGrid">
                {HOW_WE_WORK_KEYS.map(step => (
                  <article className="howCard" key={step.step}>
                    <div className="howStepNum">{step.step}</div>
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
      )}

      {!isMobile && (
        <Suspense fallback={null}>
          <ServicesPortal />
        </Suspense>
      )}

      <section className="section workSection" id="work">
        <div className="sectionInner">
          <div className="sectionKicker">{t('work.kicker')}</div>
          <h2 className="sectionTitle">{t('work.title')}</h2>
          <p className="workTeaser">{t('work.teaser')}</p>
          <div className="workPortalGrid">
            <button className="workCard" onClick={() => { window.history.pushState({}, '', '/work'); setPath('/work'); }}>
              <div className="workCardImg workCardImgMccee" /><div className="workCardGlow" />
              <div className="workCardInfo">
                <div className="workCardContent">
                  <h3 className="workCardTitle">MCCEE</h3>
                  <p className="workCardTag">{t('work.tag.mccee')}</p>
                  <div className="workCardPrompt">{t('work.caseStudy')} <ArrowRight size={14} /></div>
                </div>
              </div>
            </button>
            <button className="workCard" onClick={() => { window.history.pushState({}, '', '/work'); setPath('/work'); }}>
              <div className="workCardImg workCardImgMaurair" /><div className="workCardGlow" />
              <div className="workCardInfo">
                <div className="workCardContent">
                  <h3 className="workCardTitle">MaurAIR</h3>
                  <p className="workCardTag">{t('work.tag.maurair')}</p>
                  <div className="workCardPrompt">{t('work.caseStudy')} <ArrowRight size={14} /></div>
                </div>
              </div>
            </button>
            <button className="workCard" onClick={() => { window.history.pushState({}, '', '/work'); setPath('/work'); }}>
              <div className="workCardImg workCardImgMauricelle" /><div className="workCardGlow" />
              <div className="workCardInfo">
                <div className="workCardContent">
                  <h3 className="workCardTitle">MauricElle</h3>
                  <p className="workCardTag">{t('work.tag.mauricelle')}</p>
                  <div className="workCardPrompt">{t('work.caseStudy')} <ArrowRight size={14} /></div>
                </div>
              </div>
            </button>
          </div>
          <button className="workViewAll" onClick={() => { window.history.pushState({}, '', '/work'); setPath('/work'); }}>
            {t('work.viewAll')} <ArrowRight size={14} />
          </button>
        </div>
      </section>

      <section className="section ctaSection" id="contact">
        <div className="sectionInner">
          <div className="sectionKicker">{t('cta.kicker')}</div>
          <h2 className="sectionTitle">{t('cta.title')}</h2>
          <p className="workTeaser">{t('cta.body')}</p>
          <div className="ctaPortalGrid">
            <button className="ctaCard" onClick={() => { window.history.pushState({}, '', '/contact'); setPath('/contact'); }}>
              <div className="ctaCardGlow" /><div className="ctaCardInner"><div className="ctaCardContent">
                <div className="ctaCardIcon"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></div>
                <div className="ctaCardChannel">{t('cta.form.channel')}</div>
                <h3 className="ctaCardTitle">{t('cta.form.title')}</h3>
                <p className="ctaCardDesc">{t('cta.form.desc')}</p>
                <div className="ctaCardPrompt">{t('cta.form.open')} <ArrowRight size={14} /></div>
              </div></div>
            </button>
            <a className="ctaCard" href="https://wa.me/50946056792" target="_blank" rel="noopener noreferrer">
              <div className="ctaCardGlow" /><div className="ctaCardInner"><div className="ctaCardContent">
                <div className="ctaCardIcon"><WhatsApp size={28} /></div>
                <div className="ctaCardChannel">{t('cta.wa.channel')}</div>
                <h3 className="ctaCardTitle">{t('cta.wa.title')}</h3>
                <p className="ctaCardDesc">{t('cta.wa.desc')}</p>
                <div className="ctaCardPrompt">{t('cta.wa.open')} <ArrowRight size={14} /></div>
              </div></div>
            </a>
          </div>
          <div className="ctaPortalDivider"><span className="socialPortalLine" /><span className="socialPortalLabel">{t('cta.social.label')}</span><span className="socialPortalLine" /></div>
          <div className="ctaSocialRow">
            <a href="https://wa.me/50946056792" className="ctaSocialCard" target="_blank" rel="noopener noreferrer"><span className="ctaSocialIcon"><WhatsApp size={18} /></span><span className="ctaSocialName">WhatsApp</span><span className="ctaSocialHandle">+509 46 05 6792</span></a>
            <a href="#" className="ctaSocialCard" target="_blank" rel="noopener noreferrer"><span className="ctaSocialIcon"><Instagram size={18} /></span><span className="ctaSocialName">Instagram</span><span className="ctaSocialHandle">@maurinex</span></a>
            <a href="https://www.facebook.com/profile.php?id=61586755045304" className="ctaSocialCard" target="_blank" rel="noopener noreferrer"><span className="ctaSocialIcon"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></span><span className="ctaSocialName">Facebook</span><span className="ctaSocialHandle">Maurinex</span></a>
          </div>
        </div>
      </section>
      </>
      )}
      </main>

      {!isMobile && (
      <>
      <footer className="footer">
        <div className="footerInner">
          <div className="footerBrand">
            <span className="footerLogo"><MetallicWordmark size="footer" /></span>
            <p className="footerBlurb">{t('footer.blurb')}</p>
          </div>
          <div className="footerCol">
            <div className="footerColTitle">{t('footer.nav.title')}</div>
            <a href="#about">{t('nav.about')}</a><a href="#work">{t('nav.work')}</a><a href="#services">{t('nav.services')}</a><a href="#contact">{t('nav.contact')}</a>
          </div>
          <div className="footerCol">
            <div className="footerColTitle">{t('footer.legal.title')}</div>
            <a href="/legal/privacy" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/legal/privacy'); setPath('/legal/privacy'); }}>{t('footer.legal.privacy')}</a>
            <a href="/legal/terms" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/legal/terms'); setPath('/legal/terms'); }}>{t('footer.legal.terms')}</a>
          </div>
          <div className="footerCol">
            <div className="footerColTitle">{t('footer.social.title')}</div>
            <div className="footerSocial"><a href="#" aria-label="Instagram"><Instagram size={18} /></a><a href="https://www.facebook.com/profile.php?id=61586755045304" aria-label="Facebook"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a></div>
          </div>
        </div>
        <div className="footerBottom"><div className="footerLine" /><div className="footerCopy">{t('footer.copy')}</div></div>
      </footer>

      <button
        type="button"
        className={`scrollTopBtn ${(showScrollTop || svcOverlayActive) ? 'scrollTopBtnShow' : ''} ${svcOverlayActive ? 'scrollTopBtnOverlay' : ''}`}
        onClick={() => {
          if (svcOverlayActive) {
            try { window.dispatchEvent(new CustomEvent('svcOverlayRequestClose')); } catch { window.dispatchEvent(new Event('svcOverlayRequestClose')); }
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        aria-label={svcOverlayActive ? 'Close service details' : 'Scroll to top'}
      >
        {svcOverlayActive ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 5l-7 7m7-7l7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        )}
      </button>
      </>
      )}
    </div>
  );
}
