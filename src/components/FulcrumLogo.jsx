import React from 'react';
import fulcrumLogo from '../assets/fulcrum-logo.png';

/**
 * Official Fulcrum brand logo, supplied by the brand owner and used
 * exactly as-is (only the empty white border of the source image was
 * trimmed; the mark, wordmark, colours and ISO subtext are unaltered).
 *
 * variant="dark" is for dark backgrounds (footer): the exact logo is
 * presented on a clean white plate so its colours stay unchanged —
 * it is never inverted or recoloured.
 */
export const FulcrumLogo = ({ height = 54, variant = 'light' }) => {
  const img = (
    <img
      src={fulcrumLogo}
      alt="Fulcrum — ISO 9001 & 2008 / 13485:2003 Certified Company"
      style={{
        height: `${height}px`,
        width: 'auto',
        display: 'block',
        userSelect: 'none',
      }}
      draggable={false}
    />
  );

  if (variant === 'dark') {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          padding: '0.55rem 0.8rem',
          cursor: 'pointer',
          userSelect: 'none',
          lineHeight: 0,
        }}
      >
        {img}
      </span>
    );
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        cursor: 'pointer',
        userSelect: 'none',
        lineHeight: 0,
      }}
    >
      {img}
    </span>
  );
};
