import React from 'react';
import { Layers, Phone, Mail, MapPin, ArrowRight, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react';
import { FulcrumLogo } from './FulcrumLogo';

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
          <div className="footer-brand">
            <div style={{ marginBottom: '1.25rem' }} onClick={() => setActivePage('home')}>
              <FulcrumLogo height={72} variant="dark" />
            </div>

            <p className="footer-desc" style={{ fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem', color: '#94A3B8' }}>
              Fulcrum Cosmotech is a premier B2B aesthetic ecosystem connecting advanced medical technology, clinical skincare formulations, and FAAAST Academy hands-on education.
            </p>

            <button
              onClick={() => openQuoteModal()}
              className="btn btn-orange btn-pill"
              style={{ fontSize: '0.85rem', padding: '0.5rem 1.25rem' }}
            >
              Request Quote <ArrowRight size={14} />
            </button>

            {/* Social Media Links */}
            <div className="footer-socials" style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8' }} aria-label="Facebook"><Facebook size={18} /></a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8' }} aria-label="Twitter"><Twitter size={18} /></a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8' }} aria-label="LinkedIn"><Linkedin size={18} /></a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ color: '#94A3B8' }} aria-label="Instagram"><Instagram size={18} /></a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="footer-col-nav">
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
          <div className="footer-col-medical">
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
          <div className="footer-col-contact">
            <h4 style={{ color: '#FFFFFF', fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Corporate Headquarters
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem', color: '#CBD5E1' }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <MapPin size={18} color="#F36F21" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                <span>
                  Plot No. 11A, Ground Floor, 1st Street, Mangali Nagar, Arumbakkam, Chennai 600 106
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Phone size={18} color="#F36F21" style={{ flexShrink: 0 }} />
                <a href="tel:+91449444301936" style={{ color: '#FFFFFF', fontWeight: 600 }}>+91 44 94443 01936</a>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <Mail size={18} color="#F36F21" style={{ flexShrink: 0, marginTop: '0.2rem' }} />
                <div style={{ minWidth: '0' }}>
                  <a href="mailto:info@fulcrumcosmotech.com" style={{ color: '#CBD5E1', display: 'block', fontSize: '0.875rem', lineHeight: '1.4', overflowWrap: 'break-word', wordBreak: 'break-word' }}>info@fulcrumcosmotech.com</a>
                  <a href="mailto:fulcrumcosmotech@gmail.com" style={{ color: '#CBD5E1', display: 'block', fontSize: '0.8rem', marginTop: '0.25rem', lineHeight: '1.4', overflowWrap: 'break-word', wordBreak: 'break-word' }}>fulcrumcosmotech@gmail.com</a>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom" style={{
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
          <div className="footer-legal" style={{ display: 'flex', gap: '1.5rem' }}>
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
        @media (max-width: 768px) {
          /* Compact mobile footer (was ~1.5 screens of sparse links) */
          footer { padding-top: 2rem !important; }
          .footer-desc { display: none !important; }
          .footer-col-medical { display: none !important; }
          .footer-grid {
            grid-template-columns: 1fr !important;
            gap: 1.4rem !important;
            margin-bottom: 1.4rem !important;
          }
          .footer-brand { text-align: center; }
          .footer-brand > div:first-child { margin-bottom: 0.85rem !important; }
          .footer-brand > div:first-child svg, .footer-brand > div:first-child img { height: 60px !important; width: auto !important; }
          .footer-brand .btn { min-height: 44px !important; padding: 0.55rem 1.4rem !important; }
          .footer-socials {
            margin-top: 1rem !important; gap: 0.5rem !important;
            justify-content: center;
          }
          .footer-grid h4 {
            font-size: 0.92rem !important; margin-bottom: 0.6rem !important;
            letter-spacing: 0.02em;
          }
          .footer-col-nav ul {
            display: grid !important;
            grid-template-columns: 1fr 1fr;
            gap: 0 1rem !important;
          }
          .footer-col-nav ul button {
            min-height: 40px !important; padding: 0.3rem 0 !important;
            font-size: 0.88rem; text-align: left;
          }
          .footer-col-contact > div { gap: 0.45rem !important; font-size: 0.87rem !important; }
          .footer-col-contact a[href^="tel:"], .footer-col-contact a[href^="mailto:"] {
            min-height: 36px !important;
          }
          .footer-bottom {
            padding-top: 1.1rem !important;
            flex-direction: column; text-align: center;
            gap: 0.55rem !important; font-size: 0.78rem !important;
            line-height: 1.5;
          }
          .footer-legal { justify-content: center; flex-wrap: wrap; gap: 0.4rem 1.1rem !important; }
        }
      `}</style>
    </footer>
  );
};
