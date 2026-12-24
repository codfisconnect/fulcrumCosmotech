import React from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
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
    cartLoading
  } = useCart();

  if (!isCartOpen) return null;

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
                <div key={item.id} className="cart-item-card">
                  <div className="cart-item-img-box">
                    <img src={item.imageUrl} alt={item.name} />
                  </div>

                  <div className="cart-item-info">
                    <span className="cart-item-cat">{item.category}</span>
                    <h4 className="cart-item-name">{item.name}</h4>
                    <div className="cart-item-size" style={{ fontSize: '0.8rem', color: '#64748B', margin: '0.15rem 0', fontWeight: 500 }}>
                      Size: {item.size}
                    </div>
                    <div className="cart-item-price">
                      ₹ {(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>

                    <div className="cart-item-actions">
                      <div className="cart-qty-control">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          aria-label="Decrease Quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          aria-label="Increase Quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        className="cart-remove-btn"
                        onClick={() => removeFromCart(item.id)}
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
              <span className="subtotal-amount">₹ {cartSubtotal.toLocaleString('en-IN')}</span>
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
