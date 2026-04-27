import React, { useState, useRef, useEffect } from 'react';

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
    accentDim: 'rgba(255,215,0,0.08)',
  },
  {
    id: 'maurflow',
    index: '02',
    name: 'MaurFlow',
    type: 'File Transfer Platform',
    year: '2025',
    badge: null,
    desc: 'WeTransfer meets CloudConvert, hosted on Cloudflare R2. Presigned delivery, format conversion, and a brand identity built around deep navy, electric cyan, and gold.',
    stack: ['Cloudflare R2', 'Conversion API', 'Presigned URLs', 'Custom UI'],
    url: null,
    accent: '#38BDF8',
    accentDim: 'rgba(56,189,248,0.07)',
  },
  {
    id: 'victoria',
    name: "Victoria's Platform",
    index: '03',
    type: 'Author Website',
    year: '2025',
    badge: null,
    desc: 'Full-stack author platform with a three-theme visual system, authenticated dashboard, and a content model built for long-form publishing.',
    stack: ['Next.js 14', 'Neon Postgres', 'Prisma', 'NextAuth'],
    url: null,
    accent: '#C084FC',
    accentDim: 'rgba(192,132,252,0.07)',
  },
  {
    id: 'mccee',
    name: 'MCCEE',
    index: '04',
    type: 'Institution Website',
    year: '2025',
    badge: null,
    desc: 'Maximalist luxury editorial site for an entrepreneurship institution. Twelve distinct program modules, custom CMS, multilingual architecture.',
    stack: ['12 Program Modules', 'Custom CMS', 'Multilingual', 'Editorial Design'],
    url: null,
    accent: '#FFD700',
    accentDim: 'rgba(255,215,0,0.08)',
  },
];

