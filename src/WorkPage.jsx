import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';
import maurAirWorkImg from './assets/img/services/MaurAIR-work.webp';
import maurAirMobileImg from './assets/img/services/maurair-icon.webp';
import maurTransferImg from './assets/img/services/MaurTransfer.webp';
import mcceeIcon from './assets/img/services/MCCEE-icon.webp';
import mauricelleIcon from './assets/img/services/MauricElle-icon.webp';

const PROJECTS = [
  {
    id: 'maurair',
    index: '01',
    name: 'MaurAIR',
    type: 'Broadcast Automation',
    year: '2026',
    badge: 'OUT NOW',
    desc: 'Desktop app for automatic broadcast recording, renaming, and folder monitoring. Built for operators who need zero-friction capture pipelines.',
    stack: ['Electron', 'Node.js', 'Folder Watcher', 'Tray UI'],
    url: 'https://maurair.netlify.app',
    accent: '#FFD700',
    accentDim: 'rgba(255,215,0,0.10)',
    span: 2,
  },
  {
    id: 'maurtransfer',
    index: '02',
    name: 'MaurTransfer',
    type: 'File Transfer Platform',
    year: '2025',
    badge: null,
    desc: 'WeTransfer meets CloudConvert, hosted on Cloudflare R2. Presigned delivery, format conversion, luxury UI.',
    stack: ['Cloudflare R2', 'Conversion API', 'Presigned URLs'],
    url: 'https://maurtransfer.netlify.app',
    accent: '#38BDF8',
    accentDim: 'rgba(56,189,248,0.08)',
    span: 1,
  },
  {
    id: 'victoria',
    name: "Victoria's Platform",
    index: '03',
    type: 'Author Website',
    year: '2025',
    badge: null,
    desc: 'Full-stack author platform with a three-theme visual system, authenticated dashboard, and long-form publishing.',
    stack: ['Next.js 14', 'Neon Postgres', 'Prisma', 'NextAuth'],
    url: 'https://mauricelle.netlify.app',
    accent: '#C084FC',
    accentDim: 'rgba(192,132,252,0.08)',
    span: 1,
  },
  {
    id: 'mccee',
    name: 'MCCEE',
    index: '04',
    type: 'Institution Website',
    year: '2025',
    badge: null,
    desc: 'Maximalist luxury editorial site for an entrepreneurship institution. Twelve program modules, custom CMS, multilingual architecture.',
    stack: ['12 Program Modules', 'Custom CMS', 'Multilingual'],
    url: 'https://mccee.netlify.app',
    accent: '#FFD700',
    accentDim: 'rgba(255,215,0,0.08)',
    span: 1,
  },
  {
    id: 'maurmarket',
    name: 'MaurMarket',
    index: '05',
    type: 'Marketplace Platform',
    year: '2026',
    badge: 'In Development',
    desc: 'Haitian marketplace with MonCash/NatCash payment integration. Listings, contact, and local payment flows.',
    stack: ['MonCash', 'NatCash', 'React'],
    url: null,
    accent: '#4ADE80',
    accentDim: 'rgba(74,222,128,0.07)',
    span: 1,
  },
];

const NOISE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

function useMobileWorkCards() {
  const [isMobileWork, setIsMobileWork] = useState(() => window.matchMedia?.('(max-width: 640px)').matches ?? false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const onChange = (e) => setIsMobileWork(e.matches);
    setIsMobileWork(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobileWork;
}

function ProjectCard({ project, cardIndex, isMobileWork }) {
  const imageUrl = useMemo(() => {
    if (project.id === 'maurair') return isMobileWork ? maurAirMobileImg : maurAirWorkImg;
    if (project.id === 'maurtransfer') return maurTransferImg;
    if (project.id === 'mccee') return mcceeIcon;
    if (project.id === 'victoria') return mauricelleIcon;
    return null;
  }, [project.id, isMobileWork]);

  const bgRef = useRef(null);

  useEffect(() => {
    const el = bgRef.current;
    if (!el || !imageUrl) return;
    let cancelled = false;
    let timer = 0;

    const loadImage = () => {
      if (cancelled) return;
      el.classList.add('mxSkeleton');
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        el.style.backgroundImage = `url(${imageUrl})`;
        el.dataset.bgLoaded = imageUrl;
        el.classList.add('mxBgLoaded');
        el.classList.remove('mxSkeleton');
      };
      img.onerror = () => {
        if (!cancelled) el.classList.remove('mxSkeleton');
      };
      img.src = imageUrl;
    };

    if (isMobileWork && cardIndex > 0) {
      timer = window.setTimeout(loadImage, 90 + cardIndex * 120);
    } else {
      loadImage();
    }

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [imageUrl, bgRef, isMobileWork, cardIndex]);

  const CardContent = (
    <article
      className={`wpCard ${project.span === 2 ? 'wpCardWide' : ''} ${project.badge === 'In Development' ? 'wpCardDim' : ''}`}
      style={{
        '--a': project.accent,
        '--a-dim': project.accentDim,
        '--i': cardIndex,
      }}
      role="article"
    >
      {project.id !== 'maurmarket' && <div className="wpCardLaser" aria-hidden="true" />}
      <div 
        className={imageUrl ? 'wpCardImg mxSkeleton' : 'wpCardImg'}
        ref={bgRef}
        aria-hidden="true"
      >
        {project.id === 'maurmarket' && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80%', color: 'rgba(255,255,255,0.15)', fontFamily: 'Josefin Sans, sans-serif', fontSize: '32px', letterSpacing: '8px', textTransform: 'uppercase', textAlign: 'center', position: 'absolute', inset: 0, zIndex: 0 }}>
            COMING<br />SOON
          </div>
        )}
        <div className="wpCardImgOverlay" />
      </div>
      <div className="wpCardGlow" aria-hidden="true" />
      <span className="wpCardIndex" aria-hidden="true">{project.index}</span>
      {project.badge && <div className="wpCardBadge">{project.badge}</div>}
      <div className="wpCardInfo">
        <div className="wpCardContent">
          <div className="wpCardStack">
            {project.stack.map(s => <span key={s} className="wpCardChip">{s}</span>)}
          </div>
          <h3 className="wpCardTitle">{project.name}</h3>
          <p className="wpCardTag">{project.type} · {project.year}</p>
          <p className="wpCardDesc">{project.desc}</p>
        </div>
      </div>
    </article>
  );

  return project.url ? (
    <a href={project.url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textDecoration: 'none', gridColumn: project.span === 2 ? 'span 2' : 'span 1' }}>
      {CardContent}
    </a>
  ) : <div style={{ gridColumn: project.span === 2 ? 'span 2' : 'span 1' }}>{CardContent}</div>;
}

