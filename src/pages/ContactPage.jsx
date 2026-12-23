import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageSquare, Send, CheckCircle, Navigation } from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiFetch } from '../lib/api';
import { formatPersonName } from '../lib/formatName';
import { whatsappQuoteUrl } from '../lib/whatsapp';

const CORPORATE_OFFICE_ADDRESS =
  'M/s Fulcrum Cosmotech, Plot No. 11A, Ground Floor, 1st Street, Mangali Nagar, Arumbakkam, Chennai 600 106';
const FACTORY_ADDRESS =
  'D.P No: 23-C, Sidco Industrial Estate, Thirumazhisai, Chennai 602107';

const mapEmbedUrl = (address) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
const directionsUrl = (address) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export const ContactPage = () => {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Always start empty — never prefill with account or sample values.
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await apiFetch('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          fullName: formatPersonName(formData.fullName),
          email: formData.email,
          phone: formData.phone,
          subject: formData.subject,
          message: formData.message,
        }),
      });
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Unable to send your message. Please try again.');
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
                  <a href="tel:+919444301936" style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0B4DA2', display: 'block' }}>+91 94443 01936</a>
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
            <div style={{ background: 'linear-gradient(135deg, #1E6B34 0%, #144D24 100%)', color: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Chat With Our Team</div>
                <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>Chat directly with a product specialist</div>
              </div>
              <button
                onClick={() => window.open(whatsappQuoteUrl(null), '_blank')}
                style={{ backgroundColor: '#FFFFFF', color: '#144D24', fontWeight: 800, padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-pill)', fontSize: '0.85rem' }}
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
                    <input type="text" name="fullName" required placeholder="Your full name" value={formData.fullName} onChange={handleChange}
                        onBlur={(e) => setFormData((p) => ({ ...p, fullName: formatPersonName(e.target.value) }))} className="form-input" />
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Email Address *</label>
                      <input type="email" name="email" required placeholder="you@example.com" value={formData.email} onChange={handleChange} className="form-input" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number *</label>
                      <input type="tel" name="phone" required placeholder="Your phone number" value={formData.phone} onChange={handleChange} className="form-input" />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Subject *</label>
                    <select name="subject" required value={formData.subject} onChange={handleChange} className="form-select">
                      <option value="" disabled>Select a subject</option>
                      <option value="General B2B Enquiry">General B2B Enquiry</option>
                      <option value="Device Pricing Quote">Device Pricing & Specs Quote</option>
                      <option value="FAAAST Academy Admissions">FAAAST Academy Admissions</option>
                      <option value="Turnkey Clinic Consulting">Turnkey Clinic Consulting</option>
                      <option value="Distribution Partnership">Distribution Partnership</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Message *</label>
                    <textarea name="message" required rows={4} placeholder="Write your message" value={formData.message} onChange={handleChange} className="form-textarea" />
                  </div>

                  {error && <p role="alert" style={{ color: '#B91C1C', fontSize: 13 }}>{error}</p>}
                  <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                    {submitting ? 'Sending...' : 'Send Message'} <Send size={16} />
                  </button>
                </form>
              </>
            )}
          </div>

        </div>

        {/* Google Map — Corporate Office */}
        <div className="glass-card contact-map-card" style={{ marginTop: '3rem', padding: '1.25rem', backgroundColor: '#FFFFFF' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <h2 className="heading-md" style={{ color: '#0B4DA2', marginBottom: '0.25rem' }}>Find Us</h2>
              <p style={{ fontSize: '0.875rem', color: '#64748B', margin: 0 }}>{CORPORATE_OFFICE_ADDRESS}</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <a
                href={directionsUrl(CORPORATE_OFFICE_ADDRESS)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
              >
                <Navigation size={16} /> Get Directions
              </a>
              <a
                href={directionsUrl(FACTORY_ADDRESS)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', border: '1.5px solid #0B4DA2', color: '#0B4DA2', fontWeight: 700 }}
              >
                <MapPin size={16} /> Factory Directions
              </a>
            </div>
          </div>
          <iframe
            title="Fulcrum Cosmotech Corporate Office location on Google Maps"
            src={mapEmbedUrl(CORPORATE_OFFICE_ADDRESS)}
            className="contact-map-frame"
            style={{ width: '100%', border: 0, borderRadius: 'var(--radius-md)', display: 'block' }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
      <style>{`
        .contact-map-frame { height: 360px; }
        @media (max-width: 992px) {
          .contact-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          .contact-map-frame { height: 280px; }
          .contact-map-card { padding: 1rem !important; margin-top: 2rem !important; }
        }
      `}</style>
    </div>
  );
};
