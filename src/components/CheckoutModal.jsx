import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, CheckCircle, ShieldCheck, Truck, ArrowRight, Lock, AlertCircle } from 'lucide-react';
import { useCart, cartItemUnitPrice } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { apiFetch } from '../lib/api';
import { formatPersonName } from '../lib/formatName';
import { cartTotals as computeCartTotals, formatRupees } from '../lib/pricing';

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

const titleCase = (value) => String(value || '').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()).trim();

// Offline fallback: PIN prefix -> state (used only if the India Post
// lookup fails; city stays editable either way).
const PIN_STATE_FALLBACK = [
  [/^11/, 'Delhi'], [/^12|^13/, 'Haryana'], [/^14|^15|^16/, 'Punjab'],
  [/^17/, 'Himachal Pradesh'], [/^18|^19/, 'Jammu and Kashmir'],
  [/^20|^21|^22|^23|^24|^25|^26|^27|^28/, 'Uttar Pradesh'],
  [/^30|^31|^32|^33|^34/, 'Rajasthan'], [/^36|^37|^38|^39/, 'Gujarat'],
  [/^40|^41|^42|^43|^44/, 'Maharashtra'], [/^45|^46|^47|^48/, 'Madhya Pradesh'],
  [/^49/, 'Chhattisgarh'], [/^50|^51|^52|^53/, 'Telangana'],
  [/^56|^57|^58|^59/, 'Karnataka'], [/^60|^61|^62|^63|^64/, 'Tamil Nadu'],
  [/^67|^68|^69/, 'Kerala'], [/^70|^71|^72|^73|^74/, 'West Bengal'],
  [/^75|^76|^77/, 'Odisha'], [/^78/, 'Assam'], [/^80|^81|^82|^83|^84|^85/, 'Bihar'],
  [/^40[0-9]/, 'Maharashtra'],
];
const stateFromPinPrefix = (pin) => {
  // Andhra Pradesh shares the 51-53 range with Telangana; API result wins,
  // this is only a best-effort offline guess.
  if (/^51|^52|^53/.test(pin)) return 'Andhra Pradesh';
  const hit = PIN_STATE_FALLBACK.find(([re]) => re.test(pin));
  return hit ? hit[1] : '';
};