// ─── NOISE ────────────────────────────────────────────────────────────────────
const NOISE = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// ─── ROW ─────────────────────────────────────────────────────────────────────
function ProjectRow({ project, rowIndex, isActive, onToggle }) {
  const bodyRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    setHeight(isActive ? (bodyRef.current?.scrollHeight ?? 0) : 0);
  }, [isActive]);

  return (
    <article
      className={`row${isActive ? ' row--open' : ''}`}
      style={{ '--a': project.accent, '--a-dim': project.accentDim, '--i': rowIndex }}
      onClick={onToggle}
      role="button"
      tabIndex={0}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onToggle()}
      aria-expanded={isActive}
    >
      <div className="row-bar" aria-hidden="true" />
      <div className="row-fill" aria-hidden="true" />

      <div className="row-head">
        <span className="row-index">{project.index}</span>

        <div className="row-identity">
          <h3 className="row-name">{project.name}</h3>
          <span className="row-type">{project.type}</span>
        </div>

        <div className="row-meta">
          {project.badge && <span className="row-badge">{project.badge}</span>}
          <span className="row-year">{project.year}</span>
        </div>

        <div className="row-toggle" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <line x1="7" y1="1" x2="7" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
              style={{ transform: isActive ? 'scaleY(0)' : 'scaleY(1)', transformOrigin: 'center', transition: 'transform 0.3s' }} />
            <line x1="1" y1="7" x2="13" y2="7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <div className="row-body" style={{ height, overflow: 'hidden', transition: 'height 0.5s cubic-bezier(0.4,0,0.2,1)' }}>
        <div ref={bodyRef} className="row-body-inner">
          <div className="row-body-left">
            <p className="row-desc">{project.desc}</p>
            <div className="row-actions">
              {project.url
                ? <a href={project.url} className="row-cta" target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>View Project <span>→</span></a>
                : <span className="row-cta-disabled">↗ URL pending</span>
              }
            </div>
          </div>
          <div className="row-body-right">
            <div className="row-stack-label">Stack</div>
            <ul className="row-stack">
              {project.stack.map(s => <li key={s}>{s}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function WorkPage() {
  const [active, setActive] = useState(null);
  const toggle = id => setActive(p => (p === id ? null : id));

  return (
    <div className="wp">
      <div className="wp-noise" aria-hidden="true" />
      <div className="wp-glow" aria-hidden="true" />

      {/* NAV */}
      <nav className="wp-nav">
        <a href="/" className="wp-nav-back">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Home
        </a>
        <span className="wp-nav-brand">Maurinex</span>
        <span className="wp-nav-section">Work</span>
      </nav>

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

      {/* TABLE HEADER */}
      <div className="wp-table-head" aria-hidden="true">
        <span />
        <span>Project</span>
        <span>Category</span>
        <span>Year</span>
        <span />
      </div>

      {/* ROWS */}
      <main className="wp-rows">
        {PROJECTS.map((p, i) => (
          <ProjectRow
            key={p.id}
            project={p}
            rowIndex={i}
            isActive={active === p.id}
            onToggle={() => toggle(p.id)}
          />
        ))}
      </main>

      {/* FOOTER */}
      <footer className="wp-foot">
        <div className="wp-foot-line" aria-hidden="true" />
        <div className="wp-foot-inner">
          <p>More work shipping soon.</p>
          <a href="/#contact">Start a project →</a>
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

        /* NAV */
        .wp-nav {
          position: relative; z-index: 10;
          display: flex; align-items: center;
          padding: 24px 48px;
          border-bottom: 1px solid #111;
        }
        .wp-nav-back {
          display: flex; align-items: center; gap: 8px;
          font-size: 11px; letter-spacing: 3px; text-transform: uppercase;
          color: #555; text-decoration: none; transition: color 0.2s;
          margin-right: auto;
        }
        .wp-nav-back:hover { color: #FFD700; }
        .wp-nav-brand {
          font-family: 'Josefin Sans', sans-serif;
          font-size: 13px; letter-spacing: 6px; text-transform: uppercase;
          color: #FFD700; position: absolute; left: 50%; transform: translateX(-50%);
        }
        .wp-nav-section {
          font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: #2a2a2a;
        }

        /* HEADER */
        .wp-header {
          position: relative; z-index: 1;
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 64px; align-items: end;
          max-width: 1100px; margin: 0 auto;
          padding: 96px 48px 72px;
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
        .wp-stat-l {
          font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: #333;
        }
        .wp-stat-div { width: 1px; height: 36px; background: #161616; flex-shrink: 0; }

        /* TABLE HEADER */
        .wp-table-head {
          position: relative; z-index: 1;
          max-width: 1100px; margin: 0 auto; padding: 0 48px 12px;
          display: grid;
          grid-template-columns: 56px 1fr 200px 80px 48px;
          gap: 16px; align-items: center;
          border-bottom: 1px solid #0f0f0f;
        }
        .wp-table-head span {
          font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: #222;
        }

        /* ROWS */
        .wp-rows {
          position: relative; z-index: 1;
          max-width: 1100px; margin: 0 auto; padding: 0 48px;
        }

        /* ROW */
        .row {
          position: relative; cursor: pointer; outline: none;
          border-bottom: 1px solid #0d0d0d;
          transition: border-color 0.2s;
          animation: rowIn 0.5s cubic-bezier(0.4,0,0.2,1) both;
          animation-delay: calc(var(--i, 0) * 60ms);
        }
        @keyframes rowIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .row:hover, .row--open { border-bottom-color: #1a1a1a; }
        .row:focus-visible { outline: 1px solid rgba(255,215,0,0.15); outline-offset: -1px; }

        .row-fill {
          position: absolute; inset: 0; z-index: 0; pointer-events: none;
          background: var(--a-dim); opacity: 0; transition: opacity 0.35s;
        }
        .row:hover .row-fill, .row--open .row-fill { opacity: 1; }

        .row-bar {
          position: absolute; left: 0; top: 0; bottom: 0; width: 2px; z-index: 2;
          background: var(--a);
          transform: scaleY(0); transform-origin: bottom;
          transition: transform 0.4s cubic-bezier(0.4,0,0.2,1);
        }
        .row--open .row-bar { transform: scaleY(1); }

        .row-head {
          position: relative; z-index: 1;
          display: grid;
          grid-template-columns: 56px 1fr 200px 80px 48px;
          gap: 16px; align-items: center;
          padding: 30px 0;
        }
        .row-index {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 13px;
          color: #222; padding-left: 16px; transition: color 0.2s;
        }
        .row:hover .row-index, .row--open .row-index { color: var(--a); }

        .row-identity { display: flex; flex-direction: column; gap: 6px; }
        .row-name {
          font-family: 'Josefin Sans', sans-serif;
          font-size: clamp(18px, 2.2vw, 26px); font-weight: 700;
          letter-spacing: 3px; text-transform: uppercase;
          color: #c8c8c8; transition: color 0.2s; line-height: 1;
        }
        .row:hover .row-name, .row--open .row-name { color: var(--a); }
        .row-type {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 13px; color: #333; transition: color 0.2s;
        }
        .row:hover .row-type, .row--open .row-type { color: #4a4a4a; }

        .row-meta { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
        .row-badge {
          font-size: 8px; letter-spacing: 2px; text-transform: uppercase;
          color: #FFD700; border: 1px solid rgba(255,215,0,0.18);
          padding: 3px 8px; border-radius: 1px; background: rgba(255,215,0,0.04);
        }
        .row-year { font-size: 11px; letter-spacing: 2px; color: #2a2a2a; }

        .row-toggle {
          color: #222; transition: color 0.2s, transform 0.3s;
          display: flex; align-items: center; justify-content: center;
        }
        .row:hover .row-toggle { color: #444; }
        .row--open .row-toggle { color: var(--a); transform: rotate(45deg); }

        /* BODY */
        .row-body { position: relative; z-index: 1; }
        .row-body-inner {
          display: grid; grid-template-columns: 1fr 220px;
          gap: 48px; padding: 4px 0 40px 72px;
        }
        .row-desc {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 18px; line-height: 1.85; color: #777; max-width: 480px;
        }
        .row-actions { margin-top: 28px; }
        .row-cta {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 11px; letter-spacing: 3px; text-transform: uppercase;
          color: var(--a); text-decoration: none;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          padding-bottom: 3px; transition: opacity 0.2s, border-color 0.2s;
        }
        .row-cta:hover { opacity: 0.7; border-color: var(--a); }
        .row-cta-disabled {
          font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: #1e1e1e;
        }
        .row-stack-label {
          font-size: 9px; letter-spacing: 4px; text-transform: uppercase;
          color: #222; margin-bottom: 14px;
        }
        .row-stack { list-style: none; display: flex; flex-direction: column; gap: 10px; }
        .row-stack li {
          font-size: 12px; letter-spacing: 1px; color: #3a3a3a;
          padding-left: 14px; position: relative;
        }
        .row-stack li::before { content: '—'; position: absolute; left: 0; color: #1e1e1e; }

        /* FOOTER */
        .wp-foot {
          position: relative; z-index: 1;
          max-width: 1100px; margin: 0 auto; padding: 0 48px 80px;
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
        @media (max-width: 768px) {
          .wp-nav { padding: 20px 24px; }
          .wp-nav-brand { display: none; }
          .wp-header { grid-template-columns: 1fr; gap: 40px; padding: 64px 24px 48px; }
          .wp-subtitle { margin-bottom: 32px; }
          .wp-table-head { display: none; }
          .wp-rows, .wp-foot { padding: 0 24px; }
          .wp-foot { padding-bottom: 60px; }
          .row-head { grid-template-columns: 36px 1fr 60px 32px; gap: 12px; }
          .row-meta { display: none; }
          .row-body-inner { grid-template-columns: 1fr; gap: 24px; padding-left: 48px; }
          .wp-stats { gap: 16px; }
        }
      `}</style>
    </div>
  );
}
