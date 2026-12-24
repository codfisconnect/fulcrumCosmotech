import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { DataProvider, useData } from './context/DataContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { QuoteModal } from './components/QuoteModal';
import { UserDashboardModal } from './components/UserDashboardModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';

import { HomePage } from './pages/HomePage';
import { TechnologyPage } from './pages/TechnologyPage';
import { ProductsPage } from './pages/ProductsPage';
import { AcademyPage } from './pages/AcademyPage';
import { ConsultingPage } from './pages/ConsultingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SkincareDetailPage } from './pages/SkincareDetailPage';
import { UserDashboard } from './pages/UserDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AccessProgramsPage } from './pages/AccessProgramsPage';

import './styles/index.css';

export function AppContent({ activePage, setActivePage }) {
  const { 
    user, role, isAdmin, loading: authLoading, authModalOpen, setAuthModalOpen, 
    onLoginSuccessCallback, setOnLoginSuccessCallback 
  } = useAuth();
  const { products, technologies } = useData();
  const [selectedProductSlug, setSelectedProductSlug] = useState('');
  const [selectedSkincareSlug, setSelectedSkincareSlug] = useState('');
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [dashboardModalOpen, setDashboardModalOpen] = useState(false);
  const [selectedDeviceForQuote, setSelectedDeviceForQuote] = useState('');
  const [partnerPillHidden, setPartnerPillHidden] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState('user');
  const openAuthModal = (mode = 'user') => { setAuthInitialMode(mode); setAuthModalOpen(true); };

  // The floating channel-partner pill must never cover footer content:
  // fade it out as soon as the footer enters the viewport.
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setPartnerPillHidden(entry.isIntersecting),
      { rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, [activePage]);

  // Handle browser URL navigation mapping on mount & popstate
  useEffect(() => {
    const handleUrlChange = () => {
      const path = window.location.pathname;
      if (path === '/' || path === '/home') {
        setActivePage('home');
      } else if (path === '/professional-skincare') {
        setActivePage('professional-skincare');
      } else if (path === '/channel-partner') {
        setActivePage('channel-partner');
      } else if (path === '/products') {
        setActivePage('products');
      } else if (path === '/technology') {
        setActivePage('technology');
      } else if (path === '/dashboard') {
        setActivePage('user-dashboard');
      } else if (path === '/admin/dashboard') {
        setActivePage('admin-dashboard');
      } else if (path.startsWith('/products/')) {
        const slug = path.replace('/products/', '');
        const isSkincare = products.some(p => p.slug === slug || p.id === slug);
        const isDevice = technologies.some(t => t.slug === slug || t.id === slug);
        if (isSkincare) {
          setSelectedSkincareSlug(slug);
          setActivePage('skincare-detail');
        } else if (isDevice) {
          setSelectedProductSlug(slug);
          setActivePage('product-detail');
        } else {
          setActivePage('home');
        }
      } else if (path === '/about') {
        setActivePage('about');
      } else if (path === '/contact') {
        setActivePage('contact');
      } else if (path === '/academy') {
        setActivePage('academy');
      } else if (path === '/consulting') {
        setActivePage('consulting');
      } else {
        setActivePage('home');
      }
    };

    handleUrlChange();
    window.addEventListener('popstate', handleUrlChange);
    return () => window.removeEventListener('popstate', handleUrlChange);
  }, [products, technologies]);

  // Synchronize state changes back to window history pathname
  useEffect(() => {
    let expectedPath = '/';
    if (activePage === 'home') expectedPath = '/';
    else if (activePage === 'products') expectedPath = '/products';
    else if (activePage === 'technology') expectedPath = '/technology';
    else if (activePage === 'professional-skincare') expectedPath = '/professional-skincare';
    else if (activePage === 'channel-partner') expectedPath = '/channel-partner';
    else if (activePage === 'user-dashboard' || activePage === 'dashboard') expectedPath = '/dashboard';
    else if (activePage === 'admin-dashboard' || activePage === 'admin/dashboard') expectedPath = '/admin/dashboard';
    else if (activePage === 'about') expectedPath = '/about';
    else if (activePage === 'contact') expectedPath = '/contact';
    else if (activePage === 'academy') expectedPath = '/academy';
    else if (activePage === 'consulting') expectedPath = '/consulting';
    else if (activePage === 'product-detail') expectedPath = `/products/${selectedProductSlug}`;
    else if (activePage === 'skincare-detail') expectedPath = `/products/${selectedSkincareSlug}`;

    if (window.location.pathname !== expectedPath) {
      window.history.pushState(null, '', expectedPath);
    }
  }, [activePage, selectedProductSlug, selectedSkincareSlug]);

  // Scroll to top on page navigation
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activePage, selectedProductSlug, selectedSkincareSlug]);

  // Guard routes for unauthenticated users
  useEffect(() => {
    const isDashboard = activePage === 'user-dashboard' || activePage === 'dashboard' || activePage === 'admin-dashboard' || activePage === 'admin/dashboard';
    if (isDashboard && !authLoading && !user) {
      // /admin/dashboard should open on the Admin Login tab.
      setAuthInitialMode(activePage.includes('admin') ? 'admin' : 'user');
      setAuthModalOpen(true);
      setActivePage('home');
    }
  }, [activePage, user, authLoading]);

  // Enforce role-based routing/guards
  useEffect(() => {
    if (!user) return;
    
    const userRole = role?.toLowerCase();
    const isAdminPage = activePage === 'admin-dashboard' || activePage === 'admin/dashboard';
    const isUserPage = activePage === 'user-dashboard' || activePage === 'dashboard';
    
    if (userRole === 'admin') {
      if (isUserPage) {
        setActivePage('admin-dashboard');
      }
    } else {
      if (isAdminPage) {
        setActivePage('user-dashboard');
      }
    }
  }, [activePage, user, role]);

  const openQuoteModalForDevice = (deviceName) => {
    setSelectedDeviceForQuote(deviceName || '');
    setQuoteModalOpen(true);
  };

  const openProductDetail = (slugOrId) => {
    setSelectedProductSlug(slugOrId);
    setActivePage('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSkincareDetail = (slugOrId) => {
    setSelectedSkincareSlug(slugOrId);
    setActivePage('skincare-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentDevice = technologies.find(
    (t) => t.slug === selectedProductSlug || t.id === selectedProductSlug
  ) || technologies[0];

  const currentSkincareProduct = products.find(
    (p) => p.slug === selectedSkincareSlug || p.id === selectedSkincareSlug
  ) || products[0];

  const handleLoginSuccess = (userRole) => {
    if (onLoginSuccessCallback) {
      onLoginSuccessCallback(userRole);
      setOnLoginSuccessCallback(null);
    } else {
      if (userRole?.toLowerCase() === 'admin') {
        setActivePage('admin-dashboard');
      } else {
        setActivePage('user-dashboard');
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'home':
        return (
          <HomePage
            setActivePage={setActivePage}
            openQuoteModal={() => openQuoteModalForDevice('')}
            openQuoteModalForDevice={openQuoteModalForDevice}
            openProductDetail={openProductDetail}
            openSkincareDetail={openSkincareDetail}
          />
        );
      case 'technology':
        return (
          <TechnologyPage
            openQuoteModalForDevice={openQuoteModalForDevice}
            openProductDetail={openProductDetail}
          />
        );
      case 'product-detail':
        return (
          <ProductDetailPage
            device={currentDevice}
            onBackToTech={() => setActivePage('technology')}
            openQuoteModalForDevice={openQuoteModalForDevice}
            setActivePage={setActivePage}
          />
        );
      case 'skincare-detail':
        return (
          <SkincareDetailPage
            product={currentSkincareProduct}
            onBackToProducts={() => setActivePage('products')}
            setActivePage={setActivePage}
          />
        );
      case 'products':
        return <ProductsPage setActivePage={setActivePage} openSkincareDetail={openSkincareDetail} />;
      case 'professional-skincare':
        return <AccessProgramsPage mode="doctor" openAuthModal={() => openAuthModal()} openSkincareDetail={openSkincareDetail} />;
      case 'channel-partner':
        return <AccessProgramsPage mode="partner" openAuthModal={() => openAuthModal()} />;
      case 'academy':
        return <AcademyPage />;
      case 'consulting':
        return (
          <ConsultingPage
            setActivePage={setActivePage}
            openQuoteModalForDevice={openQuoteModalForDevice}
          />
        );
      case 'about':
        return <AboutPage setActivePage={setActivePage} />;
      case 'contact':
        return <ContactPage />;

      // USER DASHBOARD ROUTE
      case 'dashboard':
      case 'user-dashboard':
        if (!user) {
          return (
            <HomePage
              setActivePage={setActivePage}
              openQuoteModal={() => openQuoteModalForDevice('')}
              openQuoteModalForDevice={openQuoteModalForDevice}
              openProductDetail={openProductDetail}
              openSkincareDetail={openSkincareDetail}
            />
          );
        }
        return (
          <UserDashboard
            setActivePage={setActivePage}
            openSkincareDetail={openSkincareDetail}
          />
        );

      // ADMIN DASHBOARD ROUTE (STRICT ROLE PROTECTED)
      case 'admin/dashboard':
      case 'admin-dashboard':
        if (!user) {
          return (
            <HomePage
              setActivePage={setActivePage}
              openQuoteModal={() => openQuoteModalForDevice('')}
              openQuoteModalForDevice={openQuoteModalForDevice}
              openProductDetail={openProductDetail}
              openSkincareDetail={openSkincareDetail}
            />
          );
        }
        if (role?.toLowerCase() !== 'admin') {
          return (
            <UserDashboard
              setActivePage={setActivePage}
              openSkincareDetail={openSkincareDetail}
            />
          );
        }
        return (
          <AdminDashboard
            setActivePage={setActivePage}
            openSkincareDetail={openSkincareDetail}
          />
        );

      default:
        return (
          <HomePage
            setActivePage={setActivePage}
            openQuoteModal={() => openQuoteModalForDevice('')}
            openQuoteModalForDevice={openQuoteModalForDevice}
            openProductDetail={openProductDetail}
            openSkincareDetail={openSkincareDetail}
          />
        );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        openQuoteModal={() => openQuoteModalForDevice('')}
        openAuthModal={() => openAuthModal()}
        openDashboardModal={() => setActivePage(role?.toLowerCase() === 'admin' ? 'admin-dashboard' : 'user-dashboard')}
      />

      {activePage !== 'channel-partner' && (
      <button
        type="button"
        onClick={() => { setActivePage('channel-partner'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        aria-label="Become a Channel Partner"
        className={`channel-partner-pill${partnerPillHidden ? ' pill-hidden' : ''}`}
        aria-hidden={partnerPillHidden}
        tabIndex={partnerPillHidden ? -1 : 0}
        style={{ position: 'fixed', right: 18, bottom: 22, zIndex: 120, border: 'none', borderRadius: 999, padding: '0.85rem 1.15rem', background: '#F36F21', color: '#FFFFFF', fontWeight: 800, fontSize: '0.82rem', boxShadow: '0 8px 24px rgba(243,111,33,0.35)', cursor: 'pointer' }}
      >Become a Channel Partner</button>
      )}

      <main style={{ flex: 1 }}>
        <ErrorBoundary key={activePage} onReset={() => setActivePage('home')}>
          {renderActivePage()}
        </ErrorBoundary>
      </main>

      <Footer
        setActivePage={setActivePage}
        openQuoteModal={() => openQuoteModalForDevice('')}
      />

      {/* Global Modals & Cart Drawer */}
      <CartDrawer setActivePage={setActivePage} />
      <WishlistDrawer setActivePage={setActivePage} openSkincareDetail={openSkincareDetail} />

      <CheckoutModal />

      <ErrorBoundary onReset={() => setAuthModalOpen(false)}>
        <AuthModal
          isOpen={authModalOpen}
          initialLoginMode={authInitialMode}
          onClose={() => setAuthModalOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </ErrorBoundary>

      <QuoteModal
        isOpen={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        selectedDeviceName={selectedDeviceForQuote}
      />

      <UserDashboardModal
        isOpen={dashboardModalOpen}
        onClose={() => setDashboardModalOpen(false)}
      />
    </div>
  );
}

const PAGE_BY_PATH = {
  '/': 'home', '/home': 'home', '/products': 'products', '/technology': 'technology',
  '/professional-skincare': 'professional-skincare', '/channel-partner': 'channel-partner',
  '/dashboard': 'user-dashboard', '/admin/dashboard': 'admin-dashboard',
  '/about': 'about', '/contact': 'contact', '/academy': 'academy', '/consulting': 'consulting',
};

export default function App() {
  const [activePage, setActivePage] = useState(
    () => PAGE_BY_PATH[window.location.pathname] || 'home'
  );

  return (
    <ErrorBoundary onReset={() => setActivePage('home')}>
      <AuthProvider>
        <DataProvider>
          <CartProvider>
            <WishlistProvider>
              <AppContent activePage={activePage} setActivePage={setActivePage} />
            </WishlistProvider>
          </CartProvider>
        </DataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
