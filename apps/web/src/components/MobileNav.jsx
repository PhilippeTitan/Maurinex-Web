import React from 'react';
import { useT } from '../i18n';
import './MobileNav.css';

const WorkIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="8" height="8" rx="1" />
    <rect x="13" y="3" width="8" height="8" rx="1" />
    <rect x="3" y="13" width="8" height="8" rx="1" />
    <rect x="13" y="13" width="8" height="8" rx="1" />
  </svg>
);

const ServicesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 4h10l3 3v13H4V7l3-3Z" />
    <path d="M9 4v4h6V4" />
    <path d="M8 13h8" />
    <path d="M8 17h5" />
  </svg>
);

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10.8 12 3l9 7.8" />
    <path d="M5.5 9.5V20h13V9.5" />
    <path d="M9.5 20v-6h5v6" />
  </svg>
);

const AboutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="3.5" width="14" height="17" rx="2" />
    <circle cx="12" cy="9" r="2.5" />
    <path d="M8.5 16c.7-2 2-3 3.5-3s2.8 1 3.5 3" />
    <path d="M9 3.5V2m6 1.5V2" />
  </svg>
);

const ContactIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

export default function MobileNav({ path, setPath }) {
  const t = useT();

  const goTo = (target) => {
    if (target.startsWith('#')) {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
        setPath('/');
        requestAnimationFrame(() => {
          const el = document.querySelector(target);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
      const el = document.querySelector(target);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
      setPath(target);
    }
  };

  const items = [
    { id: 'work', label: t('nav.work'), target: '/work', icon: <WorkIcon />, active: path === '/work' },
    { id: 'services', label: t('nav.services'), target: '/services', icon: <ServicesIcon />, active: path === '/services' },
    { id: 'home', label: 'Home', target: '/', icon: <HomeIcon />, active: path === '/' },
    { id: 'contact', label: t('nav.contact'), target: '/contact', icon: <ContactIcon />, active: path === '/contact' },
    { id: 'about', label: 'About', target: '/about', icon: <AboutIcon />, active: path === '/about' || path === '/how' },
  ];

  return (
    <nav className="mobile-nav-bar" role="navigation" aria-label="Mobile navigation">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`mobile-nav-item ${item.active ? 'active' : ''}`}
          onClick={() => goTo(item.target)}
          aria-label={item.label}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
