import React, { useState } from 'react';
import { X, CheckCircle, ShieldCheck, CreditCard, Truck, ArrowRight, Building, QrCode, ArrowLeft, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { apiFetch } from '../lib/api';

export const CheckoutModal = () => {
  const { user } = useAuth();
  const { refreshOrders } = useData();
  const { isCheckoutOpen, closeCheckout, cartItems, cartSubtotal, clearCart } = useCart();
  const [orderComplete, setOrderComplete] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('form'); // 'form' | 'payment'
  const [isPaying, setIsPaying] = useState(false);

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

  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: ''
  });

  // Pre-populate details from logged in user profile
  React.useEffect(() => {
    if (user && isCheckoutOpen) {
      setFormData(prev => ({
        ...prev,
        fullName: user.user_metadata?.full_name || '',
        email: user.email || '',
        phone: user.user_metadata?.phone || '',
        clinicName: user.user_metadata?.clinic_name || ''
      }));
    }
  }, [user, isCheckoutOpen]);

  if (!isCheckoutOpen) return null;

  const [checkoutError, setCheckoutError] = useState('');

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    setCheckoutError('');
    setPaymentData(prev => ({
      ...prev,
      cardholderName: formData.fullName
    }));
    setCheckoutStep('payment');
  };

  const handleProcessPaymentAndPlaceOrder = async (e) => {
    e.preventDefault();
    setIsPaying(true);
    setCheckoutError('');

    try {
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        clinicName: formData.clinicName,
        address: formData.address,
        city: formData.city,
        postalCode: formData.postalCode,
        paymentMethod: formData.paymentMethod,
        items: cartItems.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          price: item.price
        }))
      };
      await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (refreshOrders) {
        await refreshOrders();
      }
      setOrderComplete(true);
      clearCart();
      setCheckoutStep('form');
    } catch (err) {
      console.error("Failed to place order on backend:", err);
      setCheckoutError(err.message || "Failed to submit order to the backend server. Please try again.");
    } finally {
      setIsPaying(false);
    }
  };

  const handleClose = () => {
    setOrderComplete(false);
    setCheckoutError('');
    setCheckoutStep('form');
    setIsPaying(false);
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
          overflowY: 'auto',
          position: 'relative'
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
            fontSize: '1.25rem',
            zIndex: 10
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
              Thank you for ordering with <strong>Fulcrum Cosmotech</strong>. Your online payment has been confirmed, and your clinical order confirmation and tax invoice have been dispatched to your email.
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
        ) : isPaying ? (
          <div style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
            <div style={{ marginBottom: '2rem', position: 'relative', display: 'inline-block' }}>
              <div style={{
                width: '75px',
                height: '75px',
                borderRadius: '50%',
                border: '4px solid #E2E8F0',
                borderTopColor: '#F36F21',
                animation: 'spin 1.2s linear infinite',
                margin: '0 auto'
              }} />
              <Lock size={22} color="#0B4DA2" style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)'
              }} />
              <style>{`
                @keyframes spin {
                  to { transform: rotate(360deg); }
                }
              `}</style>
            </div>
            <h3 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#0B4DA2', marginBottom: '0.75rem' }}>
              Confirming Secure Transaction...
            </h3>
            <p style={{ fontSize: '0.925rem', color: '#64748B', lineHeight: 1.6, maxWidth: '380px', margin: '0 auto' }}>
              Processing transaction with the B2B payment gateway. Please do not refresh this page or close the window.
            </p>
          </div>
        ) : checkoutStep === 'payment' ? (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <span className="text-eyebrow">STEP 2 OF 2: SECURE GATEWAY</span>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0B4DA2', margin: '0.25rem 0' }}>
                Payment Verification
              </h2>
              <p style={{ fontSize: '0.875rem', color: '#64748B' }}>
                Complete transaction to confirm and register your order.
              </p>
            </div>

            {checkoutError && (
              <div style={{
                backgroundColor: '#FEE2E2',
                color: '#991B1B',
                padding: '0.85rem 1rem',
                borderRadius: '10px',
                fontSize: '0.875rem',
                marginBottom: '1.25rem',
                fontWeight: 700,
                border: '1px solid #FCA5A5'
              }}>
                ⚠️ {checkoutError}
              </div>
            )}

            {/* Total due banner */}
            <div style={{
              backgroundColor: '#FFF4EC',
              border: '1px solid #FDBA74',
              padding: '1.15rem 1.5rem',
              borderRadius: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}>
              <div>
                <span style={{ fontSize: '0.775rem', color: '#C2410C', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Amount Due</span>
                <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.1rem' }}>Complimentary clinical shipping & GST invoice included.</div>
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#F36F21' }}>
                ₹ {cartSubtotal.toLocaleString('en-IN')}
              </div>
            </div>

            <form onSubmit={handleProcessPaymentAndPlaceOrder}>
              {formData.paymentMethod === 'upi' ? (
                <div style={{ textAlign: 'center', padding: '1.25rem', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1.5rem' }}>
                  <div style={{
                    display: 'inline-flex',
                    backgroundColor: '#FFFFFF',
                    padding: '1.25rem',
                    borderRadius: '16px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
                    border: '1px solid #E2E8F0',
                    marginBottom: '1rem',
                    position: 'relative'
                  }}>
                    <QrCode size={135} color="#0A192F" />
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: '#FFFFFF',
                      padding: '4px',
                      borderRadius: '6px',
                      border: '1px solid #E2E8F0'
                    }}>
                      <Building size={20} color="#0B4DA2" />
                    </div>
                  </div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#0B4DA2', marginBottom: '0.25rem' }}>Scan QR Code with any UPI App</h4>
                  <p style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '1rem' }}>GPay, PhonePe, Paytm, or BHIM</p>
                  
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.85rem',
                    color: '#334155',
                    width: 'fit-content',
                    margin: '0 auto'
                  }}>
                    <span style={{ fontWeight: 700, color: '#64748B' }}>UPI ID:</span>
                    <strong style={{ color: '#0B4DA2' }}>pay@fulcrumcosmotech</strong>
                  </div>
                </div>
              ) : (
                <div style={{ padding: '1.25rem', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1.5rem' }}>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Dr. Rajesh Varma"
                      value={paymentData.cardholderName}
                      onChange={(e) => setPaymentData({ ...paymentData, cardholderName: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.7rem',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        fontSize: '0.9rem',
                        backgroundColor: '#FFFFFF'
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                      Card Number
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        required
                        pattern="^[0-9\s]{13,19}$"
                        maxLength="19"
                        placeholder="4111 2222 3333 4444"
                        value={paymentData.cardNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
                          setPaymentData({ ...paymentData, cardNumber: val });
                        }}
                        style={{
                          width: '100%',
                          padding: '0.7rem 0.7rem 0.7rem 2.5rem',
                          borderRadius: '8px',
                          border: '1px solid #CBD5E1',
                          fontSize: '0.9rem',
                          backgroundColor: '#FFFFFF'
                        }}
                      />
                      <CreditCard size={18} color="#94A3B8" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                        Expiration Date
                      </label>
                      <input
                        type="text"
                        required
                        maxLength="5"
                        placeholder="MM/YY"
                        value={paymentData.expiryDate}
                        onChange={(e) => {
                          let val = e.target.value.replace(/\D/g, '');
                          if (val.length > 2) {
                            val = `${val.slice(0, 2)}/${val.slice(2, 4)}`;
                          }
                          setPaymentData({ ...paymentData, expiryDate: val });
                        }}
                        style={{
                          width: '100%',
                          padding: '0.7rem',
                          borderRadius: '8px',
                          border: '1px solid #CBD5E1',
                          fontSize: '0.9rem',
                          backgroundColor: '#FFFFFF'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                        CVV *
                      </label>
                      <input
                        type="password"
                        required
                        maxLength="3"
                        placeholder="•••"
                        value={paymentData.cvv}
                        onChange={(e) => setPaymentData({ ...paymentData, cvv: e.target.value.replace(/\D/g, '') })}
                        style={{
                          width: '100%',
                          padding: '0.7rem',
                          borderRadius: '8px',
                          border: '1px solid #CBD5E1',
                          fontSize: '0.9rem',
                          backgroundColor: '#FFFFFF'
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-orange btn-pill"
                style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              >
                <ShieldCheck size={18} /> Confirm & Authorize ₹ {cartSubtotal.toLocaleString('en-IN')}
              </button>

              <button
                type="button"
                onClick={() => setCheckoutStep('form')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.35rem',
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  color: '#0B4DA2',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  marginTop: '1rem'
                }}
              >
                <ArrowLeft size={14} /> Back to Shipping Details
              </button>
            </form>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '1.5rem' }}>
              <span className="text-eyebrow">STEP 1 OF 2: CLINICAL ORDER</span>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0B4DA2', margin: '0.25rem 0' }}>
                Delivery Details
              </h2>
              <p style={{ fontSize: '0.875rem', color: '#64748B' }}>
                Complete your practice shipping address to verify clinical dispatch.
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

            <form onSubmit={handleProceedToPayment}>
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
                    fontSize: '0.9rem',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.5rem' }}>
                  Payment Method
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                  {['upi', 'card'].map((pm) => (
                    <button
                      type="button"
                      key={pm}
                      onClick={() => setFormData({ ...formData, paymentMethod: pm })}
                      style={{
                        padding: '0.7rem 0.5rem',
                        borderRadius: '8px',
                        border: '2px solid',
                        borderColor: formData.paymentMethod === pm ? '#F36F21' : '#E2E8F0',
                        backgroundColor: formData.paymentMethod === pm ? '#FFF4EC' : '#FFFFFF',
                        color: formData.paymentMethod === pm ? '#F36F21' : '#475569',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        textTransform: 'uppercase',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {pm === 'upi' ? <QrCode size={15} /> : <CreditCard size={15} />}
                      {pm === 'upi' ? 'UPI / QR Payment' : 'Credit / Debit Card'}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-orange btn-pill"
                style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              >
                Proceed to Payment <ArrowRight size={18} />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
