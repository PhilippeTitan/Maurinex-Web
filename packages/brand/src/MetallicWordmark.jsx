import React from 'react';

// Keep the original lambda letterform in the Maurinex name.
export default function MetallicWordmark({ size = 'hero' }) {
  const cls = size === 'nav'    ? 'metallic-wordmark mx-nav'
            : size === 'footer' ? 'metallic-wordmark mx-footer'
            : 'h1-brand metallic-wordmark';
  return (
    <span className={cls} aria-hidden="true">
      <span className="mx-letter mx-gold"><span className="mx-fill">M</span></span>
      <span className="mx-letter mx-red mx-flipped-a"><span className="mx-fill">Λ</span></span>
      <span className="mx-letter mx-gold"><span className="mx-fill">U</span></span>
      <span className="mx-letter mx-gold"><span className="mx-fill">R</span></span>
      <span className="mx-letter mx-red"><span className="mx-fill">I</span></span>
      <span className="mx-letter mx-gold"><span className="mx-fill">N</span></span>
      <span className="mx-letter mx-gold"><span className="mx-fill">E</span></span>
      <span className="mx-letter mx-gold"><span className="mx-fill">X</span></span>
    </span>
  );
}
