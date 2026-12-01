import React, { useState } from 'react';

interface InitialsAvatarProps {
  firstName: string;
  lastInitial?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  bgColor?: string;
  avatarUrl?: string;
  className?: string;
}

interface PersonaVisualSpec {
  photoUrl: string;
  gender: 'male' | 'female';
  bg: string;
  skin: string;
  hair: string;
  shirt: string;
  glasses?: boolean;
  beard?: boolean;
}

const PERSONA_SPECS: Record<string, PersonaVisualSpec> = {
  arjun: {
    photoUrl: 'https://randomuser.me/api/portraits/men/32.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#D99B72',
    hair: '#1C1B18',
    shirt: '#5B4BDB',
    beard: true,
  },
  vikram: {
    photoUrl: 'https://randomuser.me/api/portraits/men/45.jpg',
    gender: 'male',
    bg: '#F7F6FB',
    skin: '#D1946A',
    hair: '#181818',
    shirt: '#3D348B',
    glasses: true,
  },
  sarah: {
    photoUrl: 'https://randomuser.me/api/portraits/women/44.jpg',
    gender: 'female',
    bg: '#EEEBFC',
    skin: '#F2C2A5',
    hair: '#5A3825',
    shirt: '#16141F',
  },
  dev: {
    photoUrl: 'https://randomuser.me/api/portraits/men/67.jpg',
    gender: 'male',
    bg: '#F7F6FB',
    skin: '#C98A63',
    hair: '#1A1A1A',
    shirt: '#5B4BDB',
  },
  marcus: {
    photoUrl: 'https://randomuser.me/api/portraits/men/22.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#8D5524',
    hair: '#141414',
    shirt: '#262142',
    beard: true,
  },
  ananya: {
    photoUrl: 'https://randomuser.me/api/portraits/women/68.jpg',
    gender: 'female',
    bg: '#EEEBFC',
    skin: '#D99B72',
    hair: '#1A1817',
    shirt: '#5B4BDB',
  },
  elena: {
    photoUrl: 'https://randomuser.me/api/portraits/women/33.jpg',
    gender: 'female',
    bg: '#F7F6FB',
    skin: '#F3C6AA',
    hair: '#3A2314',
    shirt: '#3D348B',
  },
  karthik: {
    photoUrl: 'https://randomuser.me/api/portraits/men/75.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#C6865E',
    hair: '#141414',
    shirt: '#16141F',
    glasses: true,
  },
  meera: {
    photoUrl: 'https://randomuser.me/api/portraits/women/65.jpg',
    gender: 'female',
    bg: '#F7F6FB',
    skin: '#D69A72',
    hair: '#1C1A17',
    shirt: '#5B4BDB',
  },
  tobias: {
    photoUrl: 'https://randomuser.me/api/portraits/men/52.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#F0C0A3',
    hair: '#6B4423',
    shirt: '#16141F',
    glasses: true,
  },
  rachel: {
    photoUrl: 'https://randomuser.me/api/portraits/women/26.jpg',
    gender: 'female',
    bg: '#F7F6FB',
    skin: '#F1C2A6',
    hair: '#7A4228',
    shirt: '#5B4BDB',
  },
  omar: {
    photoUrl: 'https://randomuser.me/api/portraits/men/36.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#D79A73',
    hair: '#1A1816',
    shirt: '#262142',
    beard: true,
  },
  neha: {
    photoUrl: 'https://randomuser.me/api/portraits/women/49.jpg',
    gender: 'female',
    bg: '#F7F6FB',
    skin: '#D89B74',
    hair: '#1A1817',
    shirt: '#5B4BDB',
  },
  bharat: {
    photoUrl: 'https://randomuser.me/api/portraits/men/29.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#D5986F',
    hair: '#161616',
    shirt: '#5B4BDB',
  },
  nandini: {
    photoUrl: 'https://randomuser.me/api/portraits/women/24.jpg',
    gender: 'female',
    bg: '#EEEBFC',
    skin: '#D89B74',
    hair: '#1A1817',
    shirt: '#5B4BDB',
  },
  advika: {
    photoUrl: 'https://randomuser.me/api/portraits/women/31.jpg',
    gender: 'female',
    bg: '#EEEBFC',
    skin: '#D89B74',
    hair: '#1A1817',
    shirt: '#262142',
  },
  sameer: {
    photoUrl: 'https://randomuser.me/api/portraits/men/39.jpg',
    gender: 'male',
    bg: '#F7F6FB',
    skin: '#D1946A',
    hair: '#181818',
    shirt: '#16141F',
    glasses: true,
  },
  tara: {
    photoUrl: 'https://randomuser.me/api/portraits/women/51.jpg',
    gender: 'female',
    bg: '#EEEBFC',
    skin: '#D69A72',
    hair: '#1C1A17',
    shirt: '#5B4BDB',
  },
  rohan: {
    photoUrl: 'https://randomuser.me/api/portraits/men/21.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#D5986F',
    hair: '#161616',
    shirt: '#16141F',
  },
  kavya: {
    photoUrl: 'https://randomuser.me/api/portraits/women/39.jpg',
    gender: 'female',
    bg: '#F7F6FB',
    skin: '#D89B74',
    hair: '#1A1817',
    shirt: '#5B4BDB',
  },
  siddharth: {
    photoUrl: 'https://randomuser.me/api/portraits/men/61.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#C98A63',
    hair: '#1A1A1A',
    shirt: '#262142',
  },
  deepa: {
    photoUrl: 'https://randomuser.me/api/portraits/women/47.jpg',
    gender: 'female',
    bg: '#F7F6FB',
    skin: '#D69870',
    hair: '#1B1918',
    shirt: '#5B4BDB',
  },
  pranav: {
    photoUrl: 'https://randomuser.me/api/portraits/men/53.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#D3956C',
    hair: '#181715',
    shirt: '#16141F',
  },
  ritika: {
    photoUrl: 'https://randomuser.me/api/portraits/women/22.jpg',
    gender: 'female',
    bg: '#EEEBFC',
    skin: '#D89A72',
    hair: '#181615',
    shirt: '#3D348B',
  },
  harish: {
    photoUrl: 'https://randomuser.me/api/portraits/men/71.jpg',
    gender: 'male',
    bg: '#F7F6FB',
    skin: '#C6865E',
    hair: '#141414',
    shirt: '#5B4BDB',
  },
  sneha: {
    photoUrl: 'https://randomuser.me/api/portraits/women/58.jpg',
    gender: 'female',
    bg: '#EEEBFC',
    skin: '#DC9E76',
    hair: '#1B1917',
    shirt: '#262142',
  },
  nikhil: {
    photoUrl: 'https://randomuser.me/api/portraits/men/19.jpg',
    gender: 'male',
    bg: '#F7F6FB',
    skin: '#D1936B',
    hair: '#161616',
    shirt: '#16141F',
  },
  varun: {
    photoUrl: 'https://randomuser.me/api/portraits/men/55.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#D4966D',
    hair: '#1A1A1A',
    shirt: '#5B4BDB',
  },
  jatin: {
    photoUrl: 'https://randomuser.me/api/portraits/men/18.jpg',
    gender: 'male',
    bg: '#F7F6FB',
    skin: '#D1936B',
    hair: '#161616',
    shirt: '#16141F',
  },
  astha: {
    photoUrl: 'https://randomuser.me/api/portraits/women/28.jpg',
    gender: 'female',
    bg: '#EEEBFC',
    skin: '#DC9E76',
    hair: '#1B1917',
    shirt: '#5B4BDB',
  },
};

