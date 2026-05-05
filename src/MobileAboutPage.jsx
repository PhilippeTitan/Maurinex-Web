import React, { useEffect, useState } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';
import MeImg from './assets/img/services/Me.webp';

export default function MobileAboutPage({ setPath }) {
  const t = useT();
  const [view, setView] = useState('hub');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const goContact = () => {
    window.history.pushState({}, '', '/contact');
    setPath?.('/contact');
  };

  const goHow = () => {
    window.history.pushState({}, '', '/how');
    setPath?.('/how');
  };

  return (
    <div className="mobileAboutPage">
      <Navbar scrolled={true} context="about" />
      <main className="mobileAboutShell" aria-label="About">
        {view === 'hub' ? (
          <>
            <header className="mobileAboutHeader">
              <div className="sectionKicker">{t('about.kicker')}</div>
              <h1>About</h1>
            </header>

            <div className="mobileAboutChoiceGrid">
              <button type="button" className="mobileAboutChoice mobileAboutChoiceProfile" onClick={() => setView('profile')}>
                <span className="mobileAboutChoiceKicker">Profile</span>
                <span className="mobileAboutChoiceTitle">About Me</span>
                <span className="mobileAboutChoiceBody">Melchisedek Philippe Maurice, the work, the role, and the way I build.</span>
              </button>

              <button type="button" className="mobileAboutChoice mobileAboutChoiceProcess" onClick={goHow}>
                <span className="mobileAboutChoiceKicker">{t('how.kicker')}</span>
                <span className="mobileAboutChoiceTitle">{t('how.title')}</span>
                <span className="mobileAboutChoiceBody">Scope, payment, build, delivery, and handoff.</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <button type="button" className="svcBackBtn svcBackBtnPage" onClick={() => setView('hub')}>
              {t('ui.back')}
            </button>

            <section className="mobileAboutHero">
              <div className="mobileAboutPortrait">
                <img src={MeImg} alt="Melchisedek Philippe Maurice" />
                <div className="mobileAboutPortraitShade" aria-hidden="true" />
              </div>

              <div className="mobileAboutIntro">
                <div className="sectionKicker">{t('about.kicker')}</div>
                <h1>Melchisedek Philippe Maurice</h1>
                <p className="mobileAboutRole">{t('about.role')}</p>
              </div>
            </section>

            <section className="mobileAboutCopy" aria-label="About details">
              <p className="mobileAboutLead">{t('about.bio.lead')}</p>
              <p>{t('about.bio.body')}</p>
            </section>

            <section className="mobileAboutStats" aria-label="Profile stats">
              <div className="mobileAboutStat">
                <span>10+</span>
                <small>{t('about.stat.projects')}</small>
              </div>
              <div className="mobileAboutStat">
                <span>3</span>
                <small>{t('about.stat.years')}</small>
              </div>
              <div className="mobileAboutStat">
                <span>1:1</span>
                <small>{t('about.stat.access')}</small>
              </div>
            </section>

            <button type="button" className="mobileAboutCta" onClick={goContact}>
              {t('nav.cta')}
            </button>
          </>
        )}
      </main>
    </div>
  );
}
