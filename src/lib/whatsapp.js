// Client WhatsApp number for professional-product orders (same number as
// the Contact page). Change it here and every WhatsApp CTA updates.
export const WHATSAPP_NUMBER = '91449444301936';

export const isProfessionalProduct = (product) =>
  (product?.audience || 'PERSONAL') === 'PROFESSIONAL';

export const productPriceRupees = (product) => {
  if (product?.price != null) return Number(product.price);
  if (product?.pricePaise != null) return Number(product.pricePaise) / 100;
  return 0;
};

export const whatsappQuoteUrl = (product) => {
  const price = productPriceRupees(product);
  const details = [product?.size, price ? `₹${price.toLocaleString('en-IN')}` : null]
    .filter(Boolean)
    .join(', ');
  const message = product?.name
    ? `Hi Fulcrum Cosmotech, I would like to order ${product.name}${details ? ` (${details})` : ''}. Please confirm availability and supply details.`
    : 'Hi Fulcrum Cosmotech, I would like to order from your professional skincare range. Please confirm availability and supply details.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};

// B2B quote request: submitted details go to the client's WhatsApp so
// they can call and discuss pricing directly. UI copy never mentions it.
export const b2bQuoteWhatsAppUrl = ({ name, phone, city, state, requirement }) => {
  const message = [
    'Hi Fulcrum Cosmotech, B2B Quote Request received.',
    `Name: ${name}`,
    `Phone: ${phone}`,
    `City: ${city}`,
    `State: ${state}`,
    requirement ? `Requirement: ${requirement}` : null,
    'Please contact me with pricing and details.',
  ].filter(Boolean).join('\n');
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};

// Channel-partner application: submitted details go to the client's
// WhatsApp so they can call and verify the applicant directly.
export const channelPartnerWhatsAppUrl = ({ name, phone, city, state }) => {
  const message = [
    'Hi Fulcrum Cosmotech, Channel Partner Request received.',
    `Name: ${name}`,
    `Phone: ${phone}`,
    `City: ${city}`,
    `State: ${state}`,
    'Please contact me to verify and discuss.',
  ].join('\n');
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
};
