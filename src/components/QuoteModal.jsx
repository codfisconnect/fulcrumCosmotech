import React, { useState, useEffect } from 'react';
import { X, FileText, CheckCircle, Send } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured, localAuthStore } from '../lib/supabase';
import { REAL_TECHNOLOGIES } from '../data/realData';
import { apiFetch } from '../lib/api';

export const QuoteModal = ({ isOpen, onClose, selectedDeviceName }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    clinicName: '',
    city: '',
    interestedDevice: REAL_TECHNOLOGIES[0].name,
    notes: ''
  });

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.user_metadata?.full_name || '',
        email: user.email || '',
        phone: user.user_metadata?.phone || '',
        clinicName: user.user_metadata?.clinic_name || ''
      }));
    }
  }, [user]);

  useEffect(() => {
    if (selectedDeviceName) {
      setFormData(prev => ({ ...prev, interestedDevice: selectedDeviceName }));
    }
  }, [selectedDeviceName]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // POST quote request to Spring Boot backend
      try {
        await apiFetch('/api/quotes', {
          method: 'POST',
          body: JSON.stringify({
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            clinicName: formData.clinicName,
            city: formData.city,
            interestedDevice: formData.interestedDevice,
            notes: formData.notes
          })
        });
      } catch (err) {
        console.error("Backend quote submission failed:", err);
      }

      if (isSupabaseConfigured) {
        await supabase.from('quote_requests').insert([
          {
            user_id: user?.id || null,
            full_name: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            clinic_name: formData.clinicName,
            city: formData.city,
            interested_device: formData.interestedDevice,
            notes: formData.notes
          }
        ]);
      }
      
      // Save to local store for demo persistence
      localAuthStore.saveQuote({
        user_id: user?.id || null,
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        clinic_name: formData.clinicName,
        city: formData.city,
        interested_device: formData.interestedDevice,
        notes: formData.notes
      });

      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem' }}>
        <button
          onClick={onClose}
          style={{ position: 'absolute', right: '1.25rem', top: '1.25rem', color: '#64748B' }}
        >
          <X size={22} />
        </button>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#DCFCE7',
              color: '#166534',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}>
              <CheckCircle size={36} />
            </div>
            <h3 className="heading-md">Quote Request Received!</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748B', margin: '0.5rem 0 1.5rem 0' }}>
              Thank you, <strong>{formData.fullName}</strong>. Our senior medical technology consultant will contact you within 2 business hours with B2B pricing and specifications for <strong>{formData.interestedDevice}</strong>.
            </p>
            <button onClick={handleReset} className="btn btn-primary">
              Done & Return
            </button>
          </div>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: '#FFF4EC',
                color: '#F36F21',
                marginBottom: '0.75rem'
              }}>
                <FileText size={24} />
              </div>
              <h3 className="heading-md">Request Price Quote</h3>
              <p style={{ fontSize: '0.875rem', color: '#64748B', marginTop: '0.25rem' }}>
                Get official B2B pricing, ROI calculations & clinical specifications
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Interested Equipment / Machine *</label>
                <select
                  name="interestedDevice"
                  value={formData.interestedDevice}
                  onChange={handleChange}
                  className="form-select"
                >
                  {REAL_TECHNOLOGIES.map((tech) => (
                    <option key={tech.id} value={tech.name}>
                      {tech.name} ({tech.category})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    placeholder="Dr. Rajesh Varma"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="doctor@clinic.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">City / State *</label>
                  <input
                    type="text"
                    name="city"
                    required
                    placeholder="New Delhi, Delhi"
                    value={formData.city}
                    onChange={handleChange}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Clinic / Hospital Name</label>
                <input
                  type="text"
                  name="clinicName"
                  placeholder="Aura Aesthetics Center"
                  value={formData.clinicName}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Additional Clinical Notes or Questions</label>
                <textarea
                  name="notes"
                  rows={3}
                  placeholder="Please include delivery timeline and warranty terms..."
                  value={formData.notes}
                  onChange={handleChange}
                  className="form-textarea"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-orange"
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                {loading ? 'Submitting...' : 'Submit Official Quote Request'} <Send size={16} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
