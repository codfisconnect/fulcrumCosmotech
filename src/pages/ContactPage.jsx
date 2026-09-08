import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageSquare, Send, CheckCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { apiFetch } from '../lib/api';

export const ContactPage = () => {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: user?.user_metadata?.phone || '',
    subject: 'General B2B Enquiry',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // POST enquiry to Spring Boot backend
      try {
        await apiFetch('/api/enquiries', {
          method: 'POST',
          body: JSON.stringify({
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            subject: formData.subject,
            message: formData.message
          })
        });
      } catch (err) {
        console.error("Backend enquiry submission failed:", err);
      }

      if (isSupabaseConfigured) {
        await supabase.from('enquiries').insert([
          {
            user_id: user?.id || null,
            full_name: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            subject: formData.subject,
            message: formData.message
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
        <div className="section-header" style={{ marginBottom: '3.5rem' }}>
          <span className="text-eyebrow">GET IN TOUCH</span>
          <h1 className="heading-lg">Contact Fulcrum Cosmotech</h1>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            Reach out to our medical sales directors, technical support team, or FAAAST Academy advisors.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.2fr',
          gap: '3rem'
        }} className="contact-grid">
          
          {/* Contact Info Column */}
          <div>
            <h2 className="heading-md" style={{ color: '#0B4DA2', marginBottom: '1.25rem' }}>
              Corporate Headquarters
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2.5rem' }}>
              <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', backgroundColor: '#FFFFFF' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: '#FFF4EC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Phone size={22} color="#F36F21" />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>Phone / Hotline</div>
                  <a href="tel:+91449444301936" style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0B4DA2', display: 'block' }}>+91 44 94443 01936</a>
                  <a href="tel:+91449381112242" style={{ fontSize: '0.85rem', color: '#64748B', display: 'block', marginTop: '0.1rem' }}>Support: +91 44 93811 12242</a>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', backgroundColor: '#FFFFFF' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: '#EBF3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Mail size={22} color="#0B4DA2" />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>Email Address</div>
                  <a href="mailto:info@fulcrumcosmotech.com" style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0B4DA2', display: 'block' }}>info@fulcrumcosmotech.com</a>
                  <a href="mailto:fulcrumcosmotech@gmail.com" style={{ fontSize: '0.85rem', color: '#64748B', display: 'block', marginTop: '0.1rem' }}>fulcrumcosmotech@gmail.com</a>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'flex-start', gap: '1rem', backgroundColor: '#FFFFFF' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: '#FFF4EC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <MapPin size={22} color="#F36F21" />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600, marginBottom: '0.25rem' }}>Corporate Office</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.4 }}>
                    M/s Fulcrum Cosmotech<br />
                    Plot No. 11A, Ground Floor,<br />
                    1st Street, Mangali Nagar,<br />
                    Arumbakkam, Chennai 600 106
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'flex-start', gap: '1rem', backgroundColor: '#FFFFFF' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: '#EBF3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <MapPin size={22} color="#0B4DA2" />
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600, marginBottom: '0.25rem' }}>Factory Address</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.4 }}>
                    D.P No: 23-C,<br />
                    Sidco Industrial Estate,<br />
                    Thirumazhisai, Chennai 602107
                  </div>
                </div>
              </div>
            </div>

            {/* Instant WhatsApp Banner */}
            <div style={{ backgroundColor: '#25D366', color: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Instant WhatsApp Connect</div>
                <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>Chat directly with a product specialist</div>
              </div>
              <button
                onClick={() => window.open('https://wa.me/91449444301936?text=Hi%20Fulcrum%20Cosmotech,%20I%20have%20an%20enquiry.', '_blank')}
                style={{ backgroundColor: '#FFFFFF', color: '#128C7E', fontWeight: 800, padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-pill)', fontSize: '0.85rem' }}
              >
                Chat Now
              </button>
            </div>
          </div>

          {/* Form Column */}
          <div className="glass-card" style={{ padding: '2.25rem', backgroundColor: '#FFFFFF' }}>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#DCFCE7', color: '#166534', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                  <CheckCircle size={36} />
                </div>
                <h3 className="heading-md">Enquiry Sent!</h3>
                <p style={{ fontSize: '0.9rem', color: '#64748B', margin: '0.5rem 0 1.5rem 0' }}>
                  Thank you for reaching out. A Fulcrum Cosmotech representative will respond within 2 business hours.
                </p>
                <button onClick={() => setSubmitted(false)} className="btn btn-primary">Send Another Message</button>
              </div>
            ) : (
              <>
                <h2 className="heading-md" style={{ color: '#0B4DA2', marginBottom: '0.5rem' }}>Send Us a Message</h2>
                <p style={{ fontSize: '0.875rem', color: '#64748B', marginBottom: '1.5rem' }}>
                  Fill out the form below and our team will get back to you promptly.
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input type="text" name="fullName" required placeholder="Dr. Rajesh Varma" value={formData.fullName} onChange={handleChange} className="form-input" />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label">Email Address *</label>
                      <input type="email" name="email" required placeholder="doctor@clinic.com" value={formData.email} onChange={handleChange} className="form-input" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number *</label>
                      <input type="tel" name="phone" required placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} className="form-input" />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Subject *</label>
                    <select name="subject" value={formData.subject} onChange={handleChange} className="form-select">
                      <option value="General B2B Enquiry">General B2B Enquiry</option>
                      <option value="Device Pricing Quote">Device Pricing & Specs Quote</option>
                      <option value="FAAAST Academy Admissions">FAAAST Academy Admissions</option>
                      <option value="Turnkey Clinic Consulting">Turnkey Clinic Consulting</option>
                      <option value="Distribution Partnership">Distribution Partnership</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Message *</label>
                    <textarea name="message" required rows={4} placeholder="How can we assist your practice?" value={formData.message} onChange={handleChange} className="form-textarea" />
                  </div>

                  <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                    {submitting ? 'Sending...' : 'Send Message'} <Send size={16} />
                  </button>
                </form>
              </>
            )}
          </div>

        </div>
      </div>
      <style>{`
        @media (max-width: 992px) {
          .contact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
