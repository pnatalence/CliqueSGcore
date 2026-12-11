import React from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Símbolo vetorial oficial SVG monocromático/tonal do Clique SG (PN Clique).
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ size = 32, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="36" height="36" rx="10" fill="#0B57D0" />
    <path
      d="M11 13.5C11 11.8431 12.3431 10.5 14 10.5H19.5V14.5H15V21.5H19.5V25.5H14C12.3431 25.5 11 24.1569 11 22.5V13.5Z"
      fill="#FFFFFF"
    />
    <rect x="21" y="10.5" width="4.5" height="6.5" rx="2" fill="#C2E7FF" />
    <rect x="21" y="19" width="4.5" height="6.5" rx="2" fill="#FFFFFF" />
  </svg>
);
