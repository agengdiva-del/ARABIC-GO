import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { VocabItem } from '../types/learning';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = 'ArabicGo',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF4EE] via-[#F7F3E6] to-[#F3E6CE] text-[#0E6B47] ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg className="w-10 h-10 mb-1 opacity-80" viewBox="0 0 48 48" fill="none">
          <path
            d="M24 6C18 12 14 16 14 23V39H34V23C34 16 30 12 24 6Z"
            stroke="currentColor"
            strokeWidth="2.2"
            fill="currentColor"
            fillOpacity="0.12"
          />
          <circle cx="24" cy="4" r="2" fill="#D89B38" />
        </svg>
        <span className="text-xs font-semibold tracking-tight opacity-80">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

interface AudioButtonProps {
  onClick: () => void;
  isPlaying?: boolean;
  label?: string;
  size?: 'sm' | 'md';
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  onClick,
  isPlaying = false,
  label = 'Dengarkan pelafalan',
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-10 h-10 min-w-[40px] min-h-[40px]' : 'w-11 h-11 min-w-[44px] min-h-[44px]';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`${dim} rounded-full flex items-center justify-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6B47] active:scale-95 ${
        isPlaying
          ? 'bg-[#0E6B47] text-white shadow-sm'
          : 'bg-[#E9F3ED] text-[#0E6B47] hover:bg-[#DCECE3]'
      }`}
    >
      <Volume2 className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
    </button>
  );
};

interface ProgressRingProps {
  percentage: number;
  color: string;
  size?: number;
  strokeWidth?: number;
  label: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  percentage,
  color,
  size = 66,
  strokeWidth = 6,
  label,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#E9ECE8"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <span className="absolute text-xs font-bold text-[#172822] tabular-nums">{clamped}%</span>
      </div>
      <span className="text-[11px] font-medium text-[#4B5B54] text-center leading-tight">{label}</span>
    </div>
  );
};

export const VocabSceneVisual: React.FC<{ item: VocabItem }> = ({ item }) => {
  if (item.imageUrl) {
    return (
      <SafeImage
        src={item.imageUrl}
        alt={`${item.translit} (${item.meaning})`}
        fallbackTitle={item.meaning}
        className="w-full h-36 sm:h-40 object-cover rounded-xl"
      />
    );
  }

  // Bespoke clean editorial illustrations for each vocabulary concept
  const sceneMap: Record<VocabItem['illustrationType'], React.ReactNode> = {
    masjid: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#E5F1EC] to-[#F7EEDC]">
        <rect y="102" width="220" height="28" fill="#E3CEAA" />
        <path d="M70 102V64C70 42 150 42 150 64V102H70Z" fill="#FAF6EB" stroke="#C5A978" strokeWidth="2" />
        <path d="M88 52C88 30 132 30 132 52H88Z" fill="#0E6B47" />
        <rect x="44" y="34" width="14" height="68" fill="#F3EAD8" stroke="#C5A978" strokeWidth="1.5" />
        <rect x="162" y="34" width="14" height="68" fill="#F3EAD8" stroke="#C5A978" strokeWidth="1.5" />
        <path d="M100 102V78C100 70 120 70 120 78V102H100Z" fill="#0E6B47" />
      </svg>
    ),
    home: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#E8F4F8] to-[#F9F2E4]">
        <rect y="102" width="220" height="28" fill="#DCE6D5" />
        <path d="M55 64L110 26L165 64V104H55V64Z" fill="#FFFDF7" stroke="#C5A978" strokeWidth="2" />
        <path d="M46 67L110 22L174 67" stroke="#0E6B47" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="97" y="72" width="26" height="32" rx="4" fill="#D89B38" />
        <rect x="69" y="70" width="18" height="18" rx="3" fill="#BBDCE8" />
        <rect x="133" y="70" width="18" height="18" rx="3" fill="#BBDCE8" />
      </svg>
    ),
    book: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#F4F0E4] to-[#EAE3CF]">
        <path d="M40 34C68 28 96 34 110 44C124 34 152 28 180 34V98C152 92 124 96 110 106C96 96 68 92 40 98V34Z" fill="#FFFFFF" stroke="#0E6B47" strokeWidth="2.5" />
        <line x1="110" y1="44" x2="110" y2="106" stroke="#D89B38" strokeWidth="2.5" />
        <line x1="56" y1="54" x2="94" y2="57" stroke="#CBD5D0" strokeWidth="3" strokeLinecap="round" />
        <line x1="56" y1="68" x2="94" y2="71" stroke="#CBD5D0" strokeWidth="3" strokeLinecap="round" />
        <line x1="126" y1="57" x2="164" y2="54" stroke="#CBD5D0" strokeWidth="3" strokeLinecap="round" />
        <line x1="126" y1="71" x2="164" y2="68" stroke="#CBD5D0" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
    pen: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#EEF4F8] to-[#F7F3E6]">
        <g transform="rotate(-30 110 65)">
          <rect x="55" y="54" width="102" height="22" rx="4" fill="#0E6B47" />
          <polygon points="157,54 178,65 157,76" fill="#F3E0B8" />
          <polygon points="171,61 178,65 171,69" fill="#172822" />
          <rect x="44" y="54" width="12" height="22" rx="3" fill="#D89B38" />
        </g>
        <path d="M44 102Q110 88 176 102" stroke="#D89B38" strokeWidth="2.5" strokeDasharray="5 5" fill="none" />
      </svg>
    ),
    water: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#E6F4FA] to-[#D2EBF6]">
        <path d="M110 24C110 24 78 62 78 82C78 99.6 92.4 114 110 114C127.6 114 142 99.6 142 82C142 62 110 24 110 24Z" fill="#2A93C9" />
        <path d="M98 76C96 86 101 96 110 99" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
      </svg>
    ),
    sun: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#FFF4D6] to-[#FBE2A4]">
        <circle cx="110" cy="65" r="28" fill="#E39D28" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="110"
            y1="20"
            x2="110"
            y2="30"
            stroke="#E39D28"
            strokeWidth="4"
            strokeLinecap="round"
            transform={`rotate(${deg} 110 65)`}
          />
        ))}
      </svg>
    ),
    moon: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#17362D] to-[#245345]">
        <path d="M126 32C102 34 86 54 90 77C94 98 116 110 138 102C120 100 108 86 108 66C108 50 115 39 126 32Z" fill="#F2C867" />
        <circle cx="152" cy="44" r="3" fill="#F2C867" />
        <circle cx="72" cy="48" r="2.2" fill="#F2C867" opacity="0.8" />
        <circle cx="162" cy="84" r="2.2" fill="#F2C867" opacity="0.7" />
      </svg>
    ),
    road: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#E6F1EC] to-[#D8E8D6]">
        <polygon points="88,28 132,28 178,130 42,130" fill="#465951" />
        <line x1="110" y1="36" x2="110" y2="122" stroke="#F7E3A8" strokeWidth="4" strokeDasharray="10 10" />
      </svg>
    ),
    door: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#F5EFE2] to-[#EAE0CA]">
        <path d="M76 116V48C76 28 144 28 144 48V116H76Z" fill="#0E6B47" stroke="#C5A978" strokeWidth="4" />
        <circle cx="132" cy="78" r="4" fill="#D89B38" />
      </svg>
    ),
    clock: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#EDF3F0] to-[#F7F3E6]">
        <circle cx="110" cy="65" r="42" fill="#FFFFFF" stroke="#0E6B47" strokeWidth="4" />
        <line x1="110" y1="65" x2="110" y2="38" stroke="#172822" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="110" y1="65" x2="132" y2="65" stroke="#D89B38" strokeWidth="3" strokeLinecap="round" />
        <circle cx="110" cy="65" r="4" fill="#0E6B47" />
      </svg>
    ),
    family: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#FAF1DF] to-[#F2E5C9]">
        <circle cx="80" cy="50" r="14" fill="#0E6B47" />
        <path d="M58 98C58 80 102 80 102 98" fill="#0E6B47" />
        <circle cx="140" cy="52" r="13" fill="#D89B38" />
        <path d="M120 98C120 82 160 82 160 98" fill="#D89B38" />
        <circle cx="110" cy="68" r="10" fill="#2A7A58" />
        <path d="M94 102C94 90 126 90 126 102" fill="#2A7A58" />
      </svg>
    ),
    school: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#E5F0FA] to-[#F4F0E4]">
        <rect x="46" y="48" width="128" height="62" rx="4" fill="#FFFFFF" stroke="#5A83B5" strokeWidth="2" />
        <polygon points="38,52 110,20 182,52" fill="#0E6B47" />
        <rect x="96" y="76" width="28" height="34" fill="#D89B38" />
        <rect x="60" y="64" width="22" height="18" rx="2" fill="#BBD8F2" />
        <rect x="138" y="64" width="22" height="18" rx="2" fill="#BBD8F2" />
      </svg>
    ),
    food: (
      <svg viewBox="0 0 220 130" className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-b from-[#FDF2DE] to-[#F6E2BE]">
        <ellipse cx="110" cy="86" rx="58" ry="18" fill="#FFFFFF" stroke="#D89B38" strokeWidth="2.5" />
        <ellipse cx="94" cy="76" rx="18" ry="12" fill="#C97F36" />
        <ellipse cx="126" cy="78" rx="16" ry="11" fill="#8C4E22" />
        <circle cx="110" cy="66" r="10" fill="#0E6B47" />
      </svg>
    ),
  };

  return sceneMap[item.illustrationType] ?? sceneMap.book;
};
