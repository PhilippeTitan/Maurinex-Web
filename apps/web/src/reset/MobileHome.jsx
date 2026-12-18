import React, { useEffect, useState } from 'react'
import { SERVICES, PROJECTS, localizeServices } from '@mx/services'
import { useT } from '@mx/i18n'
import ContactPanel from './ContactPanel.jsx'
import { WORK_STAGE_HIDDEN } from './homeStageConfig.js'

const aboutIds = ['company', 'philosophy', 'history', 'approach', 'founder']

function AboutContent({ id, t }) {
  if (id === 'history') return ['foundation', 'commercial', 'company'].map((stage) => (
    <div key={stage}><h4>{t('about.history.' + stage + '.title')}</h4><p>{t('about.history.' + stage + '.body')}</p></div>
  ))
  if (id === 'approach') return <>
    {['understand', 'guide', 'execute', 'empower'].map((step) => (
      <div key={step}><h4>{t('about.approach.' + step + '.title')}</h4><p>{t('about.approach.' + step + '.body')}</p></div>
    ))}
    <p>{t('about.approach.principle')}</p>
  </>
  if (id === 'founder') return <><h4>{t('about.founder.name')}</h4><p>{t('about.founder.body')}</p><h4>{t('about.founder.initiatives')}</h4><p>{t('about.founder.initiatives.body')}</p></>
  if (id === 'company') return <><p>{t('about.company.body')}</p><p>{t('about.company.capabilities')}</p></>
  return <><p>{t('about.philosophy.body')}</p><p>{t('about.philosophy.examples')}</p><p>{t('about.philosophy.principle')}</p></>
}

export default function MobileHome() {
  const t = useT()
  const services = localizeServices(SERVICES, t)
  const [openService, setOpenService] = useState(null)
  const [openAbout, setOpenAbout] = useState(null)
  const [backgroundBlurred, setBackgroundBlurred] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setBackgroundBlurred(window.scrollY > window.innerHeight * 0.65)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const navigate = (event) => {
      const stage = event.detail?.stage
      const target = document.getElementById('mobile-' + stage)
      if (target) target.scrollIntoView({ behavior: 'smooth' })
    }
    window.addEventListener('maurinex:home-navigate', navigate)
    const initial = window.location.hash.slice(1)
    if (initial) document.getElementById('mobile-' + (WORK_STAGE_HIDDEN && initial === 'work' ? 'about' : initial))?.scrollIntoView()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) window.dispatchEvent(new CustomEvent('maurinex:home-stage-change', { detail: { stage: entry.target.dataset.stage } }))
      }
    }, { rootMargin: '-35% 0px -50% 0px' })
    document.querySelectorAll('.mobileHome [data-stage]').forEach((section) => observer.observe(section))
    return () => {
      observer.disconnect()
      window.removeEventListener('maurinex:home-navigate', navigate)
    }
  }, [])

  const requestService = (id) => {
    window.dispatchEvent(new CustomEvent('maurinex:contact-service-request', { detail: { serviceId: id } }))
    document.getElementById('mobile-contact')?.scrollIntoView({ behavior: 'smooth' })
  }

  return <main id="main" className={`mobileHome${backgroundBlurred ? ' is-background-blurred' : ''}`}>
    <section id="mobile-home" data-stage="home" className="mobileHero">
      <div className="homeHeroLockup">
        <h1 aria-label="Maurinex"><span>M</span><span className="heroAccent">Λ</span><span>U</span><span>R</span><span className="heroAccent">I</span><span>N</span><span>E</span><span>X</span></h1>
        <p>{t('hero.tagline.word1')} . {t('hero.tagline.word2')} . {t('hero.tagline.word3')}</p>
      </div>
    </section>
    <section id="mobile-services" data-stage="services" className="mobileSection">
      <h2>{t('nav.services')}</h2>
      <div className="mobileCards">
        {services.map((service) => <article className="mobileCard" key={service.id}>
          <button type="button" className="mobileServiceToggle" aria-expanded={openService === service.id} onClick={() => setOpenService(openService === service.id ? null : service.id)}>
            <img src={service.image} alt="" />
            <span>{service.title} <span aria-hidden="true">{openService === service.id ? '−' : '+'}</span></span>
          </button>
          {openService === service.id && <div className="mobileCardDetail">
            <p>{service.tagline}</p>
            <button type="button" className="serviceDetailRequestLink" onClick={() => requestService(service.id)}>{t('contact.request.chooseThis')} ↗</button>
            {service.tiers.map((tier) => <section key={tier.nameKey}>
              <h3>{tier.name}</h3>
              {tier.inheritLabel && <p>{tier.inheritLabel}</p>}
              <p>{tier.desc}</p>
              <ul>{tier.features.map((feature, index) => <li key={index}>{feature}</li>)}</ul>
            </section>)}
          </div>}
        </article>)}
      </div>
    </section>
    {!WORK_STAGE_HIDDEN && <section id="mobile-work" data-stage="work" className="mobileSection">
      <h2>{t('work.introTitle')}</h2>
      <div className="mobileCards">{PROJECTS.slice(0, 3).map((project) => <article className="mobileCard" key={project.id}><h3>{project.name || project.title}</h3><p>{t('work.project.' + project.id + '.desc')}</p></article>)}</div>
    </section>}
    <section id="mobile-about" data-stage="about" className="mobileSection">
      <h2>{t('about.overview.kicker')}</h2>
      <div className="mobileCards">{aboutIds.map((id, index) => <article className="mobileCard" key={id}>
        <button type="button" className="mobileAboutToggle" aria-expanded={openAbout === id} onClick={() => setOpenAbout(openAbout === id ? null : id)}>
          <small>{String(index + 1).padStart(2, '0')}</small>
          <span><strong>{t('about.' + id + '.title')}</strong><span>{t('about.overview.' + id)}</span></span>
          <span aria-hidden="true">{openAbout === id ? '−' : '+'}</span>
        </button>
        {openAbout === id && <div className="mobileCardDetail"><AboutContent id={id} t={t} /></div>}
      </article>)}</div>
    </section>
    <section id="mobile-contact" data-stage="contact" className="mobileSection"><ContactPanel /></section>
  </main>
}
