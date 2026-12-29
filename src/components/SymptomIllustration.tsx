import React, { useEffect, useState } from 'react';
import { CUSTOM_SYMPTOM_IMAGES } from '../config/branding';
import { renderPart1Illustration } from './SymptomIllustrationsPart1';
import { renderPart2Illustration } from './SymptomIllustrationsPart2';

interface SymptomIllustrationProps {
  id: string;
  imageSrc?: string;
  className?: string;
}

export const SymptomIllustration: React.FC<SymptomIllustrationProps> = ({
  id,
  imageSrc,
  className = 'w-20 h-20',
}) => {
  const [imgError, setImgError] = useState(false);
  const customImageSrc = imageSrc || CUSTOM_SYMPTOM_IMAGES[id];

  useEffect(() => {
    setImgError(false);
  }, [customImageSrc]);

  if (customImageSrc && !imgError) {
    return (
      <div
        className={`shrink-0 overflow-hidden rounded-xl bg-[#EEF4EF] border border-[#DCE4DE] ${className}`}
      >
        <img
          src={customImageSrc}
          alt={id.replace(/_/g, ' ')}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const artwork = renderPart1Illustration(id) ?? renderPart2Illustration(id);

  if (artwork) {
    return <div className={`shrink-0 overflow-hidden rounded-xl ${className}`}>{artwork}</div>;
  }

  return (
    <div
      className={`shrink-0 overflow-hidden rounded-xl bg-[#EEF4EF] flex items-center justify-center ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 96 96" className="w-full h-full">
        <rect width="96" height="96" rx="14" fill="#EEF4EF" />
        <circle cx="48" cy="48" r="20" fill="#195E3B" opacity="0.18" />
        <circle cx="48" cy="48" r="8" fill="#195E3B" />
      </svg>
    </div>
  );
};
