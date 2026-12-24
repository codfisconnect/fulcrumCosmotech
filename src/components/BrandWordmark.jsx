import React from 'react';
import { XproDrsWordmark } from './XproDrsWordmark';

// Generic brand wordmark: XPRO-DRS keeps its packaging wordmark; any
// future brand gets a clean text wordmark in its theme colours.
export const BrandWordmark = ({ brand, size = 40 }) => {
  if (!brand) return null;
  if (brand.logoUrl) {
    return (
      <img
        src={brand.logoUrl}
        alt={brand.name}
        style={{ height: size * 1.35, maxWidth: 'min(320px, 82vw)', objectFit: 'contain', display: 'block', margin: '0 auto' }}
      />
    );
  }
  if (brand.wordmark?.style === 'xpro-drs' || brand.slug === 'xpro-drs') {
    return <XproDrsWordmark size={size} />;
  }
  const primary = brand.theme?.primary || '#111111';
  const accent = brand.theme?.accent || '#D90429';
  const subtext = brand.wordmark?.subtext || brand.tagline || '';
  return (
    <span
      role="img"
      aria-label={brand.name}
      style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}
    >
      <span style={{ fontSize: size, fontWeight: 900, letterSpacing: '-0.01em', color: primary, whiteSpace: 'nowrap' }}>
        {brand.logoText || brand.name}
      </span>
      {subtext && (
        <span
          style={{
            marginTop: size * 0.14, fontSize: Math.max(9, size * 0.26),
            fontWeight: 700, letterSpacing: '0.28em', color: '#555555',
            whiteSpace: 'nowrap', textIndent: '0.28em', textTransform: 'uppercase',
          }}
        >
          {subtext}
        </span>
      )}
      <span
        aria-hidden="true"
        style={{
          marginTop: size * 0.2, height: 3, width: '72%', borderRadius: 999,
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
        }}
      />
    </span>
  );
};
