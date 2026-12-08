import React from 'react';

// PROTECTED IMPLEMENTATION — copied verbatim from the original
// apps/web/src/components/MetallicWordmark.jsx. Do not redesign, retype the
// letters, or swap the lambda for an "A". The styling lives in ./wordmark.css.
export default function MetallicWordmark({ size = 'hero' }) {
  const cls = size === 'nav'    ? 'metallic-wordmark mx-nav'
            : size === 'footer' ? 'metallic-wordmark mx-footer'
            : 'h1-brand metallic-wordmark';
  return (
    <span className={cls} aria-hidden="true">
      <span className="mx-letter mx-gold q-font"><span className="mx-fill">M</span></span>
      <span className="mx-letter mx-crimson mx-flipped-a q-font"><span className="mx-fill">Λ</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">U</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">R</span></span>
      <span className="mx-letter mx-crimson o-font"><span className="mx-fill">I</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">N</span></span>
      <span className="mx-letter mx-gold a-font"><span className="mx-fill">E</span></span>
      <span className="mx-letter mx-gold o-font"><span className="mx-fill">X</span></span>
    </span>
  );
}
