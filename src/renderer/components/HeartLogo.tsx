import React from 'react';
import logoUrl from '../assets/logo.png';

interface HeartLogoProps {
  className?: string;
  size?: number;
}

export const HeartLogo: React.FC<HeartLogoProps> = ({ className = 'w-7 h-7', size }) => {
  return (
    <img
      src={logoUrl}
      alt="Luv-Neo Heart"
      style={size ? { width: size, height: size } : undefined}
      className={`object-contain select-none pointer-events-none drop-shadow-sm ${className}`}
      draggable={false}
    />
  );
};

export default HeartLogo;
