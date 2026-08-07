import React from 'react';
import { Layers, Phone, Mail, MapPin, ArrowRight } from 'lucide-react';

export const Footer = ({ setActivePage, openQuoteModal }) => {
  return (
    <footer style={{ backgroundColor: '#0A192F', color: '#94A3B8', paddingTop: '4rem', paddingBottom: '2rem' }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.4fr 1fr 1fr 1.2fr',
          gap: '3rem',
          marginBottom: '3.5rem'
        }} className="footer-grid">
          
          {/* Column 1: Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #0B4DA2 0%, #0F4C81 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Layers size={22} color="#FFFFFF" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.1 }}>
                  fulcrum
                </div>
                <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#F36F21', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                  COSMOTECH
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem', color: '#94A3B8' }}>
              Fulcrum Cosmotech is a premier B2B aesthetic ecosystem connecting advanced medical technology, clinical skincare formulations, FAAAST Academy hands-on education, and turnkey clinic consulting.
            </p>

            <button
              onClick={() => openQuoteModal()}
              className="btn btn-orange btn-pill"
              style={{ fontSize: '0.85rem', padding: '0.5rem 1.25rem' }}
            >
              Request Quote <ArrowRight size={14} />
            </button>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Ecosystem Navigation
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
              <li><button onClick={() => setActivePage('home')} style={{ color: '#CBD5E1' }}>Home Platform</button></li>
              <li><button onClick={() => setActivePage('technology')} style={{ color: '#CBD5E1' }}>Aesthetic Technology</button></li>
              <li><button onClick={() => setActivePage('products')} style={{ color: '#CBD5E1' }}>Professional Skincare</button></li>
              <li><button onClick={() => setActivePage('academy')} style={{ color: '#CBD5E1' }}>FAAAST Academy</button></li>
              <li><button onClick={() => setActivePage('consulting')} style={{ color: '#CBD5E1' }}>Clinic Consulting</button></li>
              <li><button onClick={() => setActivePage('about')} style={{ color: '#CBD5E1' }}>About Fulcrum</button></li>
            </ul>
          </div>

          {/* Column 3: Aesthetic Technology */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Medical Systems
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
              <li><button onClick={() => setActivePage('technology')} style={{ color: '#CBD5E1' }}>808nm Diode Laser</button></li>
              <li><button onClick={() => setActivePage('technology')} style={{ color: '#CBD5E1' }}>CO2 Fractional Resurfacing</button></li>
              <li><button onClick={() => setActivePage('technology')} style={{ color: '#CBD5E1' }}>7D HIFU Contour Ultra</button></li>
              <li><button onClick={() => setActivePage('technology')} style={{ color: '#CBD5E1' }}>RF Microneedling Pro</button></li>
              <li><button onClick={() => setActivePage('technology')} style={{ color: '#CBD5E1' }}>PicoPulse Q-Switched Laser</button></li>
              <li><button onClick={() => setActivePage('technology')} style={{ color: '#CBD5E1' }}>HydroGlow 9-in-1 Aqua</button></li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Corporate Headquarters
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem', color: '#CBD5E1' }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <MapPin size={18} color="#F36F21" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                <span>Fulcrum Cosmotech Tower, Sector 44, Gurugram, NCR Delhi 122003, India</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Phone size={18} color="#F36F21" style={{ flexShrink: 0 }} />
                <a href="tel:+911245678987" style={{ color: '#FFFFFF', fontWeight: 600 }}>+91 124 567 8987</a>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Mail size={18} color="#F36F21" style={{ flexShrink: 0 }} />
                <span>info@fulcrumcosmotech.com</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid #1E293B',
          paddingTop: '1.75rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.825rem'
        }}>
          <div>
            © {new Date().getFullYear()} Fulcrum Cosmotech Pvt. Ltd. All rights reserved. Open-Source Ecosystem.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span style={{ color: '#64748B' }}>Privacy Policy</span>
            <span style={{ color: '#64748B' }}>Terms of Service</span>
            <span style={{ color: '#64748B' }}>Medical Disclaimer</span>
          </div>
        </div>

      </div>

      <style>{`
        @media (max-width: 992px) {
          .footer-grid { grid-template-columns: 1fr 1fr !important; gap: 2rem !important; }
        }
        @media (max-width: 576px) {
          .footer-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </footer>
  );
};
