import React from 'react';

export default function HudButton({ href, label, className = '', onClick, ariaLabel }) {
  const props = {
    className: `hudBtn ${className}`.trim(),
  };
  if (ariaLabel) props['aria-label'] = ariaLabel;

  const inner = (
    <>
      <span className="hudBrkt hudBrktTl" aria-hidden="true" />
      <span className="hudBrkt hudBrktTr" aria-hidden="true" />
      <span className="hudBrkt hudBrktBl" aria-hidden="true" />
      <span className="hudBrkt hudBrktBr" aria-hidden="true" />
      
      <span className="hudCenter">
        <span className="link-text">{label}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" className="link-icon" aria-hidden="true">
          <path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10.012 10.012 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8a8.009 8.009 0 0 1-8 8Zm0-14a6 6 0 1 0 6 6a6.006 6.006 0 0 0-6-6Zm0 10a4 4 0 1 1 4-4a4.005 4.005 0 0 1-4 4Zm0-6a2 2 0 1 0 2 2a2 2 0 0 0-2-2Z" />
        </svg>
      </span>
      
      <span className="hudBar" aria-hidden="true" />
      <span className="hudBarFill" aria-hidden="true" />
      <span className="hudScan" aria-hidden="true" />
    </>
  );

  if (onClick) return <button {...props} type="button" onClick={onClick}>{inner}</button>;
  return <a {...props} href={href}>{inner}</a>;
}
