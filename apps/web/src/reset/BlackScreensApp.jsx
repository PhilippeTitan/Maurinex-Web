import React, { useEffect, useRef, useState } from 'react'
import { LANGUAGE_NAMES, LOCALES, useLang, useT } from '@mx/i18n'
import MobileHome from './MobileHome.jsx'
import ContactPanel from './ContactPanel.jsx'
import { WORK_STAGE_HIDDEN } from './homeStageConfig.js'

const ScrollBoardHome = React.lazy(() => import('./ScrollBoardHome.jsx'))

const NAV_ITEMS = [
  { path: '/', stage: 'home', key: 'nav.home' },
  { path: '/services', stage: 'services', key: 'nav.services' },
  { path: '/work', stage: 'work', key: 'nav.work', visible: !WORK_STAGE_HIDDEN },
  { path: '/about', stage: 'about', key: 'nav.about' },
  { path: '/contact', stage: 'contact', key: 'nav.contact' },
]
const THEME_STORAGE_KEY = 'maurinex-theme'

function readSavedTheme() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

function normalizePath(path) {
  const trimmed = path.replace(/\/+$/, '')
  return trimmed || '/'
}

function pageTitle(path, t) {
  const titles = {
    '/': t('nav.home'),
    '/services': t('nav.services'),
    '/work': t('nav.work'),
    '/about': t('nav.about'),
    '/contact': t('nav.contact'),
    '/legal/privacy': t('legal.privacy.title'),
    '/legal/terms': t('legal.terms.title'),
  }

  return titles[path] || t('common.notFound')
}

