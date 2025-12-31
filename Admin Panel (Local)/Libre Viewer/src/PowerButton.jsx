import React from 'react';

// Reusable PowerButton component (renders a gradient button with overlay and icon)
const PowerButton = ({
  variant = 'emerald', // 'emerald' | 'rose' | 'blue' | 'orange'
  label = 'Start',
  sublabel = 'up -d',
  onClick = () => {}
}) => {
  const variants = {
    emerald: {
      from: 'emerald-600',
      to: 'emerald-700',
      hoverFrom: 'emerald-500',
      hoverTo: 'emerald-600',
      shadow: 'shadow-emerald-500/30'
    },
    rose: {
      from: 'rose-600',
      to: 'rose-700',
      hoverFrom: 'rose-500',
      hoverTo: 'rose-600',
      shadow: 'shadow-rose-500/30'
    },
    blue: {
      from: 'blue-600',
      to: 'blue-700',
      hoverFrom: 'blue-500',
      hoverTo: 'blue-600',
      shadow: 'shadow-blue-500/30'
    },
    orange: {
      from: 'orange-600',
      to: 'yellow-600',
      hoverFrom: 'orange-500',
      hoverTo: 'yellow-500',
      shadow: 'shadow-orange-500/30'
    }
  };

  const v = variants[variant] || variants.emerald;

  // Fixed width to match other control buttons and consistent padding
  const wrapperClass = `group relative w-44 p-5 bg-gradient-to-br from-${v.from} to-${v.to} hover:from-${v.hoverFrom} hover:to-${v.hoverTo} rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl ${v.shadow} overflow-hidden`;

  return (
    <button className={wrapperClass} onClick={onClick}>
      <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/0 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative text-center">
        <span className="power-icon mx-auto mb-2" aria-hidden="true" />
        <span className="block text-sm font-bold text-white uppercase tracking-wide">{label}</span>
        <span className={`block text-xs text-white/70 mt-1 font-mono`}>{sublabel}</span>
      </div>
    </button>
  );
};
export default PowerButton;
