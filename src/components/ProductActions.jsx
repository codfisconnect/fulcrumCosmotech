import React from 'react';
import { Heart, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import './ProductActions.css';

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
    updateQuantity(product.id, delta);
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
