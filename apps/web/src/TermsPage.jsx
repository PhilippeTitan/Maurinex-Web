import React, { useEffect } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';
import { COMPANY } from '@mx/services';

export default function TermsPage({ setPath }) {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const t = useT();

  return (
    <div className="wp">
      <Navbar scrolled={true} context="legal" />
      <div className="wp-noise" />
      <div className="wp-glow" />

      <main className="legalPage">
        <header className="legalHeader">
          <div className="legalKicker">{t('legal.terms.kicker')}</div>
          <h1 className="legalTitle">{t('legal.terms.title')}</h1>
          <p className="legalDate">{t('legal.updated')}</p>
        </header>

        <section className="legalSection">
          <h2 className="legalSecTitle">1. Overview</h2>
          <p className="legalBody">These terms govern all service engagements between you (the client) and Maurinex. By commissioning work, you agree to these terms. Services include web development, video editing, brand identity, streaming setup, tech support, and broadcast automation.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">2. Engagements & Scope</h2>
          <p className="legalBody">Every project begins with an agreed scope — deliverables, timeline, and the right service tier (Starter Pack or Premium Pack). Work begins only after scope is confirmed and the deposit is received. Any additions to scope after confirmation are treated as a new engagement or a paid extension.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">3. Payment</h2>
          <p className="legalBody">A deposit is required to open the production window. The remaining balance is due upon delivery before final files are handed over. Payments are processed via MonCash or NatCash. Maurinex reserves the right to pause or cancel work if payment obligations are not met.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">4. Revisions</h2>
          <p className="legalBody">Each tier includes a defined number of revisions. Revision rounds beyond what is included in your tier are billed at an agreed rate. Revisions do not include new features or scope changes.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">5. Intellectual Property</h2>
          <p className="legalBody">Upon receipt of full payment, the client owns all final deliverables. Maurinex retains the right to display the work in its portfolio unless the client explicitly requests otherwise in writing before project start. Working files, source assets, and internal tools developed during the project remain the property of Maurinex unless separately negotiated.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">6. Limitation of Liability</h2>
          <p className="legalBody">Maurinex is not liable for indirect losses, lost revenue, or consequential damages arising from the use of delivered work. Our total liability in any dispute is limited to the amount paid for the engagement in question.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">7. Governing Law</h2>
          <p className="legalBody">These terms are governed by the laws of the Republic of Haiti. Any disputes will be resolved through direct negotiation first. If unresolved, the matter defaults to the competent courts of Port-au-Prince.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">8. Contact</h2>
          <p className="legalBody">For any questions about these terms, reach us via WhatsApp at {COMPANY.whatsapp.display} or through the contact form at maurinex.com.</p>
        </section>

        <footer className="legalFoot">
            <a href="/legal/privacy" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/legal/privacy'); setPath('/legal/privacy'); }}>{t('legal.also.privacy')}</a>
        </footer>
      </main>

      <style>{`
        .legalPage { max-width: 760px; margin: 0 auto; padding: 140px 24px 100px; color: #aaaaaa; }
        .legalHeader { margin-bottom: 60px; }
        .legalKicker { font-family: 'Josefin Sans', sans-serif; font-size: 13px; letter-spacing: 4px; text-transform: uppercase; color: #FFD700; font-weight: 600; margin-bottom: 20px; }
        .legalTitle { font-family: 'Josefin Sans', sans-serif; font-size: clamp(40px, 6vw, 72px); font-weight: 700; color: #ffffff; margin-bottom: 12px; }
        .legalDate { font-size: 14px; color: #555; font-style: italic; }
        .legalSection { padding: 40px 0; border-top: 1px solid #1a1a1a; }
        .legalSecTitle { font-family: 'Josefin Sans', sans-serif; font-size: 13px; letter-spacing: 4px; text-transform: uppercase; color: #FFD700; font-weight: 600; margin-bottom: 20px; }
        .legalBody { font-family: 'Barlow Condensed', sans-serif; font-size: 17px; font-weight: 400; line-height: 1.8; margin-bottom: 16px; }
        .legalBody a { color: #FFD700; text-decoration: none; transition: opacity 0.2s; }
        .legalBody a:hover { opacity: 0.7; }
        .legalFoot { margin-top: 60px; border-top: 1px solid #1a1a1a; padding-top: 40px; }
        .legalFoot a { color: #FFD700; text-decoration: none; font-size: 17px; }
      `}</style>
    </div>
  );
}
