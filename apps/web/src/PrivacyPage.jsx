import React, { useEffect } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';
import { COMPANY } from '@mx/services';

export default function PrivacyPage({ setPath }) {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const t = useT();

  return (
    <div className="wp">
      <Navbar scrolled={true} context="legal" />
      <div className="wp-noise" />
      <div className="wp-glow" />

      <main className="legalPage">
        <header className="legalHeader">
          <div className="legalKicker">{t('legal.privacy.kicker')}</div>
          <h1 className="legalTitle">{t('legal.privacy.title')}</h1>
          <p className="legalDate">{t('legal.updated')}</p>
        </header>

        <section className="legalSection">
          <h2 className="legalSecTitle">1. Who We Are</h2>
          <p className="legalBody">Maurinex is a solo digital services operation based in Delmas, Haiti, offering web development, video editing, brand identity, and broadcast automation services. This policy explains how we handle information you share with us.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">2. What We Collect</h2>
          <p className="legalBody">When you use the contact form or reach out via WhatsApp, we may collect your name, email address, and the details of your inquiry. We do not collect payment information directly — transactions go through MonCash or NatCash.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">3. How We Use It</h2>
          <p className="legalBody">Your information is used solely to respond to your inquiry and deliver the service you requested. We do not use it for marketing, we do not build profiles, and we do not share it with third parties except where necessary to fulfill your request (e.g. Formspree for email delivery).</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">4. Third-Party Services</h2>
          <p className="legalBody">The contact form is processed by Formspree (formspree.io). WhatsApp messages are handled by Meta under their own privacy policy. We use Cloudflare for infrastructure. None of these parties receive your data beyond what is technically required.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">5. Data Retention</h2>
          <p className="legalBody">We retain inquiry data only as long as needed to complete or follow up on a project. You may request deletion at any time by contacting us directly.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">6. Your Rights</h2>
          <p className="legalBody">You have the right to know what data we hold about you, request corrections, and request deletion. To exercise any of these rights, contact us via WhatsApp at {COMPANY.whatsapp.display} or email through the contact form.</p>
        </section>
        <section className="legalSection">
          <h2 className="legalSecTitle">7. Changes</h2>
          <p className="legalBody">We may update this policy as the business grows. The date at the top of this page reflects the most recent revision.</p>
        </section>

        <footer className="legalFoot">
            <a href="/legal/terms" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/legal/terms'); setPath('/legal/terms'); }}>{t('legal.also.terms')}</a>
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
