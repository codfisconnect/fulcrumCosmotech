// Multi-brand catalogue structure: Brand -> Series/Category -> Products.
// Fallback brands used until /api/brands responds (or if it is unreachable);
// the backend is the source of truth and admin can add more brands there.
export const REAL_BRANDS = [
  {
    id: 'brand-xpro-drs',
    slug: 'xpro-drs',
    name: 'XPRO-DRS',
    tagline: 'Professional Chemical Formulations',
    audience: 'PROFESSIONAL',
    theme: { primary: '#111111', accent: '#D90429' },
    logoText: 'XPRO-DRS',
    logoUrl: '',
    wordmark: { style: 'xpro-drs', subtext: 'DERMAL REJUVENATION SYSTEM' },
    sortOrder: 10,
    isActive: true,
  },
  {
    id: 'brand-fulcrum',
    slug: 'fulcrum',
    name: 'Fulcrum',
    tagline: 'Premium Skincare',
    audience: 'PERSONAL',
    theme: { primary: '#0B4DA2', accent: '#F36F21' },
    logoText: 'Fulcrum',
    logoUrl: '',
    wordmark: { style: 'text', subtext: 'PREMIUM SKINCARE' },
    sortOrder: 20,
    isActive: true,
  },
];

export const REAL_CATEGORIES = [
  { id: 'cat-facial-serum', slug: 'facial-serum', name: 'FACIAL SERUM', brandId: 'brand-fulcrum', sortOrder: 10, isActive: true },
  { id: 'cat-brightening-serum', slug: 'brightening-serum', name: 'BRIGHTENING SERUM', brandId: 'brand-fulcrum', sortOrder: 20, isActive: true },
  { id: 'cat-renewal-cream', slug: 'renewal-cream', name: 'RENEWAL CREAM', brandId: 'brand-fulcrum', sortOrder: 30, isActive: true },
  { id: 'cat-xpro-ga', slug: 'xpro-ga', name: 'GA', brandId: 'brand-xpro-drs', sortOrder: 50, isActive: true },
  { id: 'cat-xpro-tca', slug: 'xpro-tca', name: 'TCA', brandId: 'brand-xpro-drs', sortOrder: 60, isActive: true },
  { id: 'cat-xpro-saly-mandi', slug: 'xpro-saly-mandi', name: 'SALY & MANDI', brandId: 'brand-xpro-drs', sortOrder: 70, isActive: true },
  { id: 'cat-xpro-combo', slug: 'xpro-combo', name: 'COMBO', brandId: 'brand-xpro-drs', sortOrder: 80, isActive: true },
  { id: 'cat-xpro-tca-complex', slug: 'xpro-tca-complex', name: 'TCA COMPLEX', brandId: 'brand-xpro-drs', sortOrder: 90, isActive: true },
];

// Series accent colours keyed by category name (packaging colours).
export const SERIES_ACCENTS = {
  GA: '#D90429',
  TCA: '#009444',
  'SALY & MANDI': '#C4005A',
  COMBO: '#1B6FA8',
  'TCA COMPLEX': '#F26522',
};

export const brandForAudience = (brands, audience) =>
  (brands || []).filter((b) => b.isActive !== false && (b.audience === audience || b.audience === 'BOTH'));
