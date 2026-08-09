import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("React Error Boundary Caught Error:", error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      try {
        this.props.onReset();
      } catch (e) {
        console.error("onReset error:", e);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '450px',
          padding: '4rem 2rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F8FAFC',
          textAlign: 'center'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: '#FEE2E2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.25rem'
          }}>
            <AlertTriangle size={32} color="#DC2626" />
          </div>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0B4DA2', marginBottom: '0.5rem' }}>
            Something Went Wrong
          </h2>

          <p style={{ fontSize: '0.95rem', color: '#64748B', maxWidth: '480px', marginBottom: '1.75rem', lineHeight: 1.6 }}>
            An unexpected error occurred in this view. Don't worry, your session is safe and you can safely return to the homepage or reload.
          </p>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={this.handleReload}
              className="btn btn-outline-blue btn-pill"
              style={{ padding: '0.65rem 1.25rem', fontSize: '0.875rem' }}
            >
              <RefreshCw size={16} /> Reload Page
            </button>

            <button
              onClick={this.handleGoHome}
              className="btn btn-orange btn-pill"
              style={{ padding: '0.65rem 1.25rem', fontSize: '0.875rem' }}
            >
              <Home size={16} /> Back to Homepage
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
