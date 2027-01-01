import React from 'react';
import { Heart, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { SIZE_OPTIONS_ML, normalizeSizeMl, sizePriceRupees, formatRupees } from '../lib/pricing';
import './ProductActions.css';

/**
 * 15 / 30 / 50 mL size chips. Personal products show the derived price
 * under each size; professional products show sizes only (no price).
 */
export const SizeSelector = ({ product, sizeMl, onChange, showPrice = true, compact = false, className = '' }) => {
  const selected = normalizeSizeMl(sizeMl);
  const basePrice = Number(product?.price ?? (product?.pricePaise ? product.pricePaise / 100 : 0)) || 0;
  return (
    <div
      className={`size-selector ${compact ? 'compact' : ''} ${className}`}
      role="radiogroup"
      aria-label={`Size for ${product?.name || 'product'}`}
      onClick={(event) => event.stopPropagation()}
    >
      {SIZE_OPTIONS_ML.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={selected === option}
          className={`size-chip ${selected === option ? 'active' : ''}`}
          onClick={(event) => { event.stopPropagation(); onChange(option); }}
        >
          {option} mL
          {showPrice && basePrice > 0 && <small>{formatRupees(sizePriceRupees(basePrice, option))}</small>}
        </button>
      ))}
    </div>
  );
};

/** Local − qty + stepper for professional products (order quantity). */
export const ProfessionalQtyStepper = ({ product, quantity, onChange, className = '' }) => (
  <div
    className={`qty-stepper professional-qty ${className}`}
    role="group"
    aria-label={`Quantity of ${product?.name || 'product'} to order`}
    onClick={(event) => event.stopPropagation()}
  >
    <button type="button" className="qty-stepper-btn" disabled={quantity <= 1}
      onClick={(event) => { event.stopPropagation(); onChange(Math.max(1, quantity - 1)); }}
      aria-label="Decrease quantity">
      <Minus size={16} />
    </button>
    <span className="qty-stepper-value" aria-live="polite">{quantity}</span>
    <button type="button" className="qty-stepper-btn"
      onClick={(event) => { event.stopPropagation(); onChange(quantity + 1); }}
      aria-label="Increase quantity">
      <Plus size={16} />
    </button>
  </div>
);

/**
 * Quantity stepper shown on a product card once the item is in the cart:
 * "−  qty  +". Minus at quantity 1 removes the item (the card then shows
 * "Add to Cart" again). Plus respects known stock.
 */
export const QuantityStepper = ({ product, quantity, className = '' }) => {
  const { updateQuantity } = useCart();
  const stock = Number(product.stock ?? product.availableStock ?? NaN);
  const atStockLimit = Number.isFinite(stock) && stock > 0 && quantity >= stock;

  const step = (event, delta) => {
    event.stopPropagation();
    if (delta > 0 && atStockLimit) return;
    updateQuantity(product.cartLineId || product.id, delta);
  };

  return (
    <div
      className={`qty-stepper ${className}`}
      role="group"
      aria-label={`Quantity of ${product.name} in cart`}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="qty-stepper-btn"
        onClick={(event) => step(event, -1)}
        aria-label={quantity <= 1 ? `Remove ${product.name} from cart` : `Decrease quantity of ${product.name}`}
      >
        <Minus size={16} />
      </button>
      <span className="qty-stepper-value" aria-live="polite">{quantity}</span>
      <button
        type="button"
        className="qty-stepper-btn"
        onClick={(event) => step(event, 1)}
        disabled={atStockLimit}
        aria-label={`Increase quantity of ${product.name}`}
        title={atStockLimit ? 'Maximum available stock reached' : undefined}
      >
        <Plus size={16} />
      </button>
    </div>
  );
};

/** Heart toggle overlaid on a product image (top-right). */
export const WishlistButton = ({ product, className = '' }) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const saved = isWishlisted(product.id);

  return (
    <button
      type="button"
      className={`wishlist-heart-btn ${saved ? 'saved' : ''} ${className}`}
      onClick={(event) => {
        event.stopPropagation();
        toggleWishlist(product);
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      title={saved ? 'Saved to wishlist' : 'Save to wishlist'}
    >
      <Heart size={19} fill={saved ? '#E11D48' : 'none'} color={saved ? '#E11D48' : '#475569'} />
    </button>
  );
};
