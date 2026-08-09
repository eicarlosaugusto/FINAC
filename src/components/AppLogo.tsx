import React from 'react';

interface AppLogoProps {
  className?: string;
  size?: number;
}

export const AppLogo: React.FC<AppLogoProps> = ({ className = "w-10 h-10", size = 40 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      id="app-icon-proto"
    >
      <defs>
        <linearGradient id="protoGrad" x1="10%" y1="80%" x2="90%" y2="10%">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="45%" stopColor="#84CC16" />
          <stop offset="100%" stopColor="#EAB308" />
        </linearGradient>
      </defs>
      
      {/* Circle with Protocolo gradient */}
      <circle cx="50" cy="50" r="42" fill="url(#protoGrad)" />
      
      {/* Slanted capsule line representing the Protocol slash */}
      <rect
        x="18"
        y="46"
        width="64"
        height="8"
        rx="4"
        fill="#020617"
        transform="rotate(-28 50 50)"
      />
    </svg>
  );
};
