import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';
import { COMPANY } from '@mx/services';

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
    const queryService = new URLSearchParams(window.location.search).get('service');
    const savedService = sessionStorage.getItem('selectedService');
    const requestedService = queryService || savedService;

    if (requestedService) {
      const found = Object.entries(serviceLabels).find(([key, label]) => (
        key === requestedService ||
        label === requestedService ||
        requestedService.includes(label)
      ));
      if (found) setFields(f => ({ ...f, service: found[0] }));
      sessionStorage.removeItem('selectedService');
    }
  }, [serviceLabels]);

  const set = (k) => (e) => setFields(f => ({ ...f, [k]: e.target.value }));

  const handleBack = () => {
    window.history.pushState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    setPath?.('/');
  };

  const [emailMenuOpen, setEmailMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const emailMenuRef = useRef(null);

  useEffect(() => {
    if (!emailMenuOpen) return;
    const handleClickOutside = (e) => {
      if (emailMenuRef.current && !emailMenuRef.current.contains(e.target)) {
        setEmailMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [emailMenuOpen]);

  const handleEmail = (e) => {
    e.preventDefault();
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      const subjectParts = ['Maurinex — New inquiry', serviceLabels[fields.service] ? `(${serviceLabels[fields.service]})` : ''].filter(Boolean);
      const body = [`Name: ${fields.name || ''}`, `Email: ${fields.email || ''}`, `Phone: ${fields.phone || ''}`, `Service: ${serviceLabels[fields.service] || ''}`, '', 'Message:', fields.message || ''].join('\n');
      window.location.href = `mailto:maurinexus.contact@gmail.com?subject=${encodeURIComponent(subjectParts.join(' '))}&body=${encodeURIComponent(body)}`;
    } else {
      setEmailMenuOpen(!emailMenuOpen);
    }
  };

  const getEmailData = () => {
    const subjectParts = ['Maurinex — New inquiry', serviceLabels[fields.service] ? `(${serviceLabels[fields.service]})` : ''].filter(Boolean);
    const body = [`Name: ${fields.name || ''}`, `Email: ${fields.email || ''}`, `Phone: ${fields.phone || ''}`, `Service: ${serviceLabels[fields.service] || ''}`, '', 'Message:', fields.message || ''].join('\n');
    return {
      to: 'maurinexus.contact@gmail.com',
      subject: subjectParts.join(' '),
      body: body
    };
  };

  const openWebmail = (provider) => {
    const { to, subject, body } = getEmailData();
    let url = '';
    if (provider === 'gmail') {
      url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    } else if (provider === 'outlook') {
      url = `https://outlook.live.com/owa/?path=/mail/action/compose&to=${encodeURIComponent(to)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
    window.open(url, '_blank', 'noopener');
    setEmailMenuOpen(false);
  };

  const copyEmail = () => {
    navigator.clipboard.writeText('maurinexus.contact@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const parts = [`Hi, I'm ${fields.name || 'a potential client'}.`, fields.email ? `Email: ${fields.email}.` : '', fields.phone ? `Phone: ${fields.phone}.` : '', fields.service ? `I'm interested in: ${serviceLabels[fields.service] || fields.service}.` : '', fields.message ? `Here's what I need:\n${fields.message}` : ''].filter(Boolean).join('\n');
    window.open(`${COMPANY.whatsapp.url}?text=${encodeURIComponent(parts)}`, '_blank', 'noopener');
  };

  const SOCIALS = [
    { label: 'Instagram', handle: COMPANY.social.instagram.handle, href: COMPANY.social.instagram.url, cls: 'socialPortalInsta', icon: <Instagram size={20} /> },
    { label: 'Facebook', handle: 'Maurinex', href: 'https://www.facebook.com/profile.php?id=61586755045304', cls: 'socialPortalFacebook', icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg> },
  ];

  return (
    <div className="page contactPage">
      <Navbar scrolled={true} context="contact" />
      <section className="section ctaSection" style={{ paddingTop: '0px', paddingBottom: '60px' }}>
        <div className="sectionInner">
          <div className="sectionKicker">{t('contact.kicker')}</div>
          <h2 className="sectionTitle">{t('contact.title')}</h2>
          
          <div className="ctaCompose">
             {/* ... Form fields remain for functionality but styled compactly ... */}
             <div className="ctaFormRow">
              <div className="ctaFieldWrap"><input className="ctaInput" type="text" placeholder={t('contact.placeholder.name')} value={fields.name} onChange={set('name')} /></div>
              <div className="ctaFieldWrap"><input className="ctaInput" type="email" placeholder={t('contact.placeholder.email')} value={fields.email} onChange={set('email')} /></div>
             </div>
             <div className="ctaFieldWrap">
              <select className="ctaInput ctaSelect" value={fields.service} onChange={set('service')} aria-label={t('contact.field.service')}>
                <option value="">{t('contact.service.placeholder')}</option>
                {Object.entries(serviceLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
             </div>
             <div className="ctaFieldWrap"><textarea className="ctaInput ctaTextarea" placeholder={t('contact.placeholder.message')} value={fields.message} onChange={set('message')} /></div>

             <div className="ctaChannels">
               <div className="ctaChannelsDivider">
                <span className="socialPortalLine" /><span className="socialPortalLabel">Connect</span><span className="socialPortalLine" />
               </div>
               
               <div className="ctaSocialRow">
                  <a href={COMPANY.whatsapp.url} className="ctaSocialCard" target="_blank" rel="noopener noreferrer" onClick={(e) => { e.preventDefault(); handleWhatsApp(); }}>
                    <span className="ctaSocialIcon"><WhatsApp size={20} /></span>
                    <span className="ctaSocialName">WhatsApp</span>
                  </a>
                  <div className={`ctaSocialCard ctaSocialCardEmail ${emailMenuOpen ? 'ctaSocialCardEmailOpen' : ''}`} onClick={handleEmail}>
                    <span className="ctaSocialIcon">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16v16H4z"/><polyline points="22,6 12,13 2,6"/></svg>
                    </span>
                    <span className="ctaSocialName">Email</span>

                    {emailMenuOpen && (
                      <div className="ctaEmailMenu" ref={emailMenuRef} onClick={(e) => e.stopPropagation()}>
                        <button className="ctaEmailMenuOption" onClick={() => openWebmail('gmail')}>Gmail</button>
                        <button className="ctaEmailMenuOption" onClick={() => openWebmail('outlook')}>Outlook</button>
                        <button className="ctaEmailMenuOption" onClick={() => {
                          const { to, subject, body } = getEmailData();
                          window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                          setEmailMenuOpen(false);
                        }}>Default App</button>
                        <button className="ctaEmailMenuOption" onClick={copyEmail}>{copied ? 'Copied!' : 'Copy Email'}</button>
                      </div>
                    )}
                  </div>
                  <a href={COMPANY.social.instagram.url} className="ctaSocialCard" target="_blank" rel="noopener noreferrer">
                    <span className="ctaSocialIcon"><Instagram size={20} /></span>
                    <span className="ctaSocialName">Instagram</span>
                    <span className="ctaSocialHandle">{COMPANY.social.instagram.handle}</span>
                  </a>
                  <a href="https://www.facebook.com/profile.php?id=61586755045304" className="ctaSocialCard" target="_blank" rel="noopener noreferrer">
                    <span className="ctaSocialIcon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></span>
                    <span className="ctaSocialName">Facebook</span>
                  </a>
               </div>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
}
