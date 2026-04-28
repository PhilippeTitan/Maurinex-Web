import React, { useState, useEffect } from 'react';
import { Navbar } from './App';

// ─── DATA ─────────────────────────────────────────────────────────────────────
const PROJECTS = [
  {
    id: 'maurair',
    index: '01',
    name: 'MaurAIR',
    type: 'Broadcast Automation',
    year: '2026',
    badge: 'Launching May 20',
    desc: 'Desktop app for automatic broadcast recording, renaming, and folder monitoring. Built for operators who need zero-friction capture pipelines.',
    stack: ['Electron', 'Node.js', 'Folder Watcher', 'Tray UI'],
    url: null,
    accent: '#FFD700',
    accentDim: 'rgba(255,215,0,0.10)',
    imgClass: 'wpCardImgMaurair',
    span: 2, // wide card
  },
  {
    id: 'maurflow',
    index: '02',
    name: 'MaurFlow',
    type: 'File Transfer Platform',
    year: '2025',
    badge: null,
    desc: 'WeTransfer meets CloudConvert, hosted on Cloudflare R2. Presigned delivery, format conversion, luxury UI.',
    stack: ['Cloudflare R2', 'Conversion API', 'Presigned URLs'],
    url: null,
    accent: '#38BDF8',
    accentDim: 'rgba(56,189,248,0.08)',
    imgClass: 'wpCardImgMaurflow',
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
    url: null,
    accent: '#C084FC',
    accentDim: 'rgba(192,132,252,0.08)',
    imgClass: 'wpCardImgVictoria',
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
    url: null,
    accent: '#FFD700',
    accentDim: 'rgba(255,215,0,0.08)',
    imgClass: 'wpCardImgMccee',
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
    imgClass: 'wpCardImgMarket',
    span: 1,
  },
];

// ─── NOISE ────────────────────────────────────────────────────────────────────
const NOISE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// ─── CARD ─────────────────────────────────────────────────────────────────────
function ProjectCard({ project, cardIndex }) {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      className={`wpCard ${project.span === 2 ? 'wpCardWide' : ''} ${project.badge === 'In Development' ? 'wpCardDim' : ''}`}
      style={{
        '--a': project.accent,
        '--a-dim': project.accentDim,
        '--i': cardIndex,
        gridColumn: project.span === 2 ? 'span 2' : 'span 1',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="article"
    >
      {/* Rotating laser border */}
      <div className="wpCardLaser" aria-hidden="true" />

      {/* Background image/gradient */}
      <div className={`wpCardImg ${project.imgClass}`} aria-hidden="true">
        <div className="wpCardImgOverlay" />
      </div>

      {/* Hover glow */}
      <div className="wpCardGlow" aria-hidden="true" />

      {/* Index watermark */}
      <span className="wpCardIndex" aria-hidden="true">{project.index}</span>

      {/* Badge */}
      {project.badge && (
        <div className="wpCardBadge">{project.badge}</div>
      )}

      {/* Info overlay */}
      <div className="wpCardInfo">
        <div className="wpCardContent">
          <div className="wpCardStack">
            {project.stack.map(s => <span key={s} className="wpCardChip">{s}</span>)}
          </div>
          <h3 className="wpCardTitle">{project.name}</h3>
          <p className="wpCardTag">{project.type} · {project.year}</p>
          <p className="wpCardDesc">{project.desc}</p>
          <div className="wpCardPrompt">
            {project.url
              ? <a href={project.url} className="wpCardCta" target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>
                  View project
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </a>
              : <span className="wpCardCtaPending">
                  URL pending
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </span>
            }
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function WorkPage({ setPath }) {
  useEffect(() => { window.scrollTo(0, 0); }, []);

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

      {/* HEADER */}
      <header className="wp-header">
        <div className="wp-header-left">
          <div className="wp-eyebrow">
            <span className="wp-eyebrow-line" aria-hidden="true" />
            <span>Selected Work</span>
            <span className="wp-eyebrow-line wp-eyebrow-line--r" aria-hidden="true" />
          </div>
          <h1 className="wp-title">
            Things<br />I've built.
          </h1>
        </div>
        <div className="wp-header-right">
          <p className="wp-subtitle">
            A growing record of shipped platforms, tools, and identities — each one handled end-to-end.
          </p>
          <div className="wp-stats">
            <div className="wp-stat">
              <span className="wp-stat-n">{PROJECTS.length}</span>
              <span className="wp-stat-l">Projects</span>
            </div>
            <div className="wp-stat-div" aria-hidden="true" />
            <div className="wp-stat">
              <span className="wp-stat-n">2</span>
              <span className="wp-stat-l">Years Active</span>
            </div>
            <div className="wp-stat-div" aria-hidden="true" />
            <div className="wp-stat">
              <span className="wp-stat-n">1:1</span>
              <span className="wp-stat-l">Direct Access</span>
            </div>
          </div>
        </div>
      </header>

      {/* GRID */}
      <main className="wpGrid">
        {PROJECTS.map((p, i) => (
          <ProjectCard key={p.id} project={p} cardIndex={i} />
        ))}
      </main>

      {/* FOOTER */}
      <footer className="wp-foot">
        <div className="wp-foot-line" aria-hidden="true" />
        <div className="wp-foot-inner">
          <p>More work shipping soon.</p>
          <a href="/contact" onClick={goContact}>Start a project →</a>
        </div>
      </footer>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .wp {
          position: relative; min-height: 100vh;
          background: #060606; color: #e0e0e0;
          font-family: 'Barlow Condensed', sans-serif;
          overflow-x: hidden;
        }
        .wp-noise {
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background-image: ${NOISE}; background-size: 256px; opacity: 0.025;
        }
        .wp-glow {
          position: fixed; top: -200px; left: 50%; transform: translateX(-50%);
          width: 800px; height: 500px; pointer-events: none; z-index: 0;
          background: radial-gradient(ellipse, rgba(255,215,0,0.04) 0%, transparent 65%);
        }

        /* HEADER */
        .wp-header {
          position: relative; z-index: 1;
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 64px; align-items: end;
          max-width: 1200px; margin: 0 auto;
          padding: 140px 48px 72px;
        }
        .wp-eyebrow {
          display: flex; align-items: center; gap: 12px;
          font-size: 10px; letter-spacing: 5px; text-transform: uppercase;
          color: #FFD700; opacity: 0.6; margin-bottom: 24px;
        }
        .wp-eyebrow-line {
          flex: 1; max-width: 40px; height: 1px;
          background: linear-gradient(90deg, transparent, #FFD70055);
        }
        .wp-eyebrow-line--r {
          background: linear-gradient(270deg, transparent, #FFD70055);
        }
        .wp-title {
          font-family: 'Josefin Sans', sans-serif;
          font-size: clamp(52px, 7vw, 88px); font-weight: 700;
          letter-spacing: 2px; text-transform: uppercase;
          color: #fff; line-height: 0.95;
        }
        .wp-subtitle {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 18px;
          color: #555; line-height: 1.75;
          margin-bottom: 48px; max-width: 380px;
        }
        .wp-stats { display: flex; align-items: center; gap: 28px; }
        .wp-stat { display: flex; flex-direction: column; gap: 5px; }
        .wp-stat-n {
          font-family: 'Josefin Sans', sans-serif;
          font-size: 30px; font-weight: 300; letter-spacing: 2px; color: #fff;
        }
        .wp-stat-l { font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: #333; }
        .wp-stat-div { width: 1px; height: 36px; background: #161616; flex-shrink: 0; }

        /* GRID */
        .wpGrid {
          position: relative; z-index: 1;
          max-width: 1200px; margin: 0 auto;
          padding: 0 48px 80px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        /* CARD */
        .wpCard {
          position: relative;
          height: 420px;
          background-color: #0e0e0e;
          border: 1px solid rgba(255, 215, 0, 0.12);
          overflow: hidden;
          cursor: pointer;
          animation: cardIn 0.6s cubic-bezier(0.4,0,0.2,1) both;
          animation-delay: calc(var(--i, 0) * 80ms);
          transition: border-color 0.4s ease, transform 0.4s ease, box-shadow 0.4s ease;
        }
        .wpCard:hover {
          border-color: rgba(255,215,0,0.3);
          transform: translateY(-4px);
          box-shadow: 0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px var(--a-dim);
        }
        .wpCardWide { height: 360px; }
        .wpCardDim { opacity: 0.55; }
        .wpCardDim:hover { opacity: 0.75; }

        @keyframes cardIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* LASER */
        .wpCardLaser {
          position: absolute; inset: -150%; z-index: 0;
          background: conic-gradient(
            from 0deg,
            transparent 0%, transparent 20%,
            var(--a) 25%, var(--a) 35%,
            transparent 40%, transparent 70%,
            var(--a) 75%, var(--a) 85%,
            transparent 90%, transparent 100%
          );
          animation: rotateLaser 5s linear infinite;
          opacity: 0.15; filter: blur(8px);
          transition: opacity 0.4s ease;
          pointer-events: none;
        }
        .wpCard:hover .wpCardLaser { opacity: 0.35; }
        @keyframes rotateLaser {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        /* IMAGE */
        .wpCardImg {
          position: absolute; inset: 1px;
          background-size: cover; background-position: center;
          z-index: 1; transition: transform 0.7s ease;
        }
        .wpCard:hover .wpCardImg { transform: scale(1.03); }
        .wpCardImgOverlay {
          position: absolute; inset: 0;
          background: rgba(0,0,0,0.25);
          transition: background 0.5s ease;
        }
        .wpCard:hover .wpCardImgOverlay { background: rgba(0,0,0,0.1); }

        /* IMG VARIANTS */
        .wpCardImgMaurair  { background: linear-gradient(135deg, #110d00, #1e1500, #0d0900); }
        .wpCardImgMaurflow { background: linear-gradient(135deg, #00131e, #001e2e, #001420); }
        .wpCardImgVictoria { background: linear-gradient(135deg, #0e0616, #180924, #0d0516); }
        .wpCardImgMccee    { background: linear-gradient(135deg, #0e0a00, #1a1400, #0a0800); }
        .wpCardImgMarket   { background: linear-gradient(135deg, #00140a, #001e10, #000f08); }

        /* GLOW */
        .wpCardGlow {
          position: absolute; inset: 0; z-index: 5;
          background: radial-gradient(ellipse at 30% 80%, var(--a-dim) 0%, transparent 60%);
          opacity: 0; transition: opacity 0.5s ease; pointer-events: none;
        }
        .wpCard:hover .wpCardGlow { opacity: 1; }

        /* INDEX WATERMARK */
        .wpCardIndex {
          position: absolute; top: 16px; right: 20px; z-index: 8;
          font-family: 'Josefin Sans', sans-serif;
          font-size: 11px; letter-spacing: 4px; color: rgba(255,255,255,0.07);
          transition: color 0.3s;
          pointer-events: none;
          user-select: none;
        }
        .wpCard:hover .wpCardIndex { color: rgba(255,255,255,0.14); }

        /* BADGE */
        .wpCardBadge {
          position: absolute; top: 20px; left: 20px; z-index: 10;
          font-size: 8px; letter-spacing: 3px; text-transform: uppercase;
          color: var(--a);
          border: 1px solid color-mix(in srgb, var(--a) 25%, transparent);
          background: color-mix(in srgb, var(--a) 6%, transparent);
          padding: 4px 10px;
          pointer-events: none;
        }

        /* INFO */
        .wpCardInfo {
          position: absolute; bottom: 0; left: 0; right: 0; z-index: 10;
          padding: 40px 28px 28px;
          background: linear-gradient(to top,
            rgba(6,6,6,0.97) 0%,
            rgba(6,6,6,0.75) 55%,
            transparent 100%
          );
          border-top: 1px solid rgba(255,215,0,0.06);
        }
        .wpCardContent {
          transform: translateY(8px);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .wpCard:hover .wpCardContent { transform: translateY(0); }

        /* STACK CHIPS */
        .wpCardStack {
          display: flex; flex-wrap: wrap; gap: 6px;
          margin-bottom: 14px;
          opacity: 0; transform: translateY(6px);
          transition: opacity 0.4s ease 0.05s, transform 0.4s ease 0.05s;
        }
        .wpCard:hover .wpCardStack { opacity: 1; transform: translateY(0); }
        .wpCardChip {
          font-size: 8px; letter-spacing: 2px; text-transform: uppercase;
          color: #444; border: 1px solid #1a1a1a;
          padding: 3px 8px;
        }

        /* TITLE */
        .wpCardTitle {
          font-family: 'Josefin Sans', sans-serif;
          font-size: clamp(22px, 2.5vw, 30px); font-weight: 700;
          letter-spacing: 3px; text-transform: uppercase;
          color: #d8d8d8; line-height: 1; margin-bottom: 6px;
          transition: color 0.3s;
        }
        .wpCardTitle::after {
          content: '';
          display: block;
          width: 24px; height: 2px;
          background: var(--a);
          margin-top: 10px;
          transition: width 0.5s cubic-bezier(0.22,1,0.36,1);
        }
        .wpCard:hover .wpCardTitle { color: #fff; }
        .wpCard:hover .wpCardTitle::after { width: 56px; }

        /* TAG */
        .wpCardTag {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 14px;
          color: color-mix(in srgb, var(--a) 60%, #888);
          margin-bottom: 10px;
        }

        /* DESC */
        .wpCardDesc {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 15px; line-height: 1.65; color: #3a3a3a;
          max-width: 500px;
          opacity: 0; transform: translateY(6px);
          transition: opacity 0.4s ease 0.08s, transform 0.4s ease 0.08s;
          margin-bottom: 16px;
        }
        .wpCard:hover .wpCardDesc { opacity: 1; transform: translateY(0); }

        /* PROMPT */
        .wpCardPrompt {
          opacity: 0; transform: translateX(-8px);
          transition: opacity 0.4s ease 0.12s, transform 0.4s ease 0.12s;
        }
        .wpCard:hover .wpCardPrompt { opacity: 1; transform: translateX(0); }
        .wpCardCta {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 10px; letter-spacing: 4px; text-transform: uppercase;
          color: var(--a); text-decoration: none;
          border-bottom: 1px solid color-mix(in srgb, var(--a) 30%, transparent);
          padding-bottom: 2px;
          transition: opacity 0.2s, border-color 0.2s;
        }
        .wpCardCta:hover { opacity: 0.75; }
        .wpCardCtaPending {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 10px; letter-spacing: 3px; text-transform: uppercase;
          color: #1e1e1e;
        }

        /* FOOTER */
        .wp-foot {
          position: relative; z-index: 1;
          max-width: 1200px; margin: 0 auto; padding: 0 48px 80px;
        }
        .wp-foot-line {
          height: 1px; margin-bottom: 36px;
          background: linear-gradient(90deg, rgba(255,215,0,0.15), #111 50%, transparent);
        }
        .wp-foot-inner { display: flex; align-items: center; justify-content: space-between; }
        .wp-foot-inner p {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 14px; color: #252525;
        }
        .wp-foot-inner a {
          font-size: 11px; letter-spacing: 3px; text-transform: uppercase;
          color: #444; text-decoration: none; transition: color 0.2s;
        }
        .wp-foot-inner a:hover { color: #FFD700; }

        /* MOBILE */
        @media (max-width: 900px) {
          .wpGrid { grid-template-columns: repeat(2, 1fr); }
          .wpCard[style*="span 2"] { grid-column: span 2; }
        }
        @media (max-width: 640px) {
          .wp-header {
            grid-template-columns: 1fr; gap: 40px;
            padding: 100px 24px 48px;
          }
          .wp-subtitle { margin-bottom: 32px; }
          .wpGrid { grid-template-columns: 1fr; padding: 0 24px 60px; }
          .wpCard[style*="span 2"],
          .wpCardWide { grid-column: span 1; height: 380px; }
          .wp-foot { padding: 0 24px 60px; }
        }
      `}</style>
    </div>
  );
}