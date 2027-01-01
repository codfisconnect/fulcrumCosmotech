// Size + bundle pricing rules (Salman, 1 Jan 2027).
// Personal and professional products both come in 15 / 30 / 50 mL.
// The product's stored price is the 50 mL price; 30 mL = 75% and
// 15 mL = 50% of it, rounded to the nearest rupee. Admin edits the
// base (50 mL) price and the other sizes derive from it.
// Bundle offer (personal cart): 2 items = 5% off, 3 or more = 10% off,
// counted on total quantity of personal items.
// NOTE: api/index.js carries the same rules server-side (authoritative);
// keep the two in sync.

export const SIZE_OPTIONS_ML = [15, 30, 50];
export const DEFAULT_SIZE_ML = 50;

const SIZE_PRICE_FACTOR = { 15: 0.5, 30: 0.75, 50: 1 };

export const normalizeSizeMl = (value) => {
  const n = Number(String(value ?? '').replace(/[^\d.]/g, ''));
  return SIZE_OPTIONS_ML.includes(n) ? n : DEFAULT_SIZE_ML;
};

export const sizeLabel = (sizeMl) => `${normalizeSizeMl(sizeMl)} mL`;

// Base price is the 50 mL price in rupees.
export const sizePriceRupees = (basePriceRupees, sizeMl) => {
  const base = Number(basePriceRupees) || 0;
  return Math.round(base * (SIZE_PRICE_FACTOR[normalizeSizeMl(sizeMl)] ?? 1));
};

export const bundleRateForQuantity = (totalQuantity) => {
  const qty = Number(totalQuantity) || 0;
  if (qty >= 3) return 0.10;
  if (qty >= 2) return 0.05;
  return 0;
};

// items: [{ price (unit rupees), quantity, audience }]
export const cartTotals = (items = []) => {
  const personal = items.filter((i) => (i.audience || 'PERSONAL') !== 'PROFESSIONAL');
  const subtotal = items.reduce(
    (sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 0), 0);
  const personalQuantity = personal.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
  const personalSubtotal = personal.reduce(
    (sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 0), 0);
  const bundleRate = bundleRateForQuantity(personalQuantity);
  const bundleDiscount = Math.round(personalSubtotal * bundleRate);
  return {
    subtotal,
    personalQuantity,
    bundleRate,
    bundleDiscount,
    total: subtotal - bundleDiscount,
    // How many more personal items unlock the next bundle tier.
    itemsToNextBundle: personalQuantity >= 3 ? 0 : personalQuantity >= 2 ? 1 : personalQuantity === 1 ? 1 : 2,
    nextBundleRate: personalQuantity >= 3 ? bundleRate : personalQuantity >= 2 ? 0.10 : 0.05,
  };
};

export const formatRupees = (value) => '₹ ' + (Number(value) || 0).toLocaleString('en-IN');
