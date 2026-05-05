import React, { useEffect } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';

const STEPS = [
  { step: '01', titleKey: 'how.step1.title', bodyKey: 'how.step1.body', accentKey: 'how.step1.accent' },
  { step: '02', titleKey: 'how.step2.title', bodyKey: 'how.step2.body', accentKey: 'how.step2.accent' },
  { step: '03', titleKey: 'how.step3.title', bodyKey: 'how.step3.body', accentKey: 'how.step3.accent' },
  { step: '04', titleKey: 'how.step4.title', bodyKey: 'how.step4.body', accentKey: 'how.step4.accent' },
];

export default function MobileHowWorkPage({ setPath }) {
  const t = useT();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const goBack = () => {
    window.history.pushState({}, '', '/about');
    setPath?.('/about');
  };

  return (
    <div className="mobileAboutPage">
      <Navbar scrolled={true} context="how" />
      <main className="mobileAboutShell" aria-label={t('how.title')}>
        <button type="button" className="svcBackBtn svcBackBtnPage" onClick={goBack}>
          {t('ui.back')}
        </button>

        <header className="mobileAboutHeader">
          <div className="sectionKicker">{t('how.kicker')}</div>
          <h1>{t('how.title')}</h1>
        </header>

        <section className="mobileHowList" aria-label={t('how.title')}>
          {STEPS.map((step) => (
            <article className="mobileHowCard" key={step.step}>
              <div className="mobileHowStep">{step.step}</div>
              <div>
                <h2>{t(step.titleKey)}</h2>
                <p>{t(step.bodyKey)}</p>
                <span>{t(step.accentKey)}</span>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
