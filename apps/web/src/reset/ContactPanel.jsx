import React, { useEffect, useState } from 'react'
import { COMPANY } from '@mx/services/company'
import { SERVICES, localizeServices } from '@mx/services'
import { useT } from '@mx/i18n'

function ContactIcon({ type }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (type === 'email') return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
  if (type === 'whatsapp') return <svg {...common}><path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.1L4 20l1.1-4a8.2 8.2 0 1 1 15.1-4.2Z" /><path d="M9 8.5c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.8 1.2 1.4 2 1.8.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.5.7c.2.1.4.2.4.4 0 .3-.2 1.1-.7 1.5-.5.5-1.2.7-2 .5-1.1-.3-2.3-.9-3.5-2-1.4-1.3-2.2-2.8-2.4-3.8-.2-.7 0-1.1.4-1.4Z" /></svg>
  if (type === 'instagram') return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></svg>
  return <svg {...common}><path d="M14 21v-8h3l.5-3H14V8c0-.9.3-1.5 1.6-1.5H18V4a20 20 0 0 0-2.5-.1C13 3.9 11.5 5.4 11.5 8v2H9v3h2.5v8" /></svg>
}

export default function ContactPanel({ className = '' }) {
  const t = useT()
  const services = localizeServices(SERVICES, t)
  const [selectedServices, setSelectedServices] = useState([])
  const [channel, setChannel] = useState('whatsapp')
  const [requestIntent, setRequestIntent] = useState('options')
  const [selectedTier, setSelectedTier] = useState('')
  const [requestNote, setRequestNote] = useState('')

  useEffect(() => {
    const preselectService = (event) => {
      const serviceId = event.detail?.serviceId
      if (!SERVICES.some((service) => service.id === serviceId)) return
      setSelectedServices((current) => current.includes(serviceId) ? current : [...current, serviceId])
    }
    window.addEventListener('maurinex:contact-service-request', preselectService)
    return () => window.removeEventListener('maurinex:contact-service-request', preselectService)
  }, [])

  const toggleService = (serviceId) => {
    const removing = selectedServices.includes(serviceId)
    setSelectedServices((current) => removing
      ? current.filter((id) => id !== serviceId)
      : [...current, serviceId])
    if (removing && selectedTier.startsWith(`${serviceId}:`)) setSelectedTier('')
  }

  const prepareMessage = () => {
    if (!selectedServices.length) return
    const names = services.filter((service) => selectedServices.includes(service.id)).map((service) => service.title)
    const tier = services
      .filter((service) => selectedServices.includes(service.id))
      .flatMap((service) => service.tiers.map((item) => ({ service, tier: item, value: `${service.id}:${item.index}` })))
      .find((item) => item.value === selectedTier)
    const serviceList = names.length < 2
      ? names[0] || ''
      : `${names.slice(0, -1).join(', ')} ${t('contact.request.and')} ${names.at(-1)}`
    const message = t(requestIntent === 'tier' && !tier
      ? 'contact.request.message.tierCompare'
      : `contact.request.message.${requestIntent}`)
      .replace('{services}', serviceList)
      .replace('{tier}', tier ? `${tier.tier.name} (${tier.service.title})` : '')
      .replace('{note}', requestNote.trim())
      .trim()
    navigator.clipboard?.writeText(message).catch(() => {})
    if (channel === 'email') {
      const subject = t('contact.request.subject')
      window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`
      return
    }
    window.open(`${COMPANY.whatsapp.url}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <section className={`scrollContactPanel ${className}`.trim()} aria-labelledby="scroll-contact-title">
      <div className="scrollContactIntro">
        <p className="scrollContactKicker">{t('contact.kicker')}</p>
        <h2 id="scroll-contact-title">{t('contact.title')}</h2>
      </div>
      <div className="scrollContactDetails">
        <div className="scrollContactGroups">
          <div className="scrollContactGroup" aria-labelledby="scroll-contact-business">
            <h3 id="scroll-contact-business">{t('contact.business.title')}</h3>
            <a href={`mailto:${COMPANY.email}`} aria-label={`${t('contact.field.email')}: ${COMPANY.email}`} title={t('contact.field.email')}>
              <span className="scrollContactLinkIcon scrollContactLinkIcon--email"><ContactIcon type="email" /></span>
              <span className="scrollContactLinkCopy"><span>{t('contact.field.email')}</span><span>{COMPANY.email}</span></span>
            </a>
            <a href={COMPANY.whatsapp.url} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp Business: ${COMPANY.whatsapp.display}`} title="WhatsApp Business">
              <span className="scrollContactLinkIcon scrollContactLinkIcon--whatsapp"><ContactIcon type="whatsapp" /></span>
              <span className="scrollContactLinkCopy"><span>{t('contact.whatsapp.business')}</span><span>{COMPANY.whatsapp.display}</span></span>
            </a>
          </div>
          <div className="scrollContactGroup scrollContactSocials" aria-labelledby="scroll-contact-socials">
            <h3 id="scroll-contact-socials">{t('contact.social.title')}</h3>
            <a href={COMPANY.social.instagram.url} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${COMPANY.social.instagram.handle}`} title="Instagram">
              <span className="scrollContactLinkIcon scrollContactLinkIcon--instagram"><ContactIcon type="instagram" /></span>
              <span className="scrollContactLinkCopy"><span>Instagram</span><span>{COMPANY.social.instagram.handle}</span></span>
            </a>
            <a href={COMPANY.social.facebook.url} target="_blank" rel="noopener noreferrer" aria-label={`Facebook ${COMPANY.social.facebook.handle}`} title="Facebook">
              <span className="scrollContactLinkIcon scrollContactLinkIcon--facebook"><ContactIcon type="facebook" /></span>
              <span className="scrollContactLinkCopy"><span>Facebook</span><span>{COMPANY.social.facebook.handle}</span></span>
            </a>
          </div>
        </div>
        <form className="scrollContactRequest" onSubmit={(event) => { event.preventDefault(); prepareMessage() }}>
          <fieldset className="scrollContactServiceChoices">
            <legend>{t('contact.request.services')}</legend>
            {services.map((service) => (
              <label className={`scrollContactServiceChoice${selectedServices.includes(service.id) ? ' is-selected' : ''}`} key={service.id}>
                <input type="checkbox" checked={selectedServices.includes(service.id)} onChange={() => toggleService(service.id)} />
                <span>{service.title}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className="scrollContactIntentChoices">
            <legend>{t('contact.request.need')}</legend>
            {['options', 'pricing', 'tier', 'guidance'].map((intent) => (
              <label key={intent}>
                <input type="radio" name="contact-intent" value={intent} checked={requestIntent === intent} onChange={() => setRequestIntent(intent)} />
                <span>{t(`contact.request.intent.${intent}`)}</span>
              </label>
            ))}
          </fieldset>
          {requestIntent === 'tier' && (
            <label className="scrollContactTierChoice">
              <span>{t('contact.request.tier')}</span>
              <select value={selectedTier} onChange={(event) => setSelectedTier(event.target.value)} disabled={!selectedServices.length}>
                <option value="">{t('contact.request.tier.any')}</option>
                {services.filter((service) => selectedServices.includes(service.id)).flatMap((service) => service.tiers.map((tier) => (
                  <option key={`${service.id}:${tier.index}`} value={`${service.id}:${tier.index}`}>{service.title} — {tier.name}</option>
                )))}
              </select>
            </label>
          )}
          <label className="scrollContactRequestNote">
            <span>{t('contact.request.note')}</span>
            <textarea value={requestNote} onChange={(event) => setRequestNote(event.target.value)} maxLength={300} rows={1} placeholder={t('contact.request.note.placeholder')} />
          </label>
          <div className="scrollContactRequestActions">
            <fieldset className="scrollContactChannelChoices">
              <legend>{t('contact.request.channel')}</legend>
              <label><input type="radio" name="contact-channel" value="whatsapp" checked={channel === 'whatsapp'} onChange={() => setChannel('whatsapp')} /><span>{t('contact.request.whatsapp')}</span></label>
              <label><input type="radio" name="contact-channel" value="email" checked={channel === 'email'} onChange={() => setChannel('email')} /><span>{t('contact.request.email')}</span></label>
            </fieldset>
            <button className="scrollContactPrepareButton" type="submit" disabled={!selectedServices.length}>{t('contact.request.prepare')}</button>
          </div>
        </form>
      </div>
    </section>
  )
}
