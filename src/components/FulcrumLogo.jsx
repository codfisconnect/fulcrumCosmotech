import React from 'react';
import logoHeader from '../assets/fulcrum-logo-3d-header.png';
import logoFull from '../assets/fulcrum-logo-3d.png';
import './FulcrumLogo.css';

/**
 * 3D Fulcrum logo supplied by Salman (2 Jan 2027), used throughout.
 * Background removed to transparency so the logo merges directly with
 * the page background — no box/plate. White letters sit on dark navy
 * header/footer surfaces. variant="full" includes the REDISCOVER YOU
 * tagline (footer/large); default is mark + wordmark (header).
 *
 * Sparkle: every 5 seconds a star travels the orange curve from the
 * left tip to the top-right tip, then sparkles burst and fade.
 */
export const FulcrumLogo = ({ height = 56, variant = 'header' }) => {
  const full = variant === 'full' || variant === 'dark';
  return (
    <span
      className="fulcrum-logo-3d"
      style={{ height: `${height}px` }}
      role="img"
      aria-label="Fulcrum — Rediscover You"
    >
      <img src={full ? logoFull : logoHeader} alt="" aria-hidden="true" draggable={false} />
      <svg
        className="fulcrum-logo-sparkles"
        viewBox={full ? '0 0 906 672' : '0 0 906 632'}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id="fulcrum-star-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF7D6" stopOpacity="1" />
            <stop offset="45%" stopColor="#FFC53D" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#F36F21" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="fulcrum-logo-star">
          <circle r="86" fill="url(#fulcrum-star-glow)" />
          <path d="M0,-62 L15,-15 L62,0 L15,15 L0,62 L-15,15 L-62,0 L-15,-15 Z" fill="#FFF3C4" />
          <circle r="12" fill="#FFFFFF" />
          <animateMotion
            dur="5s"
            repeatCount="indefinite"
            path="M62,282 C240,398 540,372 838,34"
            keyPoints="0;1;1"
            keyTimes="0;0.55;1"
            calcMode="linear"
          />
        </g>
        <g transform="translate(838,34)"><g className="fulcrum-logo-burst">
          <circle r="105" fill="url(#fulcrum-star-glow)" />
          <path d="M0,-92 L20,-20 L92,0 L20,20 L0,92 L-20,20 L-92,0 L-20,-20 Z" fill="#FFF3C4" />
          <g fill="#FFD166">
            <circle cx="-52" cy="-26" r="6" />
            <circle cx="46" cy="-34" r="5" />
            <circle cx="58" cy="22" r="6" />
            <circle cx="-44" cy="34" r="5" />
            <circle cx="6" cy="-62" r="5" />
          </g>
        </g></g>
      </svg>
    </span>
  );
};
