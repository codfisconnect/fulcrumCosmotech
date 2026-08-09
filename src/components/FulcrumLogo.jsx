import React from 'react';

export const FulcrumLogo = ({ height = 54, variant = 'light', showSubtext = true }) => {
  const isDarkBg = variant === 'dark';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer', userSelect: 'none' }}>
      <svg
        viewBox="0 0 320 190"
        style={{ height: `${height}px`, width: 'auto', display: 'block' }}
      >
        <defs>
          <linearGradient id="logo-orange-grad-v2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FF5500"/>
            <stop offset="100%" stop-color="#F36F21"/>
          </linearGradient>
        </defs>

        {/* Top Graphic Emblem */}
        <g>
          {/* Top Grey Arc */}
          <path 
            d="M 40 52 Q 130 -2 215 106" 
            fill="none" 
            stroke={isDarkBg ? "#94A3B8" : "#708090"} 
            strokeWidth="4" 
            strokeLinecap="round" 
          />

          {/* Blue Pyramid Base */}
          <polygon 
            points="160,20 70,105 250,105" 
            fill={isDarkBg ? "#3B82F6" : "#0052CC"} 
          />

          {/* Orange Dynamic Leaping Swoosh */}
          <path 
            d="M 55 80 Q 110 108 190 55 Q 202 38 212 20 C 185 45 125 84 55 80 Z" 
            fill="url(#logo-orange-grad-v2)" 
          />

          {/* Orange Figure Head */}
          <circle cx="196" cy="20" r="9" fill="#F36F21" />

          {/* Registered Trademark Mark ® */}
          <text 
            x="222" 
            y="22" 
            fill={isDarkBg ? "#CBD5E1" : "#1E293B"} 
            fontSize="12" 
            fontFamily="sans-serif"
            fontWeight="bold"
          >
            ®
          </text>
        </g>

        {/* Logotype Text Group - Positioned safely below the emblem */}
        <g transform="translate(160, 152)" textAnchor="middle">
          {/* Main "fulcrum" Brand Name */}
          <text y="0" fontSize="36" fontWeight="bold" fontFamily="Georgia, 'Times New Roman', serif">
            <tspan fill={isDarkBg ? "#60A5FA" : "#0052CC"}>ful</tspan>
            <tspan fill={isDarkBg ? "#FFFFFF" : "#0F172A"}>crum</tspan>
          </text>
          
          {/* Subtitle "FULCRUM COSMOTECH" */}
          {showSubtext && (
            <text 
              y="22" 
              fontSize="9" 
              fontWeight="700" 
              letterSpacing="0.32em" 
              fill={isDarkBg ? "#94A3B8" : "#1E293B"} 
              fontFamily="'Plus Jakarta Sans', -apple-system, sans-serif"
            >
              FULCRUM COSMOTECH
            </text>
          )}
        </g>
      </svg>
    </div>
  );
};