const FALLBACK_SPECS: PersonaVisualSpec[] = [
  {
    photoUrl: 'https://randomuser.me/api/portraits/men/34.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#D5986F',
    hair: '#1A1A1A',
    shirt: '#5B4BDB',
  },
  {
    photoUrl: 'https://randomuser.me/api/portraits/women/42.jpg',
    gender: 'female',
    bg: '#F7F6FB',
    skin: '#E5AE8C',
    hair: '#2B1D14',
    shirt: '#262142',
  },
  {
    photoUrl: 'https://randomuser.me/api/portraits/men/48.jpg',
    gender: 'male',
    bg: '#EEEBFC',
    skin: '#CFA68A',
    hair: '#221A15',
    shirt: '#16141F',
    glasses: true,
  },
  {
    photoUrl: 'https://randomuser.me/api/portraits/women/57.jpg',
    gender: 'female',
    bg: '#F7F6FB',
    skin: '#D89B74',
    hair: '#181615',
    shirt: '#5B4BDB',
  },
];

function resolvePersonaSpec(firstName: string, explicitUrl?: string): PersonaVisualSpec {
  const normalized = (firstName || '').trim().toLowerCase().split(/\s+/)[0] || 'user';
  if (PERSONA_SPECS[normalized]) {
    return explicitUrl
      ? { ...PERSONA_SPECS[normalized], photoUrl: explicitUrl }
      : PERSONA_SPECS[normalized];
  }
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) % FALLBACK_SPECS.length;
  }
  const spec = FALLBACK_SPECS[Math.abs(hash) % FALLBACK_SPECS.length];
  return explicitUrl ? { ...spec, photoUrl: explicitUrl } : spec;
}

