import React from 'react';
import { ArrowRight } from 'lucide-react';
import { whatsappQuoteUrl } from '../lib/whatsapp';

// Professional products are not sold on the website: ordering happens
// directly with the client's team, where genuine doctors are verified.
export const WhatsAppQuoteButton = ({ product, label = 'Order Now', style, className, sizeMl, quantity }) => {
  // XPRO-DRS professional range carries its red/black brand accent;
  // other professional items keep the dark leaf-green button.
  const isXpro = product?.brand === 'XPRO-DRS' || String(product?.id || '').startsWith('xpro-');
  return (
  <a
    href={whatsappQuoteUrl(product, { sizeMl, quantity })}
    target="_blank"
    rel="noopener noreferrer"
    className={className}
    onClick={(e) => e.stopPropagation()}
    aria-label={`${label}${product?.name ? ` for ${product.name}` : ''}`}
    style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7,
      background: isXpro ? 'linear-gradient(135deg, #D90429 0%, #8F021C 100%)' : 'linear-gradient(135deg, #1E6B34 0%, #144D24 100%)', color: '#FFFFFF', fontWeight: 800, textDecoration: 'none',
      borderRadius: 999, minHeight: 44, padding: '0.65rem 1rem', fontSize: '0.85rem',
      lineHeight: 1.15, textAlign: 'center', boxSizing: 'border-box',
      boxShadow: isXpro ? '0 5px 14px rgba(143,2,28,0.30)' : '0 5px 14px rgba(20,77,36,0.28)',
      ...style,
    }}
  >
    <span>{label}</span>
    <ArrowRight size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
  </a>
);
};
