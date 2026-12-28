import React from 'react';
import otgLogoImg from '../assets/otg_logo.png';

interface BrandMarkProps {
  className?: string;
  size?: 'sm' | 'md';
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = '',
  size = 'md',
}) => {
  const heightClass = size === 'sm' ? 'h-9 sm:h-10' : 'h-10 sm:h-11';
  return (
    <span className={`inline-flex items-center whitespace-nowrap shrink-0 select-none ${className}`}>
      <img
        src={otgLogoImg}
        alt="ON THE GO"
        draggable={false}
        className={`${heightClass} w-auto object-contain block`}
      />
    </span>
  );
};
