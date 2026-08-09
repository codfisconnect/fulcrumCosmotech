import React, { useState } from 'react';
import { X, CheckCircle, ShieldCheck, CreditCard, Truck, ArrowRight, Building } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CheckoutModal = () => {
  const { isCheckoutOpen, closeCheckout, cartItems, cartSubtotal, clearCart } = useCart();
  const [orderComplete, setOrderComplete] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    clinicName: '',
    address: '',
    city: '',
    postalCode: '',
    paymentMethod: 'upi'
  });

  if (!isCheckoutOpen) return null;

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    setOrderComplete(true);
    clearCart();
  };

  const handleClose = () => {
    setOrderComplete(false);
    closeCheckout();
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '620px',
          padding: '2.25rem',
          borderRadius: '20px',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        <button
          onClick={handleClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            border: 'none',
            background: 'none',
            color: '#64748B',
            cursor: 'pointer',
            fontSize: '1.25rem'
          }}
        >
          <X size={22} />
        </button>

        {orderComplete ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <div
              style={{
                width: '70px',
                height: '70px',
                borderRadius: '50%',
                backgroundColor: '#DCFCE7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto'
              }}
            >
              <CheckCircle size={40} color="#16A34A" />
            </div>

            <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0B4DA2', marginBottom: '0.5rem' }}>
              Order Placed Successfully!
            </h3>

            <p style={{ fontSize: '1rem', color: '#475569', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              Thank you for ordering with <strong>Fulcrum Cosmotech</strong>. Your clinical skincare order confirmation and GST tax invoice have been sent to your email.
            </p>

            <div
              style={{
                backgroundColor: '#F8FAFC',
                padding: '1.25rem',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                marginBottom: '2rem',
                textAlign: 'left'
              }}
            >
              <div style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '0.25rem' }}>Order Reference:</div>
              <div style={{ fontWeight: 800, color: '#0B4DA2', fontSize: '1.1rem' }}>
                FC-SKIN-2026-{Math.floor(100000 + Math.random() * 900000)}
              </div>
            </div>

            <button onClick={handleClose} className="btn btn-primary btn-pill" style={{ width: '100%' }}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <span className="text-eyebrow">FULCRUM E-COMMERCE CHECKOUT</span>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0B4DA2', margin: '0.25rem 0' }}>
                Clinical Order Checkout
              </h2>
              <p style={{ fontSize: '0.875rem', color: '#64748B' }}>
                Complete your details to receive express dispatch and tax invoice.
              </p>
            </div>

            {/* Order Summary Box */}
            <div
              style={{
                backgroundColor: '#F0F6FF',
                padding: '1rem 1.25rem',
                borderRadius: '12px',
                border: '1px solid #BFDBFE',
                marginBottom: '1.5rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0B4DA2' }}>
                  Total Items ({cartItems.reduce((s, i) => s + i.quantity, 0)})
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#F36F21' }}>
                  ₹ {cartSubtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{ fontSize: '0.775rem', color: '#475569' }}>
                Includes complimentary clinical shipping & GST invoice.
              </div>
            </div>

            <form onSubmit={handleSubmitOrder}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Dr. Rajesh Varma"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.7rem',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.7rem',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.9rem'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="doctor@clinic.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.7rem',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                  Clinic / Practice Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Aura Medical Aesthetics"
                  value={formData.clinicName}
                  onChange={(e) => setFormData({ ...formData, clinicName: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.7rem',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                  Delivery Address *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Street address, Suite / Floor, City, Pincode"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.7rem',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.5rem' }}>
                  Payment Method
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                  {['upi', 'card', 'cod'].map((pm) => (
                    <button
                      type="button"
                      key={pm}
                      onClick={() => setFormData({ ...formData, paymentMethod: pm })}
                      style={{
                        padding: '0.65rem 0.5rem',
                        borderRadius: '8px',
                        border: '2px solid',
                        borderColor: formData.paymentMethod === pm ? '#F36F21' : '#E2E8F0',
                        backgroundColor: formData.paymentMethod === pm ? '#FFF4EC' : '#FFFFFF',
                        color: formData.paymentMethod === pm ? '#F36F21' : '#475569',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        textTransform: 'uppercase'
                      }}
                    >
                      {pm === 'upi' ? 'UPI / QR' : pm === 'card' ? 'Credit Card' : 'Pay on Delivery'}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-orange btn-pill"
                style={{ width: '100%', padding: '0.9rem', fontSize: '1rem' }}
              >
                Confirm & Pay ₹ {cartSubtotal.toLocaleString('en-IN')} <ArrowRight size={18} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
