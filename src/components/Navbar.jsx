import React, { useState } from 'react';
import { Phone, ShieldCheck, User, LogOut, Menu, X, ArrowRight, Layers, FileText, ShoppingCart, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { FulcrumLogo } from './FulcrumLogo';

export const Navbar = ({ activePage, setActivePage, openQuoteModal, openAuthModal, openDashboardModal }) => {
 const { user, role, signOut } = useAuth();
  const { cartCount, openCart } = useCart();
  const { wishlistCount, openWishlist } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'technology', label: 'Technology' },
    { id: 'products', label: 'Products' },
    { id: 'professional-skincare', label: 'Professional Skincare' },
    { id: 'academy', label: 'FAAAST Academy' },
    { id: 'consulting', label: 'Clinic Consulting' },
    { id: 'contact', label: 'Contact' }
  ];

  const handleNavClick = (pageId) => {
    setActivePage(pageId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backgroundColor: 'rgba(255, 255, 255, 0.94)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      boxShadow: '0 2px 14px rgba(10, 25, 47, 0.05)',
      borderBottom: '1px solid rgba(226, 232, 240, 0.8)'
    }}>
      {/* Top Utility Bar */}
      <div className="utility-bar" style={{ backgroundColor: '#0A192F', color: '#FFFFFF', fontSize: '0.8125rem', padding: '0.4rem 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <span className="utility-certified" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#94A3B8', whiteSpace: 'nowrap' }}>
              <ShieldCheck size={14} color="#F36F21" /> Certified B2B Aesthetic Ecosystem Partner
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <a 
              href="tel:+91449444301936" 
              className="utility-phone" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#E2E8F0', fontWeight: 600, transition: '0.2s', whiteSpace: 'nowrap' }}
            >
              <Phone size={14} color="#F36F21" /> <span className="utility-phone-number">+91 44 94443 01936</span>
            </a>
            
            <button
              className="utility-quote"
              onClick={() => openQuoteModal()}
              style={{
                backgroundColor: '#F36F21',
                color: '#FFFFFF',
                padding: '0.25rem 0.85rem', whiteSpace: 'nowrap', minHeight: '44px',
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
      <div className="container navbar-main" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '68px', paddingTop: '0.35rem', paddingBottom: '0.35rem', gap: '0.5rem' }}>
        {/* Brand Logo */}
        <div
          className="navbar-logo"
          onClick={() => handleNavClick('home')}
          style={{ cursor: 'pointer', flexShrink: 0, lineHeight: 0 }}
        >
          <FulcrumLogo height={56} variant="light" />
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

        {/* User Actions: Cart + Auth Profile */}
        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>

          {/* Wishlist Button */}
          <button
            className="navbar-cart navbar-wishlist"
            onClick={openWishlist}
            style={{
              position: 'relative',
              backgroundColor: '#FFF1F2',
              border: 'none',
              borderRadius: '50%',
              width: '44px',
              height: '44px', flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#E11D48',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            aria-label="Wishlist"
            title="View Wishlist"
          >
            <Heart size={20} fill={wishlistCount > 0 ? '#E11D48' : 'none'} />
            {wishlistCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  height: '18px',
                  minWidth: '18px',
                  borderRadius: '9999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                  boxShadow: '0 2px 6px rgba(225, 29, 72, 0.4)'
                }}
              >
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Shopping Cart Button */}
          <button
            className="navbar-cart"
            onClick={openCart}
            style={{
              position: 'relative',
              backgroundColor: '#EBF3FF',
              border: 'none',
              borderRadius: '50%',
              width: '44px',
              height: '44px', flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0B4DA2',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            aria-label="Shopping Cart"
            title="View Shopping Cart"
          >
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-2px',
                  backgroundColor: '#F36F21',
                  color: '#FFFFFF',
                  fontSize: '0.7rem',
                  fontWeight: 800,
                  height: '18px',
                  minWidth: '18px',
                  borderRadius: '9999px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                  boxShadow: '0 2px 6px rgba(243, 111, 33, 0.4)'
                }}
              >
                {cartCount}
              </span>
            )}
          </button>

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
                  backgroundColor: role?.toLowerCase() === 'admin' ? '#FFF4EC' : '#EBF3FF',
                  color: role?.toLowerCase() === 'admin' ? '#F36F21' : '#0B4DA2',
                  border: role?.toLowerCase() === 'admin' ? '1px solid #FDBA74' : 'none',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                <User size={16} />
                <span>{role?.toLowerCase() === 'admin' ? 'Admin Executive' : (user?.user_metadata?.full_name || (user?.email || 'User').split('@')[0])}</span>
              </button>

              {userDropdownOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '110%',
                  width: '280px',
                  maxWidth: 'calc(100vw - 32px)',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 10px 30px rgba(10, 25, 47, 0.15)',
                  padding: '0.5rem',
                  border: '1px solid var(--border-light)',
                  zIndex: 200
                }}>
                  <div style={{ padding: '0.65rem 0.85rem', borderBottom: '1px solid var(--border-light)', marginBottom: '0.5rem' }}>
                    <div style={{ fontSize: '0.725rem', fontWeight: 800, color: role?.toLowerCase() === 'admin' ? '#F36F21' : '#0B4DA2', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                      {role?.toLowerCase() === 'admin' ? 'ADMINISTRATOR' : 'CUSTOMER ACCOUNT'}
                    </div>
                    <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#1E293B', wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
                      {user?.email || 'User'}
                    </div>
                  </div>

                  {role?.toLowerCase() === 'admin' ? (
                    <>
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          setActivePage('admin-dashboard');
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '0.5rem 0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.875rem',
                          color: '#0B4DA2',
                          fontWeight: 700,
                          borderRadius: 'var(--radius-sm)'
                        }}
                      >
                        <FileText size={16} color="#F36F21" /> Admin Dashboard
                      </button>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          setActivePage('user-dashboard');
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '0.5rem 0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.875rem',
                          color: '#334155',
                          borderRadius: 'var(--radius-sm)'
                        }}
                      >
                        <User size={16} color="#0B4DA2" /> Customer View
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          setActivePage('user-dashboard');
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '0.5rem 0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.875rem',
                          color: '#0B4DA2',
                          fontWeight: 700,
                          borderRadius: 'var(--radius-sm)'
                        }}
                      >
                        <User size={16} color="#0B4DA2" /> My Dashboard
                      </button>
                    </>
                  )}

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
              className="btn btn-outline-blue btn-pill navbar-signin"
              style={{ padding: '0.45rem 1.2rem', fontSize: '0.875rem', whiteSpace: 'nowrap' }}
            >
              Sign In<span className="navbar-signin-extra"> / Sign Up</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ display: 'none', padding: '0.5rem', width: '44px', height: '44px', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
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
          .mobile-menu-btn { display: flex !important; }
        }
        /* Compact mobile header: slim utility strip + 56px navbar (~96px total,
           was ~126px of sticky chrome eating a quarter of the screen) */
        @media (max-width: 640px) {
          .utility-certified { display: none !important; }
          .utility-bar { padding: 0 !important; }
          .utility-bar .container {
            justify-content: space-between !important;
            height: 40px; gap: 0.75rem;
          }
          .utility-bar .container > div:last-child {
            flex: 1; justify-content: space-between !important;
          }
          .utility-phone {
            min-height: 40px !important; font-size: 0.78rem !important;
            letter-spacing: 0.01em;
          }
          .utility-phone-number { display: inline !important; }
          .utility-quote {
            min-height: 32px !important; height: 32px;
            padding: 0 0.8rem !important; font-size: 0.74rem !important;
          }
          .navbar-main {
            min-height: 56px !important;
            padding-top: 0.2rem !important; padding-bottom: 0.2rem !important;
            gap: 0.35rem !important;
          }
          .navbar-logo svg, .navbar-logo img { height: 46px !important; width: auto !important; }
          .navbar-actions { gap: 0.45rem !important; }
          .navbar-cart { width: 40px !important; height: 40px !important; }
          .navbar-cart svg { width: 19px; height: 19px; }
          .navbar-signin-extra { display: none !important; }
          .navbar-signin {
            padding: 0 0.75rem !important; font-size: 0.78rem !important;
            min-height: 40px !important; height: 40px;
          }
          .mobile-menu-btn { width: 40px !important; height: 44px !important; padding: 0 !important; }
        }
        @media (max-width: 370px) {
          .utility-phone { font-size: 0.72rem !important; }
          .navbar-signin { font-size: 0.72rem !important; padding: 0 0.6rem !important; }
          .navbar-logo svg, .navbar-logo img { height: 42px !important; }
        }
      `}</style>
    </header>
  );
};
