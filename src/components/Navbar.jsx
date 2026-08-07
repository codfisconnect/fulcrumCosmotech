import React, { useState } from 'react';
import { Phone, ShieldCheck, User, LogOut, Menu, X, ArrowRight, Layers, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({ activePage, setActivePage, openQuoteModal, openAuthModal, openDashboardModal }) => {
  const { user, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'technology', label: 'Technology' },
    { id: 'products', label: 'Products' },
    { id: 'academy', label: 'FAAAST Academy' },
    { id: 'consulting', label: 'Clinic Consulting' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact Us' }
  ];

  const handleNavClick = (pageId) => {
    setActivePage(pageId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100, backgroundColor: '#FFFFFF', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
      {/* Top Utility Bar */}
      <div style={{ backgroundColor: '#0A192F', color: '#FFFFFF', fontSize: '0.8125rem', padding: '0.4rem 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94A3B8' }}>
              <ShieldCheck size={14} color="#F36F21" /> Certified B2B Aesthetic Ecosystem Partner
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <a 
              href="tel:+911245678987" 
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#E2E8F0', fontWeight: 600, transition: '0.2s' }}
            >
              <Phone size={14} color="#F36F21" /> +91 124 567 8987
            </a>
            
            <button 
              onClick={() => openQuoteModal()}
              style={{
                backgroundColor: '#F36F21',
                color: '#FFFFFF',
                padding: '0.25rem 0.85rem',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                cursor: 'pointer'
              }}
            >
              Get a Quote <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '76px' }}>
        {/* Brand Logo */}
        <div 
          onClick={() => handleNavClick('home')} 
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #0B4DA2 0%, #0F4C81 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(11,77,162,0.25)'
          }}>
            <Layers size={24} color="#FFFFFF" />
          </div>
          <div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0B4DA2', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
              fulcrum
            </div>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#F36F21', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
              COSMOTECH
            </div>
          </div>
        </div>

        {/* Navigation Links - Desktop */}
        <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              style={{
                fontSize: '0.925rem',
                fontWeight: activePage === item.id ? 700 : 600,
                color: activePage === item.id ? '#0B4DA2' : '#334155',
                borderBottom: activePage === item.id ? '2px solid #F36F21' : '2px solid transparent',
                padding: '0.5rem 0',
                transition: 'var(--transition-fast)'
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* User Auth Action & Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {user ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.4rem 0.85rem',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: '#EBF3FF',
                  color: '#0B4DA2',
                  fontWeight: 700,
                  fontSize: '0.875rem'
                }}
              >
                <User size={16} />
                <span>{user.user_metadata?.full_name || user.email.split('@')[0]}</span>
              </button>

              {userDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '110%',
                  width: '220px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-lg)',
                  padding: '0.5rem',
                  border: '1px solid var(--border-light)',
                  zIndex: 200
                }}>
                  <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--border-light)', marginBottom: '0.5rem' }}>
                    <div style={{ fontSize: '0.8rem', color: '#64748B' }}>Signed in as</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0B4DA2', truncate: 'true' }}>{user.email}</div>
                  </div>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      openDashboardModal();
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.5rem 0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.875rem',
                      color: '#1E293B',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    <FileText size={16} color="#0B4DA2" /> My Enquiries & Quotes
                  </button>

                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      signOut();
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.5rem 0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontSize: '0.875rem',
                      color: '#EF4444',
                      borderRadius: 'var(--radius-sm)',
                      marginTop: '0.25rem'
                    }}
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={openAuthModal}
              className="btn btn-outline-blue btn-pill"
              style={{ padding: '0.45rem 1.2rem', fontSize: '0.875rem' }}
            >
              Sign In / Sign Up
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ display: 'none', padding: '0.5rem' }}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} color="#0B4DA2" /> : <Menu size={24} color="#0B4DA2" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid var(--border-light)',
          padding: '1rem 1.5rem 1.5rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              style={{
                textAlign: 'left',
                padding: '0.75rem 0',
                fontSize: '1rem',
                fontWeight: activePage === item.id ? 700 : 500,
                color: activePage === item.id ? '#0B4DA2' : '#334155',
                borderBottom: '1px solid var(--border-light)'
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </header>
  );
};
