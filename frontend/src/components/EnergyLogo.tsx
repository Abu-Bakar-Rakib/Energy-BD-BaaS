import React from 'react';

interface EnergyLogoProps {
  theme?: 'light' | 'dark';
  showText?: boolean;
  size?: 'sm' | 'md';
}

export const EnergyLogo: React.FC<EnergyLogoProps> = ({
  theme = 'light',
  showText = true,
  size = 'md',
}) => {
  /* Tight viewBox flush with the painted battery edge so header aligns with page content */
  const svgCls =
    size === 'sm' ? 'w-5 h-7 sm:w-[22px] sm:h-[30px]' : 'w-6 h-8 sm:w-[26px] sm:h-9';
  const textColor = theme === 'dark' ? 'text-[#EDEDED]' : 'text-[#171717]';

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 leading-none select-none">
      <svg
        viewBox="5.25 1.5 17.5 25.5"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${svgCls} shrink-0 block`}
      >
        <rect
          x="10.5"
          y="2"
          width="7"
          height="3"
          rx="1.2"
          fill={theme === 'dark' ? '#A3E635' : '#0F3D2E'}
        />
        <rect
          x="6"
          y="5"
          width="16"
          height="21"
          rx="3"
          fill="#0F3D2E"
          stroke={theme === 'dark' ? '#A3E635' : '#08241B'}
          strokeWidth="1.5"
        />
        <rect x="8.5" y="18.5" width="11" height="4.5" rx="1" fill="#A3E635" />
        <rect x="8.5" y="13" width="11" height="4" rx="1" fill="#A3E635" fillOpacity="0.85" />
        <path
          d="M14.8 7.2L11.6 11.4H14L13.2 14.5L16.4 10.3H14L14.8 7.2Z"
          fill="#FFFFFF"
        />
      </svg>

      {showText && (
        <span
          className={`font-semibold tracking-tight leading-none ${
            size === 'sm' ? 'text-[17px] sm:text-[19px]' : 'text-[20px] sm:text-[24px]'
          } ${textColor}`}
        >
          Energy <span className={theme === 'dark' ? 'text-[#A3E635]' : 'text-[#0F3D2E]'}>BD</span>
        </span>
      )}
    </span>
  );
};
