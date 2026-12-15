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
  const svgCls =
    size === 'sm' ? 'w-7 h-7 sm:w-[30px] sm:h-[30px]' : 'w-8 h-8 sm:w-10 sm:h-10';
  const textColor = theme === 'dark' ? 'text-[#EDEDED]' : 'text-[#171717]';

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 leading-none select-none">
      {/* Real Battery Mark (no outer box) */}
      <svg
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${svgCls} shrink-0 block`}
      >
        {/* Positive Battery Terminal Cap */}
        <rect
          x="10.5"
          y="2"
          width="7"
          height="3"
          rx="1.2"
          fill={theme === 'dark' ? '#A3E635' : '#0F3D2E'}
        />
        {/* Battery Body */}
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
        {/* Charge Bars */}
        <rect x="8.5" y="18.5" width="11" height="4.5" rx="1" fill="#A3E635" />
        <rect x="8.5" y="13" width="11" height="4" rx="1" fill="#A3E635" fillOpacity="0.85" />
        {/* Energy Bolt */}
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
