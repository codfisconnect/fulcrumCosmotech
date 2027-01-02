import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Menu, X, FileText, ShoppingCart, Heart, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { FulcrumLogo } from './FulcrumLogo';
import { formatPersonName } from '../lib/formatName';

export const Navbar = ({ activePage, setActivePage, openQuoteModal, openAuthModal, openDashboardModal }) => {
 const { user, role, signOut } = useAuth();
  const { cartCount, openCart } = useCart();
  const { wishlistCount, openWishlist } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [productsDropdownOpen, setProductsDropdownOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const productsDropdownRef = useRef(null);
  const productsHoverOpenedAt = useRef(0);

  const productItems = [
    { id: 'products', label: 'Premium Products', desc: 'Skincare for everyday use' },
    { id: 'professional-skincare', label: 'Professional Products', desc: 'For doctors & clinics' }
  ];
  const productsActive = productItems.some((item) => item.id === activePage);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'technology', label: 'Technology' },
    { id: 'products-menu', label: 'Products', children: productItems },
    { id: 'academy', label: 'FAAAST Academy' },
    { id: 'consulting', label: 'Clinic Consulting' },
    { id: 'contact', label: 'Contact' }
  ];

  const handleNavClick = (pageId) => {
    setActivePage(pageId);
    setMobileMenuOpen(false);
    setProductsDropdownOpen(false);
    setMobileProductsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Close the Products dropdown on outside click or Escape
  useEffect(() => {
    if (!productsDropdownOpen) return undefined;
    const onPointerDown = (event) => {
      if (productsDropdownRef.current && !productsDropdownRef.current.contains(event.target)) {
        setProductsDropdownOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setProductsDropdownOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [productsDropdownOpen]);

  // Pre-expand Products in the mobile menu when already on a products page
  useEffect(() => {
    if (mobileMenuOpen && productsActive) setMobileProductsOpen(true);
  }, [mobileMenuOpen, productsActive]);

  const navLinkStyle = (isActive) => ({
    fontSize: '0.925rem',
    fontWeight: isActive ? 700 : 600,
    color: isActive ? '#FFFFFF' : '#CBD5E1',
    borderBottom: isActive ? '2px solid #F36F21' : '2px solid transparent',
    padding: '0.5rem 0',
    whiteSpace: 'nowrap',
    transition: 'var(--transition-fast)'
  });

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'linear-gradient(90deg, #020D24 0%, #041A42 55%, #06265C 100%)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      boxShadow: '0 4px 24px rgba(2, 13, 36, 0.45)',
      borderBottom: '1px solid rgba(56, 150, 255, 0.35)'
    }}>
      {/* Main Navbar */}
      <div className="container navbar-main" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '76px', paddingTop: '0.35rem', paddingBottom: '0.35rem', gap: '2rem' }}>
        {/* Brand Logo */}
        <div
          className="navbar-logo"
          onClick={() => handleNavClick('home')}
          style={{ cursor: 'pointer', flexShrink: 0, lineHeight: 0 }}
        >
          <FulcrumLogo height={64} />
        </div>

        {/* Navigation Links - Desktop */}
        <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', flex: 1, minWidth: 0 }}>
          {navItems.map((item) => item.children ? (
            <div
              key={item.id}
              ref={productsDropdownRef}
              className="navbar-products"
              style={{ position: 'relative' }}
              onMouseEnter={() => {
                if (!productsDropdownOpen) productsHoverOpenedAt.current = Date.now();
                setProductsDropdownOpen(true);
              }}
              onMouseLeave={() => setProductsDropdownOpen(false)}
              onFocus={() => setProductsDropdownOpen(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setProductsDropdownOpen(false);
              }}
            >
              <button
                className="navbar-link"
                onClick={() => {
                  // A tap fires hover-open then click; don't let that click
                  // immediately toggle it shut. A later click toggles.
                  if (Date.now() - productsHoverOpenedAt.current < 400) {
                    setProductsDropdownOpen(true);
                  } else {
                    setProductsDropdownOpen((open) => !open);
                  }
                }}
                aria-haspopup="true"
                aria-expanded={productsDropdownOpen}
                style={{ ...navLinkStyle(productsActive), display: 'inline-flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}
              >
                {item.label}
                <ChevronDown
                  size={15}
                  style={{ transition: 'transform 0.2s ease', transform: productsDropdownOpen ? 'rotate(180deg)' : 'none' }}
                />
              </button>

              {productsDropdownOpen && (
                <div
                  className="navbar-products-dropdown"
                  role="menu"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 10px)',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '272px',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    boxShadow: '0 18px 40px rgba(10, 25, 47, 0.16)',
                    border: '1px solid var(--border-light)',
                    padding: '0.5rem',
                    zIndex: 200
                  }}
                >
                  {/* Invisible bridge so hover does not drop between link and panel */}
                  <div style={{ position: 'absolute', top: '-12px', left: 0, right: 0, height: '12px' }} />
                  {item.children.map((child) => (
                    <button
                      key={child.id}
                      role="menuitem"
                      onClick={() => handleNavClick(child.id)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.7rem 0.85rem',
                        borderRadius: '10px',
                        backgroundColor: activePage === child.id ? '#EBF3FF' : 'transparent',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s ease'
                      }}
                      onMouseEnter={(event) => { event.currentTarget.style.backgroundColor = '#F1F7FF'; }}
                      onMouseLeave={(event) => { event.currentTarget.style.backgroundColor = activePage === child.id ? '#EBF3FF' : 'transparent'; }}
                    >
                      <span style={{ display: 'block', fontSize: '0.925rem', fontWeight: 700, color: activePage === child.id ? '#0B4DA2' : '#1E293B', whiteSpace: 'nowrap' }}>
                        {child.label}
                      </span>
                      <span style={{ display: 'block', fontSize: '0.78rem', color: '#64748B', marginTop: '0.15rem', whiteSpace: 'nowrap' }}>
                        {child.desc}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <button
              key={item.id}
              className="navbar-link"
              onClick={() => handleNavClick(item.id)}
              style={navLinkStyle(activePage === item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* User Actions: Cart + Auth Profile */}
        <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0 }}>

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
                  whiteSpace: 'nowrap',
                  cursor: 'pointer'
                }}
              >
                <User size={16} />
                <span>{role?.toLowerCase() === 'admin' ? 'Admin Executive' : (formatPersonName(user?.user_metadata?.full_name || '') || (user?.email || 'User').split('@')[0])}</span>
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
                  <div style={{ padding: '0.65rem 0.85rem', borderBottom: '1px solid rgba(148,163,184,0.25)', marginBottom: '0.5rem' }}>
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
              className="btn btn-pill navbar-signin"
              style={{ padding: '0.45rem 1.2rem', fontSize: '0.875rem', whiteSpace: 'nowrap', color: '#FFFFFF', border: '2px solid rgba(125, 211, 252, 0.85)', backgroundColor: 'rgba(11, 77, 162, 0.35)' }}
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
            {mobileMenuOpen ? <X size={24} color="#FFFFFF" /> : <Menu size={24} color="#FFFFFF" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{
          background: 'linear-gradient(180deg, #041A42 0%, #020D24 100%)',
          borderTop: '1px solid rgba(56, 150, 255, 0.35)',
          padding: '1rem 1.5rem 1.5rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem'
        }}>
          {navItems.map((item) => item.children ? (
            <div key={item.id} style={{ borderBottom: '1px solid rgba(148,163,184,0.25)' }}>
              <button
                onClick={() => setMobileProductsOpen((open) => !open)}
                aria-expanded={mobileProductsOpen}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  textAlign: 'left',
                  padding: '0.75rem 0',
                  minHeight: '48px',
                  fontSize: '1rem',
                  fontWeight: productsActive ? 700 : 500,
                  color: productsActive ? '#FFFFFF' : '#E2E8F0'
                }}
              >
                {item.label}
                <ChevronDown
                  size={18}
                  style={{ transition: 'transform 0.2s ease', transform: mobileProductsOpen ? 'rotate(180deg)' : 'none' }}
                />
              </button>
              {mobileProductsOpen && (
                <div style={{ display: 'flex', flexDirection: 'column', padding: '0 0 0.6rem 1rem' }}>
                  {item.children.map((child) => (
                    <button
                      key={child.id}
                      onClick={() => handleNavClick(child.id)}
                      style={{
                        textAlign: 'left',
                        padding: '0.65rem 0.5rem',
                        minHeight: '48px',
                        fontSize: '0.95rem',
                        fontWeight: activePage === child.id ? 700 : 500,
                        color: activePage === child.id ? '#FFFFFF' : '#CBD5E1',
                        borderLeft: activePage === child.id ? '3px solid #F36F21' : '3px solid rgba(148,163,184,0.4)'
                      }}
                    >
                      {child.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              style={{
                textAlign: 'left',
                padding: '0.75rem 0',
                minHeight: '48px',
                fontSize: '1rem',
                fontWeight: activePage === item.id ? 700 : 500,
                color: activePage === item.id ? '#FFFFFF' : '#E2E8F0',
                borderBottom: '1px solid rgba(148,163,184,0.25)'
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <style>{`
        /* Compact desktop navbar (small laptops / 1024px): single-line labels, no overflow */
        @media (min-width: 901px) and (max-width: 1200px) {
          .navbar-main { gap: 1.1rem !important; }
          .navbar-logo .fulcrum-logo-3d { height: 54px !important; }
          .desktop-nav { gap: 1.15rem !important; }
          .navbar-link { font-size: 0.83rem !important; }
          .navbar-actions { gap: 0.6rem !important; }
          .navbar-cart { width: 40px !important; height: 40px !important; }
          .navbar-signin { padding: 0.4rem 0.8rem !important; font-size: 0.8rem !important; }
        }
        @media (max-width: 900px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
        /* Compact mobile header: single 56px navbar row (utility bar removed) */
        @media (max-width: 640px) {
          .navbar-main {
            min-height: 56px !important;
            padding-top: 0.2rem !important; padding-bottom: 0.2rem !important;
            gap: 0.35rem !important;
          }
          .navbar-logo .fulcrum-logo-3d { height: 52px !important; } .navbar-main { min-height: 64px !important; }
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
          .navbar-signin { font-size: 0.72rem !important; padding: 0 0.6rem !important; }
          .navbar-logo .fulcrum-logo-3d { height: 48px !important; }
        }
      `}</style>
    </header>
  );
};