export const CheckoutModal = () => {
  const { user } = useAuth();
  const { refreshOrders } = useData();
  const { isCheckoutOpen, closeCheckout, cartItems, clearCart, refreshCart } = useCart();
  const [formData, setFormData] = useState(initialForm);
  const [isPaying, setIsPaying] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutNotice, setCheckoutNotice] = useState('');
  const [pendingOrder, setPendingOrder] = useState(null);
  const [paidOrder, setPaidOrder] = useState(null);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentConfigured, setPaymentConfigured] = useState(null);
  const [pinStatus, setPinStatus] = useState(''); // '', 'detecting', 'detected', 'fallback', 'notfound'
  const manualCityStateRef = useRef({ city: false, state: false });
  const detectedPinRef = useRef('');
  // Signature of the cart the pending order was created from. If the
  // cart changes afterwards, that pending payment step is invalid and
  // checkout must start fresh from the current cart.
  const pendingCartSignatureRef = useRef('');

  const cartSignature = (items) => items
    .map((item) => `${item.productId || item.id}:${item.sizeMl || 50}:${item.quantity}:${cartItemUnitPrice(item)}`)
    .sort()
    .join('|');

  // The modal stays mounted while closed, so order/payment state must
  // be cleared explicitly — otherwise reopening checkout resurrects a
  // previous order ("Complete Your Payment" for an old amount) instead
  // of showing the current cart.
  const resetCheckoutState = ({ resetForm = false } = {}) => {
    setPendingOrder(null);
    setPlacedOrder(null);
    setPaidOrder(null);
    setCheckoutError('');
    setCheckoutNotice('');
    setIsPaying(false);
    pendingCartSignatureRef.current = '';
    if (resetForm) {
      setFormData(initialForm);
      setPinStatus('');
      manualCityStateRef.current = { city: false, state: false };
      detectedPinRef.current = '';
    }
  };

  // Order total is always derived live from the cart items themselves,
  // so it can never drift from what is actually in the cart.
  const totals = useMemo(() => computeCartTotals(cartItems.map((item) => ({
    price: cartItemUnitPrice(item), quantity: item.quantity, audience: item.audience,
  }))), [cartItems]);
  const orderTotal = totals.total;

  // Every open starts fresh: never resurrect a previous order/payment
  // step, and re-sync the cart from the server so items/total are current.
  useEffect(() => {
    if (!isCheckoutOpen) return;
    resetCheckoutState();
    if (user) refreshCart?.().catch(() => {});
  }, [isCheckoutOpen]);

  // If the cart contents change after an order was created but before
  // payment completed, that pending order no longer matches the cart:
  // invalidate the payment step so the next checkout creates a NEW
  // order from the current cart. (An empty cart is expected right
  // after order creation — the server consumed it — and keeps retry.)
  useEffect(() => {
    if (!pendingOrder || !cartItems.length) return;
    if (pendingCartSignatureRef.current && cartSignature(cartItems) !== pendingCartSignatureRef.current) {
      setPendingOrder(null);
      pendingCartSignatureRef.current = '';
      setCheckoutNotice('Your cart changed, so checkout has been refreshed with the current items.');
    }
  }, [pendingOrder, cartItems]);

  // Prefill delivery address from the saved default address (fills
  // empty fields only, so anything already typed is kept).
  useEffect(() => {
    if (!isCheckoutOpen || !user) return;
    let cancelled = false;
    apiFetch('/api/addresses')
      .then((addresses) => {
        if (cancelled || !Array.isArray(addresses) || !addresses.length) return;
        const saved = addresses.find((a) => a.isDefault) || addresses[addresses.length - 1];
        if (saved.postalCode) detectedPinRef.current = saved.postalCode;
        setFormData((previous) => ({
          ...previous,
          fullName: previous.fullName || formatPersonName(saved.fullName || ''),
          phone: previous.phone || saved.phone || '',
          clinicName: previous.clinicName || saved.clinicName || '',
          address: previous.address || saved.line1 || '',
          city: previous.city || saved.city || '',
          state: previous.state || saved.state || '',
          postalCode: previous.postalCode || saved.postalCode || '',
        }));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [isCheckoutOpen, user?.id]);

  // Know upfront whether online payment is live, so the button/copy
  // never promise a Razorpay window that cannot open.
  useEffect(() => {
    if (!isCheckoutOpen) return;
    apiFetch('/api/payments/config')
      .then((cfg) => setPaymentConfigured(cfg?.paymentConfigured !== false))
      .catch(() => setPaymentConfigured(null));
  }, [isCheckoutOpen]);

  useEffect(() => {
    if (!user || !isCheckoutOpen) return;
    setFormData((previous) => ({
      ...previous,
      fullName: previous.fullName || formatPersonName(user.fullName || user.user_metadata?.full_name || ''),
      email: previous.email || user.email || '',
      phone: previous.phone || user.phone || user.user_metadata?.phone || '',
      clinicName: previous.clinicName || user.clinicName || user.user_metadata?.clinic_name || '',
    }));
  }, [user, isCheckoutOpen]);

  const updateField = (key) => (event) => {
    if (key === 'city' || key === 'state') manualCityStateRef.current[key] = true;
    setFormData((previous) => ({ ...previous, [key]: event.target.value }));
  };

  const updatePin = (event) => {
    const pin = event.target.value.replace(/\D/g, '').slice(0, 6);
    setFormData((previous) => ({ ...previous, postalCode: pin }));
  };

  // PIN -> City/State auto-detect (India Post API, prefix fallback).
  // A new PIN re-detects and overwrites; manual edits after detection
  // are kept until the PIN changes.
  useEffect(() => {
    const pin = formData.postalCode.trim();
    if (!/^\d{6}$/.test(pin)) { setPinStatus(''); return; }
    if (detectedPinRef.current === pin) return;
    let cancelled = false;
    setPinStatus('detecting');
    const timer = setTimeout(async () => {
      let city = '';
      let state = '';
      let viaApi = false;
      try {
        const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
        const data = await response.json();
        const office = data?.[0]?.PostOffice?.[0];
        if (data?.[0]?.Status === 'Success' && office) {
          city = titleCase(office.District || office.Block || office.Name);
          state = titleCase(office.State);
          viaApi = true;
        }
      } catch { /* fall through to prefix mapping */ }
      if (cancelled) return;
      if (!state) state = stateFromPinPrefix(pin);
      detectedPinRef.current = pin;
      manualCityStateRef.current = { city: false, state: false };
      if (city || state) {
        setFormData((previous) => ({
          ...previous,
          ...(city ? { city } : {}),
          ...(state ? { state } : {}),
        }));
        setPinStatus(viaApi ? 'detected' : 'fallback');
      } else {
        setPinStatus('notfound');
      }
    }, 400);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [formData.postalCode]);

  const launchRazorpay = async (order) => {
    setIsPaying(true);
    setCheckoutError('');
    setCheckoutNotice('');
    try {
      const paymentOrder = await apiFetch('/api/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ orderId: order.id }),
      });
      if (paymentOrder.paymentConfigured === false || paymentOrder.configured === false
          || paymentOrder.isMock || !paymentOrder.keyId) {
        // Online payment not live yet: order is saved as
        // PENDING_PAYMENT — show a clean confirmation, never open
        // Razorpay without a key (raw "No key passed" error).
        setPlacedOrder(order);
        setPendingOrder(null);
        setIsPaying(false);
        await clearCart().catch(() => {});
        await refreshOrders?.().catch(() => {});
        return;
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
          name: formatPersonName(formData.fullName),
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
      const msg = String(error?.message || '');
      setCheckoutError(/no key passed|razorpay|key_id/i.test(msg)
        ? 'Could not start the payment right now. Your order is saved — our team will contact you to complete payment.'
        : (msg || 'Unable to start the payment.'));
    }
  };

  const findOrCreateAddress = async () => {
    const addressPayload = {
      fullName: formatPersonName(formData.fullName),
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
      const order = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          addressId: address.id,
        }),
      });
      await refreshOrders?.();
      if (order.paymentConfigured === false) {
        setPlacedOrder(order);
        setIsPaying(false);
        await clearCart().catch(() => {});
        return;
      }
      pendingCartSignatureRef.current = cartSignature(cartItems);
      setPendingOrder(order);
      // The server consumed the cart into this order; sync the UI cart
      // so it doesn't keep showing already-ordered items.
      refreshCart?.().catch(() => {});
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
    if (isPaying) return;
    // Closing clears the payment step. If an order step was reached,
    // also reset the form (next open prefills from profile + saved
    // address); if abandoned mid-form, keep what was typed.
    const hadOrderStep = Boolean(pendingOrder || placedOrder || paidOrder);
    resetCheckoutState({ resetForm: hadOrderStep });
    closeCheckout();
  };

  const finishAndClose = () => {
    resetCheckoutState({ resetForm: true });
    closeCheckout();
  };

  if (!isCheckoutOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(event) => event.stopPropagation()} style={{
        maxWidth: 620, width: '100%', padding: '2.1rem', borderRadius: 20,
        maxHeight: '92dvh', overflowY: 'auto', position: 'relative',
      }}>
        <button onClick={handleClose} disabled={isPaying} aria-label="Close checkout" className="modal-close-btn"><X size={22} /></button>

        {placedOrder ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
            <CheckCircle size={54} color="#16A34A" />
            <h2 style={{ color: '#0B4DA2', marginBottom: 8 }}>Order placed successfully</h2>
            <p style={{ color: '#475569', lineHeight: 1.6 }}>
              Thank you for your order with Fulcrum Cosmotech. Our team will contact you to complete payment.
            </p>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem', textAlign: 'left', margin: '1.25rem 0' }}>
              <small style={{ color: '#64748B' }}>Order reference</small>
              <div style={{ fontWeight: 800, color: '#0B4DA2', fontSize: '1.1rem' }}>{placedOrder.orderNumber}</div>
              <div style={{ marginTop: 6, color: '#334155' }}>Amount: ₹ {(placedOrder.totalPaise / 100).toLocaleString('en-IN')}</div>
            </div>
            <button onClick={finishAndClose} className="btn btn-primary btn-pill" style={{ width: '100%' }}>Continue Shopping</button>
          </div>
        ) : paidOrder ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
            <CheckCircle size={54} color="#16A34A" />
            <h2 style={{ color: '#0B4DA2', marginBottom: 8 }}>Payment confirmed</h2>
            <p style={{ color: '#475569', lineHeight: 1.6 }}>Thank you for your order with Fulcrum Cosmotech. Your payment has been verified successfully.</p>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem', textAlign: 'left', margin: '1.25rem 0' }}>
              <small style={{ color: '#64748B' }}>Order reference</small>
              <div style={{ fontWeight: 800, color: '#0B4DA2', fontSize: '1.1rem' }}>{paidOrder.orderNumber}</div>
              <div style={{ marginTop: 6, color: '#334155' }}>Amount: ₹ {(paidOrder.totalPaise / 100).toLocaleString('en-IN')}</div>
            </div>
            <button onClick={finishAndClose} className="btn btn-primary btn-pill" style={{ width: '100%' }}>Continue Shopping</button>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '1.4rem' }}>
              <span className="text-eyebrow">SECURE CHECKOUT</span>
              <h2 style={{ color: '#0B4DA2', margin: '0.3rem 0', fontSize: '1.75rem' }}>
                {pendingOrder ? 'Complete Your Payment' : 'Delivery Details'}
              </h2>
              <p style={{ color: '#64748B', fontSize: '0.9rem', lineHeight: 1.5 }}>
                {pendingOrder ? 'Your order is saved. Continue to the secure checkout to complete payment.'
                  : paymentConfigured === false ? 'Enter the delivery address for your order. Our team will contact you to complete payment.'
                  : 'Enter the delivery address for your order. Payment is handled securely by Razorpay.'}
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
                      <input required maxLength={120} value={formData.fullName} onChange={updateField('fullName')}
                        onBlur={(e) => setFormData((p) => ({ ...p, fullName: formatPersonName(e.target.value) }))} />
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
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>PIN code
                      <input required inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{6}" maxLength={6} placeholder="e.g. 600014" value={formData.postalCode} onChange={updatePin} />
                      {pinStatus === 'detecting' && <small style={{ color: '#64748B', fontWeight: 500 }}>Detecting city &amp; state…</small>}
                      {pinStatus === 'detected' && <small style={{ color: '#166534', fontWeight: 500 }}>City &amp; state detected — you can edit them.</small>}
                      {pinStatus === 'fallback' && <small style={{ color: '#92400E', fontWeight: 500 }}>State detected from PIN — please check city &amp; state.</small>}
                      {pinStatus === 'notfound' && <small style={{ color: '#92400E', fontWeight: 500 }}>Could not detect — please enter city &amp; state.</small>}
                    </label>
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>City
                      <input required autoComplete="address-level2" value={formData.city} onChange={updateField('city')} />
                    </label>
                    <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>State
                      <input required autoComplete="address-level1" value={formData.state} onChange={updateField('state')} />
                    </label>
                  </div>
                  <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem' }}>
                    {cartItems.length > 0 ? (
                      <div style={{ display: 'grid', gap: 6, marginBottom: 10 }}>
                        {cartItems.map((item) => (
                          <div key={item.cartLineId || item.cartItemId || item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, color: '#334155' }}>
                            <span>{item.name} ({item.size || `${item.sizeMl || 50} mL`}) × {item.quantity}</span>
                            <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatRupees(cartItemUnitPrice(item) * (Number(item.quantity) || 0))}</span>
                          </div>
                        ))}
                        {totals.bundleDiscount > 0 && (
                          <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, color: '#334155' }}>
                              <span>Subtotal</span>
                              <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatRupees(totals.subtotal)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, color: '#166534' }}>
                              <span>Bundle discount ({Math.round(totals.bundleRate * 100)}%)</span>
                              <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>− {formatRupees(totals.bundleDiscount)}</span>
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div style={{ color: '#991B1B', fontSize: 13, marginBottom: 10 }}>Your cart is empty. Add a product before checkout.</div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', borderTop: '1px solid #E2E8F0', paddingTop: 10 }}>
                      <div>
                        <strong style={{ color: '#0B4DA2' }}>Order total</strong>
                        <div style={{ color: '#64748B', fontSize: 12 }}>Final total is calculated by the server.</div>
                      </div>
                      <strong style={{ color: '#F36F21', fontSize: '1.25rem' }}>₹ {orderTotal.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                  <button type="submit" disabled={isPaying || !cartItems.length} className="btn btn-orange btn-pill" style={{ width: '100%', padding: '0.9rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
                    {isPaying ? 'Creating your order...' : paymentConfigured === false ? 'Place Order' : 'Continue to Secure Payment'} <ArrowRight size={18} />
                  </button>
                </form>
              </>
            )}

            {paymentConfigured !== false && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#64748B', fontSize: 12, marginTop: '1rem' }}>
                <ShieldCheck size={16} color="#0B4DA2" /> Your payment details are entered only in Razorpay checkout and are not stored by this website.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