export const InitialsAvatar: React.FC<InitialsAvatarProps> = ({
  firstName,
  lastInitial,
  size = 'md',
  bgColor,
  avatarUrl,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base font-medium',
    xl: 'w-16 h-16 text-[20px] font-medium',
  }[size];

  const spec = resolvePersonaSpec(firstName, avatarUrl);
  const background = bgColor && !bgColor.startsWith('#102A') && !bgColor.startsWith('#2F7D') ? bgColor : spec.bg;

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 select-none overflow-hidden border border-border ${sizeClasses} ${className}`}
      style={{ backgroundColor: background }}
      aria-label={`${firstName} ${lastInitial || ''}`.trim()}
      title={`${firstName} ${lastInitial || ''}`.trim()}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
        <rect width="100" height="100" fill={background} />
        <path d="M16 100 C16 74, 84 74, 84 100 Z" fill={spec.shirt} />
        <polygon points="42,78 58,78 50,92" fill="#FFFFFF" opacity="0.9" />
        <rect x="43" y="60" width="14" height="18" rx="5" fill={spec.skin} />
        {spec.gender === 'female' && (
          <path
            d="M24 44 C22 65, 28 76, 35 76 L65 76 C72 76, 78 65, 76 44 Z"
            fill={spec.hair}
          />
        )}
        <circle cx="29" cy="48" r="5" fill={spec.skin} />
        <circle cx="71" cy="48" r="5" fill={spec.skin} />
        <ellipse cx="50" cy="46" rx="21" ry="24" fill={spec.skin} />
        {spec.gender === 'female' ? (
          <path
            d="M28 44 C28 22, 72 22, 72 44 C66 32, 52 29, 38 35 C33 37, 30 41, 28 44 Z"
            fill={spec.hair}
          />
        ) : (
          <path
            d="M29 41 C28 21, 72 21, 71 41 C67 31, 33 31, 29 41 Z"
            fill={spec.hair}
          />
        )}
        <circle cx="42" cy="46" r="2.3" fill="#16141F" />
        <circle cx="58" cy="46" r="2.3" fill="#16141F" />
        <path
          d="M37 41 Q42 39 46 41"
          stroke={spec.hair}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M54 41 Q58 39 63 41"
          stroke={spec.hair}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        {spec.glasses && (
          <g stroke="#16141F" strokeWidth="1.8" fill="none">
            <rect x="35" y="42" width="13" height="9" rx="2.5" />
            <rect x="52" y="42" width="13" height="9" rx="2.5" />
            <line x1="48" y1="46" x2="52" y2="46" />
          </g>
        )}
        {spec.beard && (
          <path
            d="M31 52 C33 67, 67 67, 69 52 C65 61, 35 61, 31 52 Z"
            fill={spec.hair}
            opacity="0.75"
          />
        )}
        <path
          d="M43 56 Q50 62 57 56"
          stroke="#6E3B28"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>

      {!imgFailed && spec.photoUrl && (
        <img
          src={spec.photoUrl}
          alt={`${firstName} ${lastInitial || ''}`.trim()}
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
        />
      )}
    </div>
  );
};
