import React, { useState } from 'react';
import {
  Activity,
  Bird,
  Egg,
  Feather,
  HeartPulse,
  Leaf,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { APP_BRANDING } from '../config/branding';

const LUCIDE_ICON_MAP = {
  Bird,
  Feather,
  Stethoscope,
  ShieldCheck,
  HeartPulse,
  Activity,
  Egg,
  Leaf,
  Sparkles,
} as const;

export const BrandMark: React.FC<{ className?: string }> = ({
  className = 'w-9 h-9',
}) => {
  const [imgError, setImgError] = useState(false);
  const logo = APP_BRANDING.logo;

  if (logo.type === 'image' && logo.src && !imgError) {
    return (
      <img
        src={logo.src}
        alt={logo.alt || APP_BRANDING.appName}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} rounded-xl object-contain bg-white p-0.5 shrink-0`}
      />
    );
  }

  if (logo.type === 'lucide') {
    const Icon = LUCIDE_ICON_MAP[logo.iconName] || Bird;
    return (
      <div
        className={`${className} rounded-xl bg-white/15 flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <Icon
          className="w-3/5 h-3/5"
          style={{ color: logo.color || '#FFFFFF' }}
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="12" fill="#FFFFFF" fillOpacity="0.14" />
      {/* Comb */}
      <path
        d="M19 14c1-4 5-4 6-1 2-3 5-2 5 2 2-2 5 0 4 4l-15-1z"
        fill="#F87171"
      />
      {/* Hen head */}
      <circle cx="25" cy="25" r="9.5" fill="#FFFFFF" />
      {/* Beak */}
      <polygon points="15.5,24 9,26.5 16,29" fill="#FBBF24" />
      {/* Wattle */}
      <path d="M17 30c-1.5 3 1 5.5 3.5 4.5 1.5-.6 1.5-3.5 0-4.5z" fill="#F87171" />
      {/* Eye */}
      <circle cx="22.5" cy="23.5" r="1.8" fill="#133F29" />
    </svg>
  );
};
