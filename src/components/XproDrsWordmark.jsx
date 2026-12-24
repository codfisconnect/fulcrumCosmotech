import React from 'react';

// XPRO-DRS wordmark recreated as styled text (red X + black italic
// PRO-DRS, as on the packaging) for the professional range header.
export const XproDrsWordmark = ({ size = 40 }) => (
  <span
    role="img"
    aria-label="XPRO-DRS Dermal Rejuvenation System"
    style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1 }}
  >
    <span
      style={{
        fontSize: size, fontWeight: 900, fontStyle: 'italic',
        letterSpacing: '-0.02em', color: '#111111', whiteSpace: 'nowrap',
      }}
    >
      <span style={{ color: '#D90429' }}>X</span>PRO-DRS
      <sup style={{ fontSize: size * 0.32, fontWeight: 700, marginLeft: 2 }}>™</sup>
    </span>
    <span
      style={{
        marginTop: size * 0.14, fontSize: Math.max(9, size * 0.26),
        fontWeight: 700, letterSpacing: '0.32em', color: '#444444',
        whiteSpace: 'nowrap', textIndent: '0.32em',
      }}
    >
      DERMAL REJUVENATION SYSTEM
    </span>
    <span
      aria-hidden="true"
      style={{
        marginTop: size * 0.2, height: 3, width: '72%', borderRadius: 999,
        background: 'linear-gradient(90deg, transparent, #D90429, transparent)',
      }}
    />
  </span>
);
