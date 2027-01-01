import React, { useState } from 'react';
import { X, Heart, Trash2, ArrowRight, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { isProfessionalProduct } from '../lib/whatsapp';
import { WhatsAppQuoteButton } from './WhatsAppQuoteButton';
import { QuantityStepper, SizeSelector, ProfessionalQtyStepper } from './ProductActions';
import { normalizeSizeMl, sizePriceRupees, formatRupees } from '../lib/pricing';
import { cartLineId } from '../context/CartContext';
import './CartDrawer.css';
import './WishlistDrawer.css';

export const WishlistDrawer = ({ setActivePage, openSkincareDetail }) => {
  const { wishlistItems, wishlistCount, isWishlistOpen, closeWishlist, removeFromWishlist } = useWishlist();
  const { cartItems, addToCart, openCheckout } = useCart();
  const [movingAll, setMovingAll] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [professionalQuantities, setProfessionalQuantities] = useState({});
  const sizeFor = (id) => normalizeSizeMl(selectedSizes[id]);

  if (!isWishlistOpen) return null;

  const personalItems = wishlistItems.filter((item) => !isProfessionalProduct(item) && item.inStock !== false);
  const cartQtyFor = (id, sizeMl) =>
    cartItems.find((item) => cartLineId(item) === `${id}:${normalizeSizeMl(sizeMl)}`)?.quantity || 0;

  const moveAllToCartAndCheckout = async () => {
    if (!personalItems.length || movingAll) return;
    setMovingAll(true);
    try {
      for (const item of personalItems) {
        if (cartQtyFor(item.id, 50) === 0) await addToCart(item, 1, 50);
      }
      closeWishlist();
      openCheckout();
    } finally {
      setMovingAll(false);
    }
  };

  const openProduct = (item) => {
    closeWishlist();
    if (openSkincareDetail) openSkincareDetail(item.slug || item.id);
    else if (setActivePage) setActivePage(isProfessionalProduct(item) ? 'professional-skincare' : 'products');
  };

  return (
    <div className="cart-drawer-overlay">
      <div className="cart-drawer-backdrop" onClick={closeWishlist} />

      <div className="cart-drawer-container" role="dialog" aria-label="Your wishlist">
        <div className="cart-drawer-header">
          <div className="cart-header-title">
            <Heart size={20} color="#E11D48" fill="#E11D48" />
            <h3>Your Wishlist</h3>
            <span className="cart-header-badge">{wishlistCount}</span>
          </div>
          <button className="cart-close-btn" onClick={closeWishlist} aria-label="Close wishlist">
            <X size={22} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {wishlistItems.length === 0 ? (
            <div className="cart-empty-state">
              <div className="empty-icon-circle">
                <Heart size={38} color="#94A3B8" />
              </div>
              <h4>Your Wishlist is Empty</h4>
              <p>Tap the heart on any product to save it here for later.</p>
              <button
                className="btn btn-primary btn-pill"
                onClick={() => {
                  closeWishlist();
                  if (setActivePage) setActivePage('products');
                }}
              >
                Explore Products <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {wishlistItems.map((item) => {
                const selectedSize = sizeFor(item.id);
                const professionalQty = professionalQuantities[item.id] || 1;
                const inCartQty = cartQtyFor(item.id, selectedSize);
                return (
                  <div key={item.id} className="cart-item-card">
                    <div
                      className="cart-item-img-box"
                      onClick={() => openProduct(item)}
                      style={{ cursor: 'pointer' }}
                      title={`View details for ${item.name}`}
                    >
                      <img src={item.imageUrl} alt={item.name} />
                    </div>

                    <div className="cart-item-info">
                      <span className="cart-item-cat">{item.category}</span>
                      <h4
                        className="cart-item-name"
                        onClick={() => openProduct(item)}
                        style={{ cursor: 'pointer' }}
                      >
                        {item.name}
                      </h4>
                      <SizeSelector
                        product={item}
                        sizeMl={selectedSize}
                        compact
                        showPrice={!isProfessionalProduct(item)}
                        onChange={(sizeMl) => setSelectedSizes((prev) => ({ ...prev, [item.id]: sizeMl }))}
                      />
                      {!isProfessionalProduct(item) && (
                        <div className="cart-item-price">{formatRupees(sizePriceRupees(item.price, selectedSize))}</div>
                      )}

                      <div className="wishlist-item-actions">
                        {isProfessionalProduct(item) ? (
                          <>
                            <ProfessionalQtyStepper
                              product={item}
                              quantity={professionalQty}
                              onChange={(qty) => setProfessionalQuantities((prev) => ({ ...prev, [item.id]: qty }))}
                            />
                            <WhatsAppQuoteButton product={item} sizeMl={selectedSize} quantity={professionalQty} style={{ flex: 1, minHeight: 44 }} />
                          </>
                        ) : inCartQty > 0 ? (
                          <QuantityStepper product={{ ...item, cartLineId: `${item.id}:${selectedSize}` }} quantity={inCartQty} className="wishlist-stepper" />
                        ) : (
                          <button
                            type="button"
                            className="wishlist-add-btn"
                            disabled={item.inStock === false}
                            onClick={() => addToCart(item, 1, selectedSize)}
                          >
                            <ShoppingCart size={15} />
                            {item.inStock === false ? 'Out of Stock' : 'Add to Cart'}
                          </button>
                        )}
                        <button
                          type="button"
                          className="cart-remove-btn"
                          onClick={() => removeFromWishlist(item.id)}
                          aria-label={`Remove ${item.name} from wishlist`}
                          title="Remove from wishlist"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {personalItems.length > 0 && (
          <div className="cart-drawer-footer">
            <button
              type="button"
              onClick={moveAllToCartAndCheckout}
              disabled={movingAll}
              className="btn btn-orange btn-pill cart-checkout-btn"
            >
              {movingAll ? 'Adding to cart…' : 'Move All to Cart & Checkout'} <ArrowRight size={18} />
            </button>
            <p className="cart-tax-note">Saved items stay in your wishlist until you remove them.</p>
          </div>
        )}
      </div>
    </div>
  );
};
