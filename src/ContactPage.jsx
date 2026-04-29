import React, { useEffect, useMemo, useState } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';

const WhatsApp = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
);

const Instagram = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
);

const Twitter = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
);

const Linkedin = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
);

export default function ContactPage() {
  const [fields, setFields] = useState({ name: '', email: '', phone: '', service: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const isTyping = fields.name || fields.email || fields.phone || fields.service || fields.message;
  const t = useT();

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const set = (k) => (e) => setFields(f => ({ ...f, [k]: e.target.value }));

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    window.history.pushState({}, '', '/');
    try {
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch {
      window.dispatchEvent(new Event('popstate'));
    }
  };

  const serviceLabels = useMemo(() => ({
    web: t('contact.service.web'),
    video: t('contact.service.video'),
    stream: t('contact.service.stream'),
    tech: t('contact.service.tech'),
    other: t('contact.service.other'),
  }), [t]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const service = params.get('service');
    if (!service) return;
    if (!Object.prototype.hasOwnProperty.call(serviceLabels, service)) return;
    setFields((f) => (f.service ? f : { ...f, service }));
  }, [serviceLabels]);

  const handleEmail = (e) => {
    e.preventDefault();

    const subjectParts = [
      'Maurinex — New inquiry',
      serviceLabels[fields.service] ? `(${serviceLabels[fields.service]})` : '',
    ].filter(Boolean);

    const body = [
      `Name: ${fields.name || ''}`,
      `Email: ${fields.email || ''}`,
      `Phone: ${fields.phone || ''}`,
      `Service: ${serviceLabels[fields.service] || ''}`,
      '',
      'Message:',
      fields.message || '',
    ].join('\n');

    const mailto = `mailto:Maurinexus.contact@gmail.com?subject=${encodeURIComponent(subjectParts.join(' '))}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  };

  const handleWhatsApp = () => {
    const parts = [
      `Hi, I'm ${fields.name || 'a potential client'}.`,
      fields.email ? `Email: ${fields.email}.` : '',
      fields.phone ? `Phone: ${fields.phone}.` : '',
      fields.service ? `I'm interested in: ${serviceLabels[fields.service] || fields.service}.` : '',
      fields.message ? `Here's what I need:\n${fields.message}` : '',
    ].filter(Boolean).join('\n');
    const url = `https://wa.me/50646056792?text=${encodeURIComponent(parts)}`;
    window.open(url, '_blank', 'noopener');
  };

  const SOCIALS = [
    { label: 'Instagram', handle: '@maurinex', href: '#', cls: 'socialPortalInsta', icon: <Instagram size={20} /> },
    { label: 'Twitter / X', handle: '@maurinex', href: '#', cls: 'socialPortalTwitter', icon: <Twitter size={20} /> },
    { label: 'LinkedIn', handle: 'Melchi Maurice', href: '#', cls: 'socialPortalLinkedin', icon: <Linkedin size={20} /> },
  ];

  return (
    <div className="page contactPage">
      <Navbar scrolled={true} context="contact" />
      <section className="section ctaSection" style={{ paddingTop: '160px' }}>
        <div className="sectionInner ctaInner">
          <button type="button" className="svcBackBtn svcBackBtnPage" onClick={handleBack} aria-label="Back">
            {t('ui.back')}
          </button>
          <div className="sectionKicker">{t('contact.kicker')}</div>
          <h2 className="sectionTitle ctaTitle">{t('contact.title')}</h2>
          <p className="ctaBody">{t('contact.body')}</p>
          {submitted ? (
            <div className="ctaSent">
              <span className="ctaSentIcon">✦</span>
              <p className="ctaSentTitle">{t('contact.sent.title')}</p>
              <p className="ctaSentSub">{t('contact.sent.sub')}</p>
            </div>
          ) : (
            <div className="ctaCompose">
              <div className="ctaFormRow">
                <div className="ctaFieldWrap">
                  <label className="ctaLabel" htmlFor="cta-name">{t('contact.field.name')}</label>
                  <input id="cta-name" className="ctaInput" type="text" placeholder={t('contact.placeholder.name')} value={fields.name} onChange={set('name')} />
                </div>
                <div className="ctaFieldWrap">
                  <label className="ctaLabel" htmlFor="cta-email">{t('contact.field.email')}</label>
                  <input id="cta-email" className="ctaInput" type="email" placeholder={t('contact.placeholder.email')} value={fields.email} onChange={set('email')} />
                </div>
              </div>
              <div className="ctaFieldWrap">
                <label className="ctaLabel" htmlFor="cta-phone">{t('contact.field.phone')}</label>
                <input id="cta-phone" className="ctaInput" type="tel" placeholder={t('contact.placeholder.phone')} value={fields.phone} onChange={set('phone')} />
              </div>
              <div className="ctaFieldWrap">
                <label className="ctaLabel" htmlFor="cta-service">{t('contact.field.service')}</label>
                <select id="cta-service" className="ctaInput ctaSelect" value={fields.service} onChange={set('service')}>
                  <option value="">{t('contact.service.placeholder')}</option>
                  <option value="web">{t('contact.service.web')}</option>
                  <option value="video">{t('contact.service.video')}</option>
                  <option value="stream">{t('contact.service.stream')}</option>
                  <option value="tech">{t('contact.service.tech')}</option>
                  <option value="other">{t('contact.service.other')}</option>
                </select>
              </div>
              <div className="ctaFieldWrap">
                <label className="ctaLabel" htmlFor="cta-message">{t('contact.field.message')}</label>
                <textarea id="cta-message" className="ctaInput ctaTextarea" placeholder={t('contact.placeholder.message')} value={fields.message} onChange={set('message')} />
              </div>
              <div className={`ctaChannels ${isTyping ? 'ctaChannelsActive' : ''}`}>
                <div className="ctaChannelsDivider">
                  <span className="socialPortalLine" />
                  <span className="socialPortalLabel">{isTyping ? t('contact.send.divider.typing') : t('contact.send.divider.idle')}</span>
                  <span className="socialPortalLine" />
                </div>
                {isTyping ? (
                  <div className="ctaSendRow">
                    <button type="button" className="ctaSendBtn ctaSendEmail" onClick={handleEmail}>
                      <span className="ctaSendBtnIcon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></span>
                      <span className="ctaSendBtnLabel">{t('contact.send.email')}</span>
                    </button>
                    <button type="button" className="ctaSendBtn ctaSendWA" onClick={handleWhatsApp}>
                      <span className="ctaSendBtnIcon"><WhatsApp size={18} /></span>
                      <span className="ctaSendBtnLabel">{t('contact.send.whatsapp')}</span>
                    </button>
                  </div>
                ) : (
                  <div className="socialPortalGrid">
                    <a href="https://wa.me/50646056792" className="socialPortalCard socialPortalWhatsapp" target="_blank" rel="noopener noreferrer">
                      <span className="socialPortalIcon"><WhatsApp size={20} /></span>
                      <span className="socialPortalName">WhatsApp</span>
                      <span className="socialPortalHandle">+509 46 05 6792</span>
                    </a>
                    {SOCIALS.map(s => (
                      <a key={s.label} href={s.href} className={`socialPortalCard ${s.cls}`} target="_blank" rel="noopener noreferrer">
                        <span className="socialPortalIcon">{s.icon}</span>
                        <span className="socialPortalName">{s.label}</span>
                        <span className="socialPortalHandle">{s.handle}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