function HeaderLanguageSwitcher() {
  const { lang, setLang } = useLang()
  const t = useT()
  const [isOpen, setIsOpen] = useState(false)
  const switcherRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined
    const closeOnOutsideClick = (event) => {
      if (!switcherRef.current?.contains(event.target)) setIsOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  return (
    <div className="headerLanguageSwitcher" ref={switcherRef}>
      <button
        ref={triggerRef}
        type="button"
        className="headerLanguageButton"
        aria-label={t('common.language')}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.5 12h17M12 3c2.3 2.4 3.4 5.4 3.4 9S14.3 18.6 12 21c-2.3-2.4-3.4-5.4-3.4-9S9.7 5.4 12 3Z" />
        </svg>
      </button>
      {isOpen && (
        <div className="headerLanguageMenu" role="menu" aria-label={t('common.language')}>
          {LOCALES.map((locale) => (
            <button
              key={locale}
              type="button"
              role="menuitemradio"
              className="headerLanguageOption"
              lang={locale}
              aria-checked={lang === locale}
              onClick={() => {
                setLang(locale)
                setIsOpen(false)
                triggerRef.current?.focus()
              }}
            >
              <span>{LANGUAGE_NAMES[locale]}</span>
              <span className="headerLanguageCode">{locale.toUpperCase()}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function HeaderThemeSwitcher({ theme, onToggle }) {
  const t = useT()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  const label = t(nextTheme === 'light' ? 'theme.switchToLight' : 'theme.switchToDark')
  return (
    <button
      type="button"
      className="headerThemeButton"
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M20.2 15.4A8.7 8.7 0 0 1 8.6 3.8 8.8 8.8 0 1 0 20.2 15.4Z" />
        </svg>
      )}
    </button>
  )
}

export default function BlackScreensApp() {
  const t = useT()
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 700px)').matches)
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef(null)
  const menuButtonRef = useRef(null)
  const [theme, setTheme] = useState(readSavedTheme)
  const [isThemeTransitioning, setIsThemeTransitioning] = useState(false)
  const themeTransitionTimerRef = useRef(0)
  const requestedPath = normalizePath(window.location.pathname)
  const requestedSection = NAV_ITEMS.find((item) => item.path === requestedPath && item.stage !== 'home')
  const path = requestedSection ? '/' : requestedPath
  const hashStage = window.location.hash.slice(1)
  const resolvedInitialStage = requestedSection?.stage || (path === '/' && NAV_ITEMS.some((item) => item.stage === hashStage)
    ? hashStage
    : null)
  const initialStage = WORK_STAGE_HIDDEN && resolvedInitialStage === 'work' ? 'about' : resolvedInitialStage
  const title = pageTitle(path, t)
  const [activeStage, setActiveStage] = useState(path === '/' ? initialStage || 'home' : null)
  const knownPath =
    NAV_ITEMS.some((item) => item.path === path) ||
    path === '/legal/privacy' ||
    path === '/legal/terms'

  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)')
    const update = () => setIsMobile(query.matches)
    query.addEventListener('change', update)
    update()
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const outside = (event) => {
      if (!headerRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const escape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [menuOpen])

  const toggleTheme = () => {
    if (isThemeTransitioning) return
    const changeTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark')
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      changeTheme()
      return
    }

    setIsThemeTransitioning(true)
    themeTransitionTimerRef.current = window.setTimeout(() => {
      changeTheme()
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setIsThemeTransitioning(false))
      })
    }, 180)
  }

  useEffect(() => {
    document.title = `${title} — Maurinex`
  }, [title])

  useEffect(() => () => window.clearTimeout(themeTransitionTimerRef.current), [])

  useEffect(() => {
    const updateActiveStage = (event) => setActiveStage(event.detail?.stage || 'home')
    window.addEventListener('maurinex:home-stage-change', updateActiveStage)
    return () => window.removeEventListener('maurinex:home-stage-change', updateActiveStage)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Keep the selected theme for this session when storage is unavailable.
    }
  }, [theme])

  useEffect(() => {
    if (requestedSection) {
      const stage = WORK_STAGE_HIDDEN && requestedSection.stage === 'work' ? 'about' : requestedSection.stage
      window.history.replaceState(null, '', `/#${stage}`)
    }
  }, [requestedSection])

  return (
    <div className={`blackScreen${path === '/' ? ' blackScreenHomeRoute' : ''}${isThemeTransitioning ? ' is-theme-transitioning' : ''}`}>
      <a className="blackScreenSkip" href="#main">{t('common.skipToContent')}</a>

      <header className="blackScreenHeader" ref={headerRef}>
        <a className="blackScreenHome" href="/" aria-label="MΛURINEX home"><span>M</span><span className="heroAccent">Λ</span><span>U</span><span>R</span><span className="heroAccent">I</span><span>N</span><span>E</span><span>X</span></a>
        {isMobile && (
          <button
            ref={menuButtonRef}
            type="button"
            className="mobileMenuButton"
            aria-label={t('footer.nav.title')}
            aria-expanded={menuOpen}
            aria-controls="header-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" />
          </button>
        )}
        <div id="header-menu" className={`headerMenu${menuOpen ? ' is-open' : ''}`}>
        <nav aria-label={t('footer.nav.title')}>
          {NAV_ITEMS.filter((item) => item.visible !== false).map((item) => (
            <a
              key={item.path}
              href={`/#${item.stage}`}
              aria-current={path === '/'
                ? (activeStage === item.stage ? 'location' : undefined)
                : (path === item.path ? 'page' : undefined)}
              onClick={(event) => {
                setMenuOpen(false)
                if (path !== '/') return
                event.preventDefault()
                window.dispatchEvent(new CustomEvent('maurinex:home-navigate', {
                  detail: { stage: item.stage },
                }))
              }}
            >
              {t(item.key)}
            </a>
          ))}
        </nav>
        <div className="headerActions">
          <HeaderThemeSwitcher theme={theme} onToggle={toggleTheme} />
          <HeaderLanguageSwitcher />
        </div>
        </div>
      </header>

      {path === '/' ? (
        isMobile ? <MobileHome /> : <React.Suspense fallback={<main id="main" />}><ScrollBoardHome initialStage={initialStage} /></React.Suspense>
      ) : (
        <main id="main" className="blackScreenMain" tabIndex={-1}>
          <h1>{title}</h1>
          {path === '/contact' && <ContactPanel className="scrollContactPanelStandalone" />}
          {!knownPath && <a href="/">{t('common.returnHome')}</a>}
        </main>
      )}

      <footer className="blackScreenFooter">
        <nav aria-label={t('footer.legal.title')}>
          <a href="/legal/privacy" aria-current={path === '/legal/privacy' ? 'page' : undefined}>
            {t('footer.legal.privacy')}
          </a>
          <a href="/legal/terms" aria-current={path === '/legal/terms' ? 'page' : undefined}>
            {t('footer.legal.terms')}
          </a>
        </nav>
      </footer>
    </div>
  )
}
