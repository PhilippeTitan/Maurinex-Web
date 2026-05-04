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

const AboutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="3.5" />
    <path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5" />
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
    { id: 'about', label: t('nav.about'), target: '#about', icon: <AboutIcon />, active: path === '/' },
    { id: 'work', label: t('nav.work'), target: '/work', icon: <WorkIcon />, active: path === '/work' },
    { id: 'contact', label: t('nav.contact'), target: '/contact', icon: <ContactIcon />, active: path === '/contact' },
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
