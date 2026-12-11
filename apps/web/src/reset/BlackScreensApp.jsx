import React, { useEffect } from 'react'
import { LANGUAGE_NAMES, LOCALES, useLang, useT } from '@mx/i18n'
import ScrollBoardHome from './ScrollBoardHome.jsx'
import ContactPanel from './ContactPanel.jsx'

const NAV_ITEMS = [
  { path: '/', stage: 'home', key: 'nav.home' },
  { path: '/services', stage: 'services', key: 'nav.services' },
  { path: '/work', stage: 'work', key: 'nav.work' },
  { path: '/about', stage: 'about', key: 'nav.about' },
  { path: '/contact', stage: 'contact', key: 'nav.contact' },
]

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

function LanguagePicker() {
  const { lang, setLang } = useLang()
  const t = useT()

  return (
    <div className="blackScreenLanguages" role="group" aria-label={t('common.language')}>
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          aria-label={LANGUAGE_NAMES[locale]}
          aria-pressed={lang === locale}
          onClick={() => setLang(locale)}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export default function BlackScreensApp() {
  const t = useT()
  const requestedPath = normalizePath(window.location.pathname)
  const requestedSection = NAV_ITEMS.find((item) => item.path === requestedPath && item.stage !== 'home')
  const path = requestedSection ? '/' : requestedPath
  const hashStage = window.location.hash.slice(1)
  const initialStage = requestedSection?.stage || (path === '/' && NAV_ITEMS.some((item) => item.stage === hashStage)
    ? hashStage
    : null)
  const title = pageTitle(path, t)
  const knownPath =
    NAV_ITEMS.some((item) => item.path === path) ||
    path === '/legal/privacy' ||
    path === '/legal/terms'

  useEffect(() => {
    document.title = `${title} — Maurinex`
  }, [title])

  useEffect(() => {
    if (requestedSection) window.history.replaceState(null, '', `/#${requestedSection.stage}`)
  }, [requestedSection])

  return (
    <div className={`blackScreen${path === '/' ? ' blackScreenHomeRoute' : ''}`}>
      <a className="blackScreenSkip" href="#main">{t('common.skipToContent')}</a>

      <header className="blackScreenHeader">
        <a className="blackScreenHome" href="/" aria-label="Maurinex">Maurinex</a>
        <nav aria-label={t('footer.nav.title')}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.path}
              href={`/#${item.stage}`}
              aria-current={path === item.path ? 'page' : undefined}
              onClick={(event) => {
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
      </header>

      {path === '/' ? (
        <ScrollBoardHome title={title} initialStage={initialStage} />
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
        <LanguagePicker />
      </footer>
    </div>
  )
}
