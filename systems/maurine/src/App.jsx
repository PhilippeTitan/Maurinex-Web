import React, { useMemo, useState } from 'react';

const copyByLang = {
  en: {
    nav: { services: 'Services', contact: 'Contact', checkout: 'Checkout' },
    heroKicker: 'MAURINEX',
    heroTitle: 'Event Planning & Digital Execution',
    heroLead:
      'A portfolio-first website that sells services with a lightweight request flow — fast, responsive, and built for clarity.',
    ctaPrimary: 'View Services',
    ctaSecondary: 'Contact',
    sections: {
      work: {
        title: 'How We Work',
        cards: [
          { title: 'Strategy', text: 'Scope, deliverables, timelines, and milestones — crystal clear before we start.' },
          { title: 'Execution', text: 'Design + build + iterate with measurable checkpoints and fast feedback loops.' },
          { title: 'Delivery', text: 'Launch-ready output with handoff docs and support options.' }
        ]
      },
      next: {
        title: 'Ready to build?',
        text: 'Pick a service bundle, then send a structured request with your location and notes.'
      }
    },
    footer: '© Maurinex. All rights reserved.'
  },
  fr: {
    nav: { services: 'Services', contact: 'Contact', checkout: 'Checkout' },
    heroKicker: 'MAURINEX',
    heroTitle: 'Organisation & Exécution Digitale',
    heroLead:
      'Un site portfolio-first qui vend des services avec un flow de demande léger — rapide, responsive, clair.',
    ctaPrimary: 'Voir les services',
    ctaSecondary: 'Contact',
    sections: {
      work: {
        title: 'Comment on travaille',
        cards: [
          { title: 'Stratégie', text: 'Portée, livrables, délais, jalons — clair avant de démarrer.' },
          { title: 'Exécution', text: 'Design + build + itération avec feedback rapide.' },
          { title: 'Livraison', text: 'Livrable prêt pour le lancement + options de support.' }
        ]
      },
      next: {
        title: 'On lance ça ?',
        text: 'Choisis un pack, puis envoie une demande structurée avec localisation + notes.'
      }
    },
    footer: '© Maurinex. Tous droits réservés.'
  }
};

function useLang() {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem('maurine_lang');
      return saved || 'en';
    } catch {
      return 'en';
    }
  });

  const set = (next) => {
    setLang(next);
    try {
      localStorage.setItem('maurine_lang', next);
    } catch {}
    document.documentElement.lang = next;
  };

  return [lang, set];
}

export default function App() {
  const [lang, setLang] = useLang();
  const copy = useMemo(() => copyByLang[lang] || copyByLang.en, [lang]);

  return (
    <div className="page">
      <header className="header">
        <div className="brand" aria-label="Maurinex">
          <span className="brandMark">M</span>
          <span className="brandText">MAURINEX</span>
        </div>

        <nav className="nav" aria-label="Primary">
          <a className="navLink" href="/services/">
            {copy.nav.services}
          </a>
          <a className="navLink" href="/contact/">
            {copy.nav.contact}
          </a>
          <a className="navLink navPill" href="/checkout/">
            {copy.nav.checkout}
          </a>
        </nav>

        <div className="lang">
          <button className={`langBtn ${lang === 'en' ? 'isActive' : ''}`} onClick={() => setLang('en')} type="button">
            EN
          </button>
          <button className={`langBtn ${lang === 'fr' ? 'isActive' : ''}`} onClick={() => setLang('fr')} type="button">
            FR
          </button>
        </div>
      </header>

      <main>
        <section className="hero" aria-label="Hero">
          <div className="heroKicker">{copy.heroKicker}</div>
          <h1 className="heroTitle">{copy.heroTitle}</h1>
          <p className="heroLead">{copy.heroLead}</p>
          <div className="heroCtas">
            <a className="btn primary" href="/services/">
              {copy.ctaPrimary}
            </a>
            <a className="btn ghost" href="/contact/">
              {copy.ctaSecondary}
            </a>
          </div>
        </section>

        <section className="section" aria-label="How we work">
          <h2 className="sectionTitle">{copy.sections.work.title}</h2>
          <div className="grid">
            {copy.sections.work.cards.map((c) => (
              <article className="card" key={c.title}>
                <h3 className="cardTitle">{c.title}</h3>
                <p className="cardText">{c.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="cta" aria-label="Next step">
          <h2 className="ctaTitle">{copy.sections.next.title}</h2>
          <p className="ctaText">{copy.sections.next.text}</p>
          <div className="heroCtas">
            <a className="btn primary" href="/services/">
              {copy.ctaPrimary}
            </a>
            <a className="btn ghost" href="/checkout/">
              {copy.nav.checkout}
            </a>
          </div>
        </section>
      </main>

      <footer className="footer">{copy.footer}</footer>
    </div>
  );
}