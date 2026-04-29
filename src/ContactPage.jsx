import React, { useEffect, useMemo, useState } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';

const WhatsApp = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
);

const Instagram = ({ size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
);

export default function ContactPage({ setPath }) {
  const [fields, setFields] = useState({ name: '', email: '', phone: '', service: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const isTyping = fields.name || fields.email || fields.phone || fields.service || fields.message;
  const t = useT();

  const serviceLabels = useMemo(() => ({
    web: t('contact.service.web'),
    video: t('contact.service.video'),
    stream: t('contact.service.stream'),
    tech: t('contact.service.tech'),
    other: t('contact.service.other'),
  }), [t]);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useEffect(() => {
    const savedService = sessionStorage.getItem('selectedService');
    if (savedService) {
      const found = Object.entries(serviceLabels).find(([_, label]) => label === savedService || savedService.includes(label));
      if (found) {
        setFields(f => ({ ...f, service: found[0] }));
      }
      sessionStorage.removeItem('selectedService');
    }
  }, [serviceLabels]);

  const set = (k) => (e) => setFields(f => ({ ...f, [k]: e.target.value }));

  const handleBack = () => {
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    setPath?.('/');
  };

  const handleEmail = (e) => {
    e.preventDefault();
    const subjectParts = ['Maurinex — New inquiry', serviceLabels[fields.service] ? `(${serviceLabels[fields.service]})` : ''].filter(Boolean);
    const body = [`Name: ${fields.name || ''}`, `Email: ${fields.email || ''}`, `Phone: ${fields.phone || ''}`, `Service: ${serviceLabels[fields.service] || ''}`, '', 'Message:', fields.message || ''].join('\n');
    window.location.href = `mailto:Maurinexus.contact@gmail.com?subject=${encodeURIComponent(subjectParts.join(' '))}&body=${encodeURIComponent(body)}`;
  };

  const handleWhatsApp = () => {
    const parts = [`Hi, I'm ${fields.name || 'a potential client'}.`, fields.email ? `Email: ${fields.email}.` : '', fields.phone ? `Phone: ${fields.phone}.` : '', fields.service ? `I'm interested in: ${serviceLabels[fields.service] || fields.service}.` : '', fields.message ? `Here's what I need:\n${fields.message}` : ''].filter(Boolean).join('\n');
    window.open(`https://wa.me/50646056792?text=${encodeURIComponent(parts)}`, '_blank', 'noopener');
  };

  const SOCIALS = [
    { label: 'Instagram', handle: '@maurinex', href: '#', cls: 'socialPortalInsta', icon: <Instagram size={20} /> },
    { label: 'Facebook', handle: 'Maurinex', href: 'https://www.facebook.com/profile.php?id=61586755045304', cls: 'socialPortalFacebook', icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg> },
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
        </div>
      </section>
    </div>
  );
}
