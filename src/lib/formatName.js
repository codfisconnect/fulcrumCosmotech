// Person-name display formatting: "syed salman" -> "Syed Salman".
// Applied to person names only (never clinic/business/product names,
// where all-caps acronyms like XPRO-DRS must stay untouched).
//
// Rules per word segment (segments split on space, hyphen, apostrophe
// and full stop, separators preserved):
//  - all-lowercase or all-uppercase -> Capitalised ("SYED" -> "Syed")
//  - mixed case the user typed deliberately ("McDonald", "DeSouza")
//    is preserved, just ensuring the first letter is capital
//  - two-letter all-caps initials stay as typed ("AJ Kumar")
//  - known titles are title-cased ("DR" -> "Dr", "mr." -> "Mr.")
const TITLES = new Set(['dr', 'mr', 'mrs', 'ms', 'miss', 'prof', 'er', 'adv']);

const formatSegment = (segment) => {
  if (!segment) return segment;
  const lower = segment.toLowerCase();
  if (TITLES.has(lower)) return lower.charAt(0).toUpperCase() + lower.slice(1);
  const letters = segment.replace(/[^A-Za-z]/g, '');
  if (!letters) return segment;
  const isAllCaps = letters === letters.toUpperCase();
  const isAllLower = letters === letters.toLowerCase();
  if (isAllCaps && letters.length <= 2) return segment; // initials: AJ, KP
  if (isAllCaps || isAllLower) {
    return segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase();
  }
  // Deliberate mixed case (McDonald, O'Brien parts, DeSouza): keep it,
  // only guarantee a capital first letter.
  return segment.charAt(0).toUpperCase() + segment.slice(1);
};

export const formatPersonName = (value) => {
  const name = String(value ?? '').trim().replace(/\s+/g, ' ');
  if (!name) return '';
  return name
    .split(' ')
    .map((word) => word.split(/([-'.])/).map((part) =>
      (part === '-' || part === "'" || part === '.' ? part : formatSegment(part))).join(''))
    .join(' ');
};

export default formatPersonName;
