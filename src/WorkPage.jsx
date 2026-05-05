import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Navbar } from './App';
import { useT } from './i18n';
import maurAirWorkImg from './assets/img/services/MaurAIR-work.webp';
import maurTransferImg from './assets/img/services/MaurTransfer.webp';
import mcceeIcon from './assets/img/services/MCCEE-icon.webp';
import mauricelleIcon from './assets/img/services/MauricElle-icon.webp';

const PROJECTS = [
  { id: 'maurair', index: '01', name: 'MaurAIR', type: 'Broadcast Automation', year: '2026', badge: 'Launching May 20', desc: 'Desktop app for automatic broadcast recording, renaming, and folder monitoring. Built for operators who need zero-friction capture pipelines.', stack: ['Electron', 'Node.js', 'Folder Watcher', 'Tray UI'], url: 'https://maurair.netlify.app', accent: '#FFD700', span: 2 },
  { id: 'maurtransfer', index: '02', name: 'MaurTransfer', type: 'File Transfer Platform', year: '2025', badge: null, desc: 'WeTransfer meets CloudConvert, hosted on Cloudflare R2. Presigned delivery, format conversion, luxury UI.', stack: ['Cloudflare R2', 'Conversion API', 'Presigned URLs'], url: 'https://maurtransfer.netlify.app', accent: '#38BDF8', span: 1 },
  { id: 'victoria', name: "Victoria's Platform", index: '03', type: 'Author Website', year: '2025', badge: null, desc: 'Full-stack author platform with a three-theme visual system, authenticated dashboard, and long-form publishing.', stack: ['Next.js 14', 'Neon Postgres', 'Prisma', 'NextAuth'], url: 'https://mauricelle.netlify.app', accent: '#C084FC', span: 1 },
  { id: 'mccee', name: 'MCCEE', index: '04', type: 'Institution Website', year: '2025', badge: null, desc: 'Maximalist luxury editorial site for an entrepreneurship institution. Twelve program modules, custom CMS, multilingual architecture.', stack: ['12 Program Modules', 'Custom CMS', 'Multilingual'], url: 'https://mccee.netlify.app', accent: '#FFD700', span: 1 },
  { id: 'maurmarket', name: 'MaurMarket', index: '05', type: 'Marketplace Platform', year: '2026', badge: 'In Development', desc: 'Haitian marketplace with MonCash/NatCash payment integration. Listings, contact, and local payment flows.', stack: ['MonCash', 'NatCash', 'React'], url: null, accent: '#4ADE80', span: 1 },
];

const NOISE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

function ProjectCard({ project, cardIndex }) {
  const [expanded, setExpanded] = useState(false);
  const imageUrl = useMemo(() => {
    if (project.id === 'maurair') return maurAirWorkImg;
    if (project.id === 'maurtransfer') return maurTransferImg;
    if (project.id === 'mccee') return mcceeIcon;
    if (project.id === 'victoria') return mauricelleIcon;
    return null;
  }, [project.id]);

  const bgRef = useRef(null);
  useEffect(() => {
    const el = bgRef.current;
    if (!el || !imageUrl) return;
    el.classList.add('mxSkeleton');
    const img = new Image();
    img.onload = () => { el.style.backgroundImage = `url(${imageUrl})`; el.classList.add('mxBgLoaded'); el.classList.remove('mxSkeleton'); };
    img.onerror = () => el.classList.remove('mxSkeleton');
    img.src = imageUrl;
  }, [imageUrl]);

  const cardContent = (
    <div className="wpCardPlate" onClick={() => setExpanded(!expanded)}>
      <div className={imageUrl ? 'wpCardImg mxSkeleton' : 'wpCardImg'} ref={bgRef} />
      
      <div className="wpCardInfo">
        <h3 className="wpCardTitle">{project.name}</h3>
        <div className="wpCardToggle">{expanded ? 'Close' : 'View Details'}</div>
      </div>

      {expanded && (
        <div className="wpCardAccordion">
          <p className="wpCardTag">{project.type} · {project.year}</p>
          <p className="wpCardDesc">{project.desc}</p>
          <div className="wpCardStack">{project.stack.map(s => <span key={s} className="wpCardChip">{s}</span>)}</div>
        </div>
      )}
    </div>
  );

  return (
    <article className="wpCard" style={{ '--a': project.accent, '--i': cardIndex }}>
      {project.url ? <a href={project.url} target="_blank" rel="noopener noreferrer">{cardContent}</a> : cardContent}
    </article>
  );
}

export default function WorkPage({ setPath }) {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const t = useT();
  return (
    <div className="wp">
      <Navbar scrolled={true} />
      <div className="wp-noise" />
      <header className="wp-header">
        <h1 className="wp-title">{t('workpage.title')}</h1>
      </header>
      <main className="wpGrid">
        {PROJECTS.map((p, i) => <ProjectCard key={p.id} project={p} cardIndex={i} />)}
      </main>
      <style>{`
        .wp { background: #060606; color: #fff; min-height: 100vh; font-family: 'Barlow Condensed', sans-serif; overflow-x: hidden; }
        .wp-noise { position: fixed; inset: 0; z-index: 0; opacity: 0.02; pointer-events: none; background-image: ${NOISE}; background-size: 256px; }
        .wp-header { padding: 140px 48px 72px; max-width: 1200px; margin: 0 auto; }
        .wp-title { font-family: 'Josefin Sans', sans-serif; font-size: 64px; text-transform: uppercase; }
        .wpGrid { max-width: 1200px; margin: 0 auto; padding: 0 48px 80px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .wpCard { background: #080808; display: flex; flex-direction: column; }
        .wpCardPlate { width: 100%; position: relative; background: #0e0e0e; border: 1px solid rgba(255, 215, 0, 0.12); cursor: pointer; text-align: left; }
        .wpCardImg { width: 100%; height: 220px; background-size: cover; background-position: center; }
        .wpCardInfo { padding: 16px; display: flex; justify-content: space-between; align-items: center; }
        .wpCardTitle { font-family: 'Josefin Sans', sans-serif; font-size: 16px; color: #fff; text-transform: uppercase; margin: 0; }
        .wpCardToggle { font-size: 8px; color: var(--a); text-transform: uppercase; }
        .wpCardAccordion { padding: 16px; border-top: 1px solid #222; }
        .wpCardTag { font-style: italic; font-size: 12px; color: #aaa; margin-bottom: 8px; }
        .wpCardDesc { font-size: 13px; color: #ddd; margin-bottom: 12px; }
        .wpCardStack { display: flex; flex-wrap: wrap; gap: 4px; }
        .wpCardChip { font-size: 7px; color: #ccc; border: 1px solid #333; padding: 2px 6px; }
        @media (max-width: 640px) { .wpGrid { grid-template-columns: repeat(2, 1fr); padding: 0 24px; } }
      `}</style>
    </div>
  );
}
