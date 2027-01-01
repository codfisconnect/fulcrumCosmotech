import React from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart, cartLineId, cartItemUnitPrice } from '../context/CartContext';
import { useData } from '../context/DataContext';
import { formatRupees, sizePriceRupees } from '../lib/pricing';
import './CartDrawer.css';

export const CartDrawer = ({ setActivePage }) => {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    openCheckout,
    cartError,
    cartLoading,
    cartTotals,
    addToCart
  } = useCart();
  const { products } = useData();

  if (!isCartOpen) return null;

  const totals = cartTotals || { subtotal: cartSubtotal, bundleDiscount: 0, bundleRate: 0, total: cartSubtotal, personalQuantity: cartCount, itemsToNextBundle: 0, nextBundleRate: 0 };
  const bundleMessage = totals.personalQuantity >= 3
    ? `Bundle discount applied: ${Math.round(totals.bundleRate * 100)}% off`
    : totals.personalQuantity === 2
      ? `Bundle discount applied: 5% off. Add 1 more item to get 10% bundle discount`
      : totals.personalQuantity === 1
        ? 'Add 1 more item to get 5% bundle discount'
        : 'Add 2 items to get 5% bundle discount, 3 or more for 10% off';
  const inCartProductIds = new Set(cartItems.map((item) => item.productId || item.id));
  const suggestions = (products || [])
    .filter((prod) => (prod.audience || 'PERSONAL') === 'PERSONAL' && prod.inStock && !inCartProductIds.has(prod.id))
    .slice(0, 3);

  return (
    <div className="cart-drawer-overlay">
      <div className="cart-drawer-backdrop" onClick={closeCart} />

      <div className="cart-drawer-container">
        {/* Drawer Header */}
        <div className="cart-drawer-header">
          <div className="cart-header-title">
            <ShoppingBag size={20} color="#0B4DA2" />
            <h3>Your Shopping Cart</h3>
            <span className="cart-header-badge">{cartCount}</span>
          </div>

          <button className="cart-close-btn" onClick={closeCart} aria-label="Close Cart">
            <X size={22} />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="cart-drawer-body">
          {cartError && <p role="alert" style={{ color: '#991B1B', background: '#FEE2E2', borderRadius: 8, padding: '0.7rem 0.85rem', fontSize: 13 }}>{cartError}</p>}
          {cartLoading && <p role="status" style={{ color: '#64748B', fontSize: 13 }}>Updating your cart…</p>}
          {cartItems.length > 0 && (
            <div style={{ marginBottom: '1rem', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 12, padding: '0.85rem 1rem' }}>
              <strong style={{ color: '#166534', fontSize: 14 }}>Bundle offer</strong>
              <p style={{ margin: '0.25rem 0 0', color: '#166534', fontSize: 13 }}>{bundleMessage}</p>
              {suggestions.length > 0 && totals.personalQuantity < 3 && (
                <div style={{ marginTop: '0.75rem', display: 'grid', gap: '0.5rem' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>Add more &amp; save</span>
                  {suggestions.map((prod) => (
                    <div key={prod.id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', background: '#fff', border: '1px solid #E2E8F0', borderRadius: 10, padding: '0.45rem 0.6rem' }}>
                      <img src={prod.imageUrl} alt={prod.name} style={{ width: 38, height: 38, objectFit: 'cover', borderRadius: 8 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{prod.name}</div>
                        <div style={{ fontSize: 12, color: '#64748B' }}>{formatRupees(sizePriceRupees(prod.price, 50))} · 50 mL</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(prod, 1, 50)}
                        style={{ border: 'none', background: '#16A34A', color: '#fff', fontWeight: 700, fontSize: 13, borderRadius: 999, padding: '0.45rem 0.8rem', cursor: 'pointer' }}
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {cartItems.length === 0 ? (
            <div className="cart-empty-state">
              <div className="empty-icon-circle">
                <ShoppingBag size={38} color="#94A3B8" />
              </div>
              <h4>Your Cart is Currently Empty</h4>
              <p>Explore skincare products selected for your needs.</p>
              <button
                className="btn btn-primary btn-pill"
                onClick={() => {
                  closeCart();
                  if (setActivePage) setActivePage('products');
                }}
              >
                Explore Products <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {cartItems.map((item) => (
                <div key={cartLineId(item)} className="cart-item-card">
                  <div className="cart-item-img-box">
                    <img src={item.imageUrl} alt={item.name} />
                  </div>

                  <div className="cart-item-info">
                    <span className="cart-item-cat">{item.category}</span>
                    <h4 className="cart-item-name">{item.name}</h4>
                    <div className="cart-item-size" style={{ fontSize: '0.8rem', color: '#64748B', margin: '0.15rem 0', fontWeight: 500 }}>
                      Size: {item.size || `${item.sizeMl || 50} mL`}
                    </div>
                    <div className="cart-item-price">
                      {formatRupees(cartItemUnitPrice(item) * item.quantity)}
                    </div>

                    <div className="cart-item-actions">
                      <div className="cart-qty-control">
                        <button
                          onClick={() => updateQuantity(cartLineId(item), -1)}
                          aria-label="Decrease Quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(cartLineId(item), 1)}
                          aria-label="Increase Quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        className="cart-remove-btn"
                        onClick={() => removeFromCart(cartLineId(item))}
                        title="Remove Item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {cartItems.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-shipping-notice">
              <ShieldCheck size={16} color="#0B4DA2" />
              <span>Complimentary Express Shipping</span>
            </div>

            <div className="cart-subtotal-row">
              <span className="subtotal-label">Subtotal</span>
              <span className="subtotal-amount">{formatRupees(totals.subtotal)}</span>
            </div>
            {totals.bundleDiscount > 0 && (
              <div className="cart-subtotal-row" style={{ color: '#166534' }}>
                <span className="subtotal-label">Bundle discount ({Math.round(totals.bundleRate * 100)}%)</span>
                <span className="subtotal-amount">− {formatRupees(totals.bundleDiscount)}</span>
              </div>
            )}
            <div className="cart-subtotal-row">
              <span className="subtotal-label"><strong>Total</strong></span>
              <span className="subtotal-amount"><strong>{formatRupees(totals.total)}</strong></span>
            </div>

            <p className="cart-tax-note">Taxes and shipping calculated at checkout.</p>

            <button
              onClick={openCheckout}
              className="btn btn-orange btn-pill cart-checkout-btn"
            >
              Proceed to Checkout <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
