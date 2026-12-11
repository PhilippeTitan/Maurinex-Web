import React from 'react'
import { COMPANY } from '@mx/services/company'
import { useT } from '@mx/i18n'

export default function ContactPanel({ className = '' }) {
  const t = useT()
  return (
    <section className={`scrollContactPanel ${className}`.trim()} aria-labelledby="scroll-contact-title">
      <div className="scrollContactIntro">
        <p className="scrollContactKicker">{t('contact.kicker')}</p>
        <h2 id="scroll-contact-title">{t('contact.title')}</h2>
      </div>
      <div className="scrollContactGroups">
        <div className="scrollContactGroup" aria-labelledby="scroll-contact-business">
          <h3 id="scroll-contact-business">{t('contact.business.title')}</h3>
          <a href={`mailto:${COMPANY.email}`}>
            <span>Email</span>
            <span>{COMPANY.email}</span>
          </a>
          <a href={COMPANY.whatsapp.url} target="_blank" rel="noopener noreferrer">
            <span>WhatsApp Business</span>
            <span>{COMPANY.whatsapp.display}</span>
          </a>
        </div>
        <div className="scrollContactGroup scrollContactSocials" aria-labelledby="scroll-contact-socials">
          <h3 id="scroll-contact-socials">{t('contact.social.title')}</h3>
          <a href="https://www.instagram.com/maurinexofficial/" target="_blank" rel="noopener noreferrer">
            <span>Instagram</span>
            <span>@maurinexofficial</span>
          </a>
          <a href={COMPANY.social.facebook.url} target="_blank" rel="noopener noreferrer">
            <span>Facebook</span>
            <span>{COMPANY.social.facebook.handle}</span>
          </a>
        </div>
      </div>
    </section>
  )
}