export default function WorkPage({ setPath }) {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const isMobileWork = useMobileWorkCards();
  const t = useT();

  const goContact = (e) => {
    e.preventDefault();
    window.history.pushState({}, '', '/contact');
    setPath?.('/contact');
  };

  return (
    <div className="wp">
      <Navbar scrolled={true} context="work" />
      <div className="wp-noise" aria-hidden="true" />
      <div className="wp-glow" aria-hidden="true" />
      <header className="wp-header">
        <div className="wp-header-left">
          <div className="wp-eyebrow">
            <span className="wp-eyebrow-line" aria-hidden="true" />
            <span>{t('workpage.eyebrow')}</span>
            <span className="wp-eyebrow-line wp-eyebrow-line--r" aria-hidden="true" />
          </div>
          <h1 className="wp-title">{t('workpage.title').split('\n').map((line, i) => <React.Fragment key={i}>{line}{i === 0 && <br />}</React.Fragment>)}</h1>
        </div>
        <div className="wp-header-right">
          <p className="wp-subtitle">{t('workpage.subtitle')}</p>
          <div className="wp-stats">
            <div className="wp-stat"><span className="wp-stat-n">{PROJECTS.length}</span><span className="wp-stat-l">{t('workpage.stat.projects')}</span></div>
            <div className="wp-stat-div" aria-hidden="true" />
            <div className="wp-stat"><span className="wp-stat-n">2</span><span className="wp-stat-l">{t('workpage.stat.years')}</span></div>
            <div className="wp-stat-div" aria-hidden="true" />
            <div className="wp-stat"><span className="wp-stat-n">1:1</span><span className="wp-stat-l">{t('workpage.stat.access')}</span></div>
          </div>
        </div>
      </header>
      <main className="wpGrid">
        {PROJECTS.map((p, i) => <ProjectCard key={p.id} project={p} cardIndex={i} isMobileWork={isMobileWork} />)}
      </main>
      <footer className="wp-foot">
        <div className="wp-foot-line" aria-hidden="true" />
        <div className="wp-foot-inner">
          <p style={{ color: '#aaaaaa' }}>{t('workpage.more')}</p>
          <a href="/contact" onClick={goContact}>{t('workpage.start')}</a>
        </div>
      </footer>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .wp { position: relative; min-height: 100vh; background: #060606; color: #e0e0e0; font-family: 'Barlow Condensed', sans-serif; overflow-x: hidden; }
        .wp-noise { position: fixed; inset: 0; z-index: 0; pointer-events: none; background-image: ${NOISE}; background-size: 256px; opacity: 0.025; }
        .wp-glow { position: fixed; top: -200px; left: 50%; transform: translateX(-50%); width: 800px; height: 500px; pointer-events: none; z-index: 0; background: radial-gradient(ellipse, rgba(255,215,0,0.04) 0%, transparent 65%); }
        .wp-header { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: end; max-width: 1200px; margin: 0 auto; padding: 140px 48px 72px; }
        .wp-eyebrow { display: flex; align-items: center; gap: 12px; font-size: 10px; letter-spacing: 5px; text-transform: uppercase; color: #FFD700; opacity: 0.6; margin-bottom: 24px; }
        .wp-eyebrow-line { flex: 1; max-width: 40px; height: 1px; background: linear-gradient(90deg, transparent, #FFD70055); }
        .wp-eyebrow-line--r { background: linear-gradient(270deg, transparent, #FFD70055); }
        .wp-title { font-family: 'Josefin Sans', sans-serif; font-size: clamp(52px, 7vw, 88px); font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #fff; line-height: 0.95; }
        .wp-subtitle { font-family: 'Cormorant Garamond', Georgia, serif; font-style: italic; font-size: 18px; color: #aaa; line-height: 1.75; margin-bottom: 48px; max-width: 380px; }
        .wp-stats { display: flex; align-items: center; gap: 28px; }
        .wp-stat { display: flex; flex-direction: column; gap: 5px; }
        .wp-stat-n { font-family: 'Josefin Sans', sans-serif; font-size: 30px; font-weight: 300; letter-spacing: 2px; color: #fff; }
        .wp-stat-l { font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: #aaa; }
        .wp-stat-div { width: 1px; height: 36px; background: #161616; flex-shrink: 0; }
        .wpGrid { position: relative; z-index: 1; max-width: 1200px; margin: 0 auto; padding: 0 48px 80px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .wpCard { position: relative; height: 420px; background-color: #0e0e0e; border: 1px solid rgba(255, 215, 0, 0.12); overflow: hidden; cursor: pointer; animation: cardIn 0.6s cubic-bezier(0.4,0,0.2,1) both; animation-delay: calc(var(--i, 0) * 80ms); transition: border-color 0.4s ease, transform 0.4s ease, box-shadow 0.4s ease; }
        .wpCardWide { height: 360px; }
        .wpCardDim { opacity: 0.55; }
        @keyframes cardIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .wpCardLaser { position: absolute; inset: -150%; z-index: 0; background: conic-gradient(from 0deg, transparent 0%, transparent 20%, var(--a) 25%, var(--a) 35%, transparent 40%, transparent 70%, var(--a) 75%, var(--a) 85%, transparent 90%, transparent 100%); animation: rotateLaser 5s linear infinite; opacity: 0.15; filter: blur(8px); transition: opacity 0.4s ease; pointer-events: none; }
        .wpCard:hover .wpCardLaser { opacity: 0.35; }
        @keyframes rotateLaser { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .wpCardImg { position: absolute; inset: 0; background-size: cover; background-position: center; z-index: 2; transition: transform 0.7s ease; }
        .wpCard:hover .wpCardImg { transform: scale(1.03); }
        .wpCardImgOverlay { position: absolute; inset: 0; background: rgba(0,0,0,0.25); transition: background 0.5s ease; }
        .wpCard:hover .wpCardImgOverlay { background: rgba(0,0,0,0.1); }
        .wpCardGlow { position: absolute; inset: 0; z-index: 5; background: radial-gradient(ellipse at 30% 80%, var(--a-dim) 0%, transparent 60%); opacity: 0; transition: opacity 0.5s ease; pointer-events: none; }
        .wpCard:hover .wpCardGlow { opacity: 1; }
        .wpCardIndex { position: absolute; top: 16px; right: 20px; z-index: 8; font-family: 'Josefin Sans', sans-serif; font-size: 11px; letter-spacing: 4px; color: rgba(255,255,255,0.2); pointer-events: none; user-select: none; }
        .wpCardBadge { position: absolute; top: 20px; left: 20px; z-index: 10; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; font-weight: 700; color: var(--a); border: 1px solid var(--a); background: color-mix(in srgb, var(--a) 15%, transparent); padding: 6px 14px; pointer-events: none; }
        .wpCardInfo { position: absolute; bottom: 0; left: 0; right: 0; z-index: 10; padding: 40px 28px 28px; background: linear-gradient(to top, rgba(6,6,6,0.97) 0%, rgba(6,6,6,0.75) 55%, transparent 100%); }
        .wpCardContent { transform: translateY(8px); transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1); }
        .wpCard:hover .wpCardContent { transform: translateY(0); }
        .wpCardStack { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; opacity: 0; transform: translateY(6px); transition: opacity 0.4s ease 0.05s, transform 0.4s ease 0.05s; }
        .wpCard:hover .wpCardStack { opacity: 1; transform: translateY(0); }
        .wpCardChip { font-size: 8px; letter-spacing: 2px; text-transform: uppercase; color: #ccc; border: 1px solid #333; padding: 3px 8px; }
        .wpCardTitle { font-family: 'Josefin Sans', sans-serif; font-size: clamp(22px, 2.5vw, 30px); font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: #d8d8d8; line-height: 1; margin-bottom: 6px; transition: color 0.3s; }
        .wpCardTitle::after { content: ''; display: block; width: 24px; height: 2px; background: var(--a); margin-top: 10px; transition: width 0.5s cubic-bezier(0.22,1,0.36,1); }
        .wpCard:hover .wpCardTitle { color: #fff; }
        .wpCard:hover .wpCardTitle::after { width: 56px; }
        .wpCardTag { font-family: 'Cormorant Garamond', Georgia, serif; font-style: italic; font-size: 14px; color: color-mix(in srgb, var(--a) 60%, #888); margin-bottom: 10px; }
        .wpCardDesc { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 15px; line-height: 1.65; color: #FFD700; text-shadow: 0 0 8px rgba(255, 215, 0, 0.4); max-width: 500px; opacity: 0; transform: translateY(6px); transition: opacity 0.4s ease 0.08s, transform 0.4s ease 0.08s; margin-bottom: 16px; }
        .wpCard:hover .wpCardDesc { opacity: 1; transform: translateY(0); }
        .wp-foot { position: relative; z-index: 1; max-width: 1200px; margin: 0 auto; padding: 0 48px 80px; }
        .wp-foot-line { height: 1px; margin-bottom: 36px; background: linear-gradient(90deg, rgba(255,215,0,0.15), #111 50%, transparent); }
        .wp-foot-inner { display: flex; align-items: center; justify-content: space-between; }
        .wp-foot-inner p { font-family: 'Cormorant Garamond', Georgia, serif; font-style: italic; font-size: 14px; color: #252525; }
        .wp-foot-inner a { font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #fff; text-decoration: none; transition: color 0.2s; }
        .wp-foot-inner a:hover { color: #FFD700; }
        @media (max-width: 900px) { .wpGrid { grid-template-columns: repeat(2, 1fr); } .wpCard[style*="span 2"] { grid-column: span 2; } }
        @media (max-width: 640px) {
          .wp { padding-bottom: 82px; }
          .wp-glow { width: 420px; height: 300px; top: -120px; }
          .wp-header { grid-template-columns: 1fr; gap: 24px; padding: 96px 18px 34px; }
          .wp-eyebrow { font-size: 8px; letter-spacing: 3px; margin-bottom: 16px; }
          .wp-title { font-size: 38px; letter-spacing: 1px; line-height: 0.96; }
          .wp-subtitle { font-size: 15px; line-height: 1.55; margin-bottom: 22px; max-width: none; }
          .wp-stats { gap: 14px; justify-content: space-between; }
          .wp-stat-n { font-size: 22px; }
          .wp-stat-l { font-size: 7px; letter-spacing: 2px; }
          .wp-stat-div { height: 28px; }
          .wpGrid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 0 12px 46px; }
          .wpGrid > a,
          .wpGrid > div { grid-column: span 1 !important; min-width: 0; }
          .wpCard,
          .wpCardWide { min-height: 0; height: 100%; display: flex; flex-direction: column; background: #0d0d0d; border-color: rgba(255, 215, 0, 0.14); overflow: hidden; box-shadow: 0 12px 28px rgba(0,0,0,0.22); animation: none; transition: none; }
          .wpCardDim { opacity: 0.82; }
          .wp-noise,
          .wpCardLaser,
          .wpCardGlow { display: none; }
          .wpCardImg { position: relative; inset: auto; width: 100%; height: auto; aspect-ratio: 1.12 / 1; flex: 0 0 auto; background-size: cover; background-position: center; transform: none !important; z-index: 1; transition: none; }
          .wpCardImgOverlay { background: linear-gradient(to top, rgba(0,0,0,0.16), rgba(0,0,0,0.02)); transition: none; }
          .wpCardIndex { top: 8px; right: 9px; z-index: 4; font-size: 8px; letter-spacing: 2px; color: rgba(255,255,255,0.46); }
          .wpCardBadge { top: 8px; left: 8px; z-index: 4; max-width: calc(100% - 42px); padding: 4px 6px; font-size: 7px; letter-spacing: 1px; line-height: 1.15; background: rgba(0,0,0,0.58); }
          .wpCardInfo { position: relative; inset: auto; z-index: 2; flex: 1 1 auto; padding: 11px 9px 10px; background: linear-gradient(180deg, rgba(255,255,255,0.025), rgba(0,0,0,0)); border-top: 1px solid rgba(255,255,255,0.06); }
          .wpCardContent { height: 100%; display: flex; flex-direction: column; transform: none !important; }
          .wpCardStack { order: 4; opacity: 1; transform: none; gap: 4px; margin: auto 0 0; padding-top: 9px; transition: none; }
          .wpCardChip { max-width: 100%; font-size: 6px; letter-spacing: 1px; padding: 3px 5px; color: rgba(255,255,255,0.62); border-color: rgba(255,255,255,0.12); overflow-wrap: anywhere; }
          .wpCardTitle { font-size: 15px; letter-spacing: 1px; line-height: 1.02; margin-bottom: 5px; color: #fff; overflow-wrap: anywhere; transition: none; }
          .wpCardTitle::after { width: 18px; height: 1px; margin-top: 7px; transition: none; }
          .wpCardTag { font-size: 11px; line-height: 1.2; margin-bottom: 7px; }
          .wpCardDesc { font-size: 11px; line-height: 1.38; color: rgba(255,255,255,0.7); text-shadow: none; opacity: 1; transform: none; margin-bottom: 0; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
          .wp-foot { padding: 0 18px 48px; }
          .wp-foot-line { margin-bottom: 24px; }
          .wp-foot-inner { gap: 18px; align-items: flex-start; }
          .wp-foot-inner p { font-size: 13px; }
          .wp-foot-inner a { font-size: 9px; letter-spacing: 2px; }
        }
      `}</style>
    </div>
  );
}

