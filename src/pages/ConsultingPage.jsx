import React, { useState } from 'react';
import { REAL_CONSULTING_SERVICES } from '../data/realData';
import { Building2, CheckCircle2, ArrowRight, Phone, Send, X, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured, localAuthStore } from '../lib/supabase';

export const ConsultingPage = () => {
  const { user } = useAuth();
  const [activeConsultModal, setActiveConsultModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: user?.user_metadata?.phone || '',
    city: '',
    projectScope: 'New Aesthetic Clinic Setup'
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (isSupabaseConfigured) {
        await supabase.from('enquiries').insert([
          {
            user_id: user?.id || null,
            full_name: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            subject: `Consulting Booking: ${formData.projectScope}`,
            message: `City: ${formData.city}. Scope: ${formData.projectScope}`
          }
        ]);
      }

      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: '#F8FAFC' }}>
      <div className="container">
        
        {/* Header */}
        <div className="section-header" style={{ marginBottom: '3rem' }}>
          <span className="text-eyebrow">TURNKEY PRACTICE CONSULTING</span>
          <h1 className="heading-lg">Aesthetic Clinic Setup & Growth Blueprint</h1>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            From floor layout design to medical device ROI optimization, we provide end-to-end consulting for new and expanding clinics.
          </p>
        </div>

        {/* Consulting Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '2rem'
        }} className="consult-grid">
          {REAL_CONSULTING_SERVICES.map((srv) => (
            <div key={srv.id} className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: '#FFF4EC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem'
              }}>
                <Building2 size={24} color="#F36F21" />
              </div>

              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
                {srv.serviceTitle}
              </h3>

              <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                {srv.summary}
              </p>

              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.5rem' }}>Key Deliverables:</div>
                <ul style={{ listStyle: 'none' }}>
                  {srv.deliverables.map((item, idx) => (
                    <li key={idx} style={{ fontSize: '0.825rem', color: '#475569', display: 'flex', alignItems: 'flex-start', gap: '0.4rem', marginBottom: '0.35rem' }}>
                      <CheckCircle2 size={15} color="#F36F21" style={{ flexShrink: 0, marginTop: '0.15rem' }} /> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div style={{ marginTop: 'auto' }}>
                <button
                  onClick={() => {
                    setActiveConsultModal(srv);
                    setSubmitted(false);
                  }}
                  className="btn btn-orange"
                  style={{ width: '100%', padding: '0.65rem 1rem', fontSize: '0.85rem' }}
                >
                  Book Business Consultation <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Consultation Modal */}
        {activeConsultModal && (
          <div className="modal-overlay" onClick={() => setActiveConsultModal(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '540px' }}>
              <button onClick={() => setActiveConsultModal(null)} style={{ position: 'absolute', right: '1.25rem', top: '1.25rem', color: '#64748B' }}>
                <X size={22} />
              </button>

              {submitted ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#DCFCE7', color: '#166534', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                    <CheckCircle2 size={36} />
                  </div>
                  <h3 className="heading-md">Consultation Scheduled!</h3>
                  <p style={{ fontSize: '0.9rem', color: '#64748B', margin: '0.5rem 0 1.5rem 0' }}>
                    Thank you, <strong>{formData.fullName}</strong>. Our senior clinic setup director will reach out within 24 hours to schedule your strategy session for <strong>{activeConsultModal.serviceTitle}</strong>.
                  </p>
                  <button onClick={() => setActiveConsultModal(null)} className="btn btn-primary">Close Window</button>
                </div>
              ) : (
                <>
                  <h3 className="heading-md" style={{ color: '#0B4DA2', marginBottom: '0.25rem' }}>Schedule Strategy Consultation</h3>
                  <p style={{ fontSize: '0.85rem', color: '#F36F21', fontWeight: 700, marginBottom: '1.25rem' }}>{activeConsultModal.serviceTitle}</p>

                  <form onSubmit={handleSubmit}>
                    <div className="form-group">
                      <label className="form-label">Full Name *</label>
                      <input type="text" name="fullName" required placeholder="Dr. Rajesh Varma" value={formData.fullName} onChange={handleChange} className="form-input" />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group">
                        <label className="form-label">Phone *</label>
                        <input type="tel" name="phone" required placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} className="form-input" />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email *</label>
                        <input type="email" name="email" required placeholder="doctor@clinic.com" value={formData.email} onChange={handleChange} className="form-input" />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Clinic Location / City *</label>
                      <input type="text" name="city" required placeholder="New Delhi" value={formData.city} onChange={handleChange} className="form-input" />
                    </div>

                    <button type="submit" disabled={submitting} className="btn btn-orange" style={{ width: '100%', marginTop: '0.5rem' }}>
                      {submitting ? 'Scheduling...' : 'Confirm Consultation Booking'} <Send size={16} />
                    </button>
                  </form>
                </>
              )}

            </div>
          </div>
        )}

      </div>
      <style>{`
        @media (max-width: 992px) {
          .consult-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 600px) {
          .consult-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
