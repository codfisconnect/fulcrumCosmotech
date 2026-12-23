import React, { useState, useEffect } from 'react';
import { X, FileText, CheckCircle, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { INDIAN_CITIES } from '../data/indianCities';
import { b2bQuoteWhatsAppUrl } from '../lib/whatsapp';
import { apiFetch } from '../lib/api';
import { formatPersonName } from '../lib/formatName';

const fieldStyle = {
  width: '100%', minHeight: 48, padding: '0.85rem 1rem', border: '1px solid #CBD5E1',
  borderRadius: 10, fontSize: 16, color: '#0F172A', background: '#FFFFFF',
  boxSizing: 'border-box',
};
const labelStyle = { display: 'grid', gap: 7, color: '#334155', fontWeight: 700 };

export const QuoteModal = ({ isOpen, onClose, selectedDeviceName }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [cityOpen, setCityOpen] = useState(false);
  const [form, setForm] = useState({
    name: '', phone: '', city: '', state: '', requirement: '',
  });

  const cityMatches = INDIAN_CITIES.filter((c) =>
    c.city.toLowerCase().includes(cityQuery.trim().toLowerCase())).slice(0, 30);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || formatPersonName(user.user_metadata?.full_name || ''),
        phone: prev.phone || user.user_metadata?.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (selectedDeviceName) {
      setForm((prev) => ({ ...prev, requirement: selectedDeviceName }));
    }
  }, [selectedDeviceName]);

  useEffect(() => {
    if (isOpen) { setSubmitted(false); setError(''); }
  }, [isOpen]);

  if (!isOpen) return null;

  const update = (key) => (e) => setForm((c) => ({ ...c, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = formatPersonName(form.name);
    const digits = form.phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (name.length < 2) { setError('Please enter your full name.'); return; }
    if (!/^[6-9]\d{9}$/.test(digits)) { setError('Please enter a valid 10-digit Indian mobile number.'); return; }
    if (!form.city || !form.state) { setError('Please select your city from the dropdown.'); return; }
    const phone = `+91 ${digits}`;
    const requirement = form.requirement.trim();
    setLoading(true); setError('');
    // Record the lead in the backend/admin first (best effort) — the
    // request must go through even if the API call fails.
    try {
      await apiFetch('/api/quotes', {
        method: 'POST',
        body: JSON.stringify({
          fullName: name, name, phone,
          city: form.city, state: form.state,
          requirement, interestedDevice: requirement,
          source: 'B2B_QUOTE_FORM',
        }),
      });
    } catch (err) { /* primary channel still opens below */ }
    setLoading(false);
    setSubmitted(true);
    window.open(
      b2bQuoteWhatsAppUrl({ name, phone, city: form.city, state: form.state, requirement }),
      '_blank', 'noopener',
    );
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem' }}>
        <button onClick={onClose} className="modal-close-btn" aria-label="Close">
          <X size={22} />
        </button>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', backgroundColor: '#DCFCE7',
              color: '#166534', display: 'inline-flex', alignItems: 'center',
              justifyContent: 'center', marginBottom: '1rem',
            }}>
              <CheckCircle size={36} />
            </div>
            <h3 className="heading-md">Request Submitted</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748B', margin: '0.5rem 0 1.5rem' }}>
              Thank you, <strong>{formatPersonName(form.name)}</strong>. Our team will contact you shortly.
            </p>
            <button onClick={onClose} className="btn btn-primary">Done</button>
          </div>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 48, height: 48, borderRadius: 12, backgroundColor: '#FFF4EC',
                color: '#F36F21', marginBottom: '0.75rem',
              }}>
                <FileText size={24} />
              </div>
              <h3 className="heading-md">Request B2B Quote</h3>
              <p style={{ fontSize: '0.875rem', color: '#64748B', marginTop: '0.25rem' }}>
                Share your details — our team will contact you with pricing.
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
              <label style={labelStyle}>Full Name
                <input required maxLength={120} autoComplete="name" placeholder="Your full name"
                  style={fieldStyle} value={form.name} onChange={update('name')}
                  onBlur={(e) => setForm((c) => ({ ...c, name: formatPersonName(e.target.value) }))} />
              </label>
              <label style={labelStyle}>Phone Number
                <input required type="tel" inputMode="tel" autoComplete="tel" maxLength={16}
                  placeholder="+91 98765 43210" style={fieldStyle}
                  value={form.phone} onChange={update('phone')} />
              </label>
              <div style={{ ...labelStyle, position: 'relative' }}>
                <label htmlFor="quote-city">City</label>
                <input
                  id="quote-city" required autoComplete="off" placeholder="Start typing your city…"
                  style={fieldStyle} value={cityOpen ? cityQuery : (form.city || cityQuery)}
                  onFocus={() => { setCityQuery(form.city || ''); setCityOpen(true); }}
                  onChange={(e) => { setCityQuery(e.target.value); setCityOpen(true); setForm((c) => ({ ...c, city: '', state: '' })); }}
                  onBlur={() => setTimeout(() => setCityOpen(false), 200)}
                />
                {cityOpen && (
                  <ul role="listbox" aria-label="Cities" style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 30, margin: '4px 0 0',
                    padding: 4, listStyle: 'none', background: '#FFFFFF', border: '1px solid #CBD5E1',
                    borderRadius: 12, boxShadow: '0 16px 40px rgba(15,23,42,0.16)',
                    maxHeight: 264, overflowY: 'auto', WebkitOverflowScrolling: 'touch',
                  }}>
                    {cityMatches.length ? cityMatches.map((c) => (
                      <li key={`${c.city}-${c.state}`}>
                        <button type="button" role="option" aria-selected={form.city === c.city && form.state === c.state}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => { setForm((cur) => ({ ...cur, city: c.city, state: c.state })); setCityQuery(c.city); setCityOpen(false); }}
                          style={{
                            display: 'flex', justifyContent: 'space-between', gap: 12, width: '100%', minHeight: 48,
                            alignItems: 'center', padding: '0.7rem 0.85rem', border: 0, borderRadius: 8,
                            background: 'transparent', color: '#0F172A', fontSize: 16, textAlign: 'left', cursor: 'pointer',
                          }}>
                          <span style={{ fontWeight: 700 }}>{c.city}</span>
                          <span style={{ color: '#64748B', fontSize: 14 }}>{c.state}</span>
                        </button>
                      </li>
                    )) : <li style={{ padding: '0.8rem 0.85rem', color: '#64748B', fontWeight: 500 }}>No matching city — try another spelling.</li>}
                  </ul>
                )}
              </div>
              <label style={labelStyle}>State
                <input readOnly aria-readonly="true" placeholder="Auto-filled from your city"
                  style={{ ...fieldStyle, background: '#F1F5F9', color: '#475569' }} value={form.state} />
              </label>
              <label style={labelStyle}>Requirement / Product Interested In
                <input maxLength={200} placeholder="e.g. Laser machine, skincare range…"
                  style={fieldStyle} value={form.requirement} onChange={update('requirement')} />
              </label>

              {error && <p role="alert" style={{ color: '#B91C1C', fontSize: 13, margin: 0 }}>{error}</p>}
              <button type="submit" disabled={loading} className="btn btn-orange"
                style={{ width: '100%', minHeight: 52, fontSize: 16 }}>
                {loading ? 'Submitting…' : 'Submit Request'} <Send size={16} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
