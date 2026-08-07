import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { QuoteModal } from './components/QuoteModal';
import { UserDashboardModal } from './components/UserDashboardModal';

import { HomePage } from './pages/HomePage';
import { TechnologyPage } from './pages/TechnologyPage';
import { ProductsPage } from './pages/ProductsPage';
import { AcademyPage } from './pages/AcademyPage';
import { ConsultingPage } from './pages/ConsultingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

import './styles/index.css';

export function AppContent() {
  const [activePage, setActivePage] = useState('home');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [dashboardModalOpen, setDashboardModalOpen] = useState(false);
  const [selectedDeviceForQuote, setSelectedDeviceForQuote] = useState('');

  const openQuoteModalForDevice = (deviceName) => {
    setSelectedDeviceForQuote(deviceName || '');
    setQuoteModalOpen(true);
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'home':
        return (
          <HomePage
            setActivePage={setActivePage}
            openQuoteModal={() => openQuoteModalForDevice('')}
            openQuoteModalForDevice={openQuoteModalForDevice}
          />
        );
      case 'technology':
        return (
          <TechnologyPage
            openQuoteModalForDevice={openQuoteModalForDevice}
          />
        );
      case 'products':
        return <ProductsPage />;
      case 'academy':
        return <AcademyPage />;
      case 'consulting':
        return <ConsultingPage />;
      case 'about':
        return <AboutPage setActivePage={setActivePage} />;
      case 'contact':
        return <ContactPage />;
      default:
        return (
          <HomePage
            setActivePage={setActivePage}
            openQuoteModal={() => openQuoteModalForDevice('')}
            openQuoteModalForDevice={openQuoteModalForDevice}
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
        openAuthModal={() => setAuthModalOpen(true)}
        openDashboardModal={() => setDashboardModalOpen(true)}
      />

      <main style={{ flex: 1 }}>
        {renderActivePage()}
      </main>

      <Footer
        setActivePage={setActivePage}
        openQuoteModal={() => openQuoteModalForDevice('')}
      />

      {/* Global Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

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

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
