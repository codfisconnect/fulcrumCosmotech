import React, { useEffect, useState } from 'react';
import { X, CheckCircle, ShieldCheck, Truck, ArrowRight, Lock, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { apiFetch } from '../lib/api';

const loadRazorpayCheckout = () => new Promise((resolve, reject) => {
  if (window.Razorpay) return resolve(true);
  const existing = document.querySelector('script[data-razorpay-checkout]');
  if (existing) {
    existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
    existing.addEventListener('error', () => reject(new Error('Unable to load the secure payment window.')), { once: true });
    return;
  }
  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.async = true;
  script.dataset.razorpayCheckout = 'true';
  script.onload = () => resolve(Boolean(window.Razorpay));
  script.onerror = () => reject(new Error('Unable to load the secure payment window.'));
  document.body.appendChild(script);
});

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  clinicName: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
};

export const CheckoutModal = () => {
  const { user } = useAuth();
  const { refreshOrders } = useData();
  const { isCheckoutOpen, closeCheckout, cartItems, cartSubtotal, clearCart } = useCart();
  const [formData, setFormData] = useState(initialForm);
  const [isPaying, setIsPaying] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutNotice, setCheckoutNotice] = useState('');
  const [pendingOrder, setPendingOrder] = useState(null);
  const [paidOrder, setPaidOrder] = useState(null);

  useEffect(() => {
    if (!user || !isCheckoutOpen) return;
    setFormData((previous) => ({
      ...previous,
      fullName: previous.fullName || user.fullName || user.user_metadata?.full_name || '',
      email: previous.email || user.email || '',
      phone: previous.phone || user.phone || user.user_metadata?.phone || '',
      clinicName: previous.clinicName || user.clinicName || user.user_metadata?.clinic_name || '',
    }));
  }, [user, isCheckoutOpen]);

  const updateField = (key) => (event) => {
    setFormData((previous) => ({ ...previous, [key]: event.target.value }));
  };

  const launchRazorpay = async (order) => {
    setIsPaying(true);
    setCheckoutError('');
    setCheckoutNotice('');
    try {
      const paymentOrder = await apiFetch('/api/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ orderId: order.id }),
      });
      if (paymentOrder.isMock) {
        throw new Error('Razorpay test keys are not configured on the backend. The order is saved as pending; no payment was taken.');
      }
      const loaded = await loadRazorpayCheckout();
      if (!loaded || !window.Razorpay) {
        throw new Error('The secure payment window could not be opened. Please retry.');
      }

      const checkout = new window.Razorpay({
        key: paymentOrder.keyId,
        amount: paymentOrder.amountPaise,
        currency: paymentOrder.currency || 'INR',
        name: 'Fulcrum Cosmotech',
        description: 'Order ' + order.orderNumber,
        order_id: paymentOrder.razorpayOrderId,
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.phone,
        },
        notes: { orderNumber: order.orderNumber },
        theme: { color: '#0B4DA2' },
        modal: {
          ondismiss: () => {
            setIsPaying(false);
            setCheckoutNotice('Payment was not completed. Your order is still pending and you can retry payment here.');
          },
        },
        handler: async (response) => {
          try {
            const verification = await apiFetch('/api/payments/verify', {
              method: 'POST',
              body: JSON.stringify({
                orderId: order.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            if (!verification.verified) {
              throw new Error('Payment verification could not be confirmed. Please contact support before trying again.');
            }
            setPaidOrder(order);
            setPendingOrder(null);
            await clearCart();
            await refreshOrders?.();
            setCheckoutNotice('');
            setCheckoutError('');
          } catch (error) {
            setCheckoutError(error.message || 'Payment verification failed. Do not retry payment until the payment status is checked.');
            setCheckoutNotice('Your payment response was received, but the server has not confirmed it yet. Please contact support if funds were debited.');
          } finally {
            setIsPaying(false);
          }
        },
      });
      checkout.on('payment.failed', (response) => {
        setIsPaying(false);
        setCheckoutError(response?.error?.description || 'Payment failed. You can retry using the same pending order.');
      });
      checkout.open();
    } catch (error) {
      setIsPaying(false);
      setCheckoutError(error.message || 'Unable to start the payment.');
    }
  };

  const findOrCreateAddress = async () => {
    const addressPayload = {
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim(),
      clinicName: formData.clinicName.trim() || null,
      line1: formData.address.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      postalCode: formData.postalCode.trim(),
      isDefault: true,
    };
    const existing = await apiFetch('/api/addresses');
    const saved = (Array.isArray(existing) ? existing : []).find((address) =>
      address.line1?.trim().toLowerCase() === addressPayload.line1.toLowerCase() &&
      address.postalCode === addressPayload.postalCode &&
      address.city?.trim().toLowerCase() === addressPayload.city.toLowerCase()
    );
    if (saved) return saved;
    return apiFetch('/api/addresses', {
      method: 'POST',
      body: JSON.stringify(addressPayload),
    });
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    if (!user) {
      setCheckoutError('Please sign in before placing your order.');
      return;
    }
    if (!cartItems.length) {
      setCheckoutError('Your cart is empty. Add a product before checkout.');
      return;
    }
    if (!/^\d{6}$/.test(formData.postalCode.trim())) {
      setCheckoutError('Enter a valid six-digit delivery PIN code.');
      return;
    }
    setIsPaying(true);
    setCheckoutError('');
    setCheckoutNotice('');
    try {
      const address = await findOrCreateAddress();
      let professionalDetails = {};
      try { professionalDetails = JSON.parse(localStorage.getItem('fulcrum_professional_details') || '{}'); } catch { professionalDetails = {}; }
      const order = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          addressId: address.id,
          doctorName: professionalDetails.doctorName || null,
          hospitalName: professionalDetails.hospitalName || formData.clinicName.trim() || null,
        }),
      });
      setPendingOrder(order);
      await refreshOrders?.();
      await launchRazorpay(order);
    } catch (error) {
      setIsPaying(false);
      setCheckoutError(error.message || 'Unable to create your order.');
    }
  };

  const retryPayment = () => {
    if (pendingOrder) launchRazorpay(pendingOrder);
  };

  const handleClose = () => {
    if (!isPaying) closeCheckout();
  };

  if (!isCheckoutOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(event) => event.stopPropagation()} style={{
        maxWidth: 620, width: '100%', padding: '2.1rem', borderRadius: 20,
        maxHeight: '92dvh', overflowY: 'auto', position: 'relative',
      }}>
        <button onClick={handleClose} disabled={isPaying} aria-label="Close checkout" className="modal-close-btn"><X size={22} /></button>

        {paidOrder ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
            <CheckCircle size={54} color="#16A34A" />
            <h2 style={{ color: '#0B4DA2', marginBottom: 8 }}>Payment confirmed</h2>
            <p style={{ color: '#475569', lineHeight: 1.6 }}>Thank you for your order with Fulcrum Cosmotech. Your payment has been verified successfully.</p>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem', textAlign: 'left', margin: '1.25rem 0' }}>
              <small style={{ color: '#64748B' }}>Order reference</small>
              <div style={{ fontWeight: 800, color: '#0B4DA2', fontSize: '1.1rem' }}>{paidOrder.orderNumber}</div>
              <div style={{ marginTop: 6, color: '#334155' }}>Amount: ₹ {(paidOrder.totalPaise / 100).toLocaleString('en-IN')}</div>
            </div>
            <button onClick={() => { setPaidOrder(null); setPendingOrder(null); closeCheckout(); }} className="btn btn-primary btn-pill" style={{ width: '100%' }}>Continue Shopping</button>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '1.4rem' }}>
              <span className="text-eyebrow">SECURE CHECKOUT</span>
              <h2 style={{ color: '#0B4DA2', margin: '0.3rem 0', fontSize: '1.75rem' }}>
                {pendingOrder ? 'Complete Your Payment' : 'Delivery Details'}
              </h2>
              <p style={{ color: '#64748B', fontSize: '0.9rem', lineHeight: 1.5 }}>
                {pendingOrder ? 'Your order is saved. Continue to the secure Razorpay checkout to complete payment.' : 'Enter the delivery address for your order. Payment is handled securely by Razorpay.'}
              </p>
            </div>

            {(checkoutError || checkoutNotice) && (
              <div role={checkoutError ? 'alert' : 'status'} style={{
                display: 'flex', gap: 9, alignItems: 'flex-start', padding: '0.85rem 1rem',
                borderRadius: 10, marginBottom: '1rem',
                color: checkoutError ? '#991B1B' : '#166534',
                background: checkoutError ? '#FEE2E2' : '#F0FDF4',
                border: '1px solid ' + (checkoutError ? '#FCA5A5' : '#BBF7D0'),
              }}>
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: 13, lineHeight: 1.5 }}>{checkoutError || checkoutNotice}</span>
              </div>
            )}

            {pendingOrder ? (
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 14, padding: '1.1rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ color: '#64748B' }}>Order reference</span>
                  <strong style={{ color: '#0B4DA2' }}>{pendingOrder.orderNumber}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 8 }}>
                  <span style={{ color: '#64748B' }}>Amount due</span>
                  <strong style={{ color: '#F36F21', fontSize: '1.25rem' }}>₹ {(pendingOrder.totalPaise / 100).toLocaleString('en-IN')}</strong>
                </div>
                <button onClick={retryPayment} disabled={isPaying} className="btn btn-orange btn-pill" style={{ width: '100%', marginTop: '1rem', padding: '0.9rem' }}>
                  <Lock size={17} /> {isPaying ? 'Opening secure checkout...' : 'Retry Secure Payment'}
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={handlePlaceOrder} style={{ display: 'grid', gap: '0.9rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: '0.9rem' }}>
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>Full name
                      <input required maxLength={120} value={formData.fullName} onChange={updateField('fullName')} />
                    </label>
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>Email
                      <input required type="email" value={formData.email} onChange={updateField('email')} />
                    </label>
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>Phone
                      <input required type="tel" maxLength={20} value={formData.phone} onChange={updateField('phone')} />
                    </label>
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>Clinic / business (optional)
                      <input maxLength={150} value={formData.clinicName} onChange={updateField('clinicName')} />
                    </label>
                  </div>
                  <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>Address
                    <textarea required minLength={3} rows={2} value={formData.address} onChange={updateField('address')} />
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '0.9rem' }}>
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>City
                      <input required value={formData.city} onChange={updateField('city')} />
                    </label>
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>State
                      <input required value={formData.state} onChange={updateField('state')} />
                    </label>
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>PIN code
                      <input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={formData.postalCode} onChange={updateField('postalCode')} />
                    </label>
                  </div>
                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem', display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                    <div>
                      <strong style={{ color: '#0B4DA2' }}>Order total</strong>
                      <div style={{ color: '#64748B', fontSize: 12 }}>Final total is calculated by the server.</div>
                    </div>
                    <strong style={{ color: '#F36F21', fontSize: '1.25rem' }}>₹ {cartSubtotal.toLocaleString('en-IN')}</strong>
                  </div>
                  <button type="submit" disabled={isPaying || !cartItems.length} className="btn btn-orange btn-pill" style={{ width: '100%', padding: '0.9rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
                    {isPaying ? 'Creating your order...' : 'Continue to Secure Payment'} <ArrowRight size={18} />
                  </button>
                </form>
              </>
            )}

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#64748B', fontSize: 12, marginTop: '1rem' }}>
              <ShieldCheck size={16} color="#0B4DA2" /> Your payment details are entered only in Razorpay checkout and are not stored by this website.
            </div>
          </>
        )}
      </div>
    </div>
  );
};
