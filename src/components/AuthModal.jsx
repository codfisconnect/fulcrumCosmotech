import React, { useState } from 'react';
import { X, Lock, ShieldCheck, CheckCircle, AlertCircle, UserCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';

export const AuthModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const { signIn, signUp } = useAuth();
  
  // Login Mode State: 'user' | 'admin'
  const [loginMode, setLoginMode] = useState('user');
  // Form Mode State: 'login' | 'signup' | 'forgot'
  const [formMode, setFormMode] = useState('login');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // User Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    
    confirmPassword: '',
    fullName: '',
    phone: '',
    clinicName: ''
  });

  // Admin Form State
  const [adminData, setAdminData] = useState({
    email: 'admin@fulcrum.com',
    password: ''
  });

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');

  if (!isOpen) return null;

  const handleUserChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const handleAdminChange = (e) => {
    setAdminData({ ...adminData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  // User Form Submit (Sign In or Sign Up)
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (formMode === 'signup') {
        if (formData.password !== formData.confirmPassword) {
          setErrorMsg('Passwords do not match. Please re-enter.');
          setLoading(false);
          return;
        }

        if (!agreeTerms) {
          setErrorMsg('You must agree to the Terms & Conditions.');
          setLoading(false);
          return;
        }

        const resSignUp = await signUp(formData);
        try { confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } }); } catch (e) {}
        
        if (resSignUp?.role?.toLowerCase() === 'admin') {
          setSuccessMsg('Admin account created successfully!');
        } else {
          setSuccessMsg('User account created successfully! Welcome to Fulcrum.');
        }

        setTimeout(() => {
          onClose();
          if (onLoginSuccess) onLoginSuccess(resSignUp?.role || 'CUSTOMER');
        }, 800);
      } else {
        const resSignIn = await signIn({ email: formData.email, password: formData.password, expectedRole: 'user' });
        try { confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } }); } catch (e) {}
        
        if (resSignIn?.role?.toLowerCase() === 'admin') {
          setSuccessMsg('Authenticated as Executive Administrator!');
        } else {
          setSuccessMsg('Signed in successfully as Customer!');
        }

        setTimeout(() => {
          onClose();
          if (onLoginSuccess) onLoginSuccess(resSignIn?.role || 'CUSTOMER');
        }, 700);
      }
    } catch (err) {
      console.error("User auth error:", err);
      setErrorMsg(err?.message || 'Authentication failed. Please check your email and password.');
    } finally {
      setLoading(false);
    }
  };

  // Admin Form Submit
  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await signIn({ email: adminData.email, password: adminData.password, expectedRole: 'admin' });
      try { confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } }); } catch (e) {}
      
      if (res?.role?.toLowerCase() === 'admin') {
        setSuccessMsg('Authenticated as Executive Administrator!');
      } else {
        setSuccessMsg('Signed in successfully as Customer!');
      }

      setTimeout(() => {
        onClose();
        if (onLoginSuccess) onLoginSuccess(res?.role || 'ADMIN');
      }, 700);
    } catch (err) {
      console.error("Admin auth error:", err);
      setErrorMsg(err?.message || 'Admin authentication failed. Invalid administrative credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Submit
  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    setLoading(true);
    setSuccessMsg(`Password reset instructions have been sent to: ${forgotEmail}`);
    setForgotEmail('');
    setLoading(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          padding: '2rem 2.25rem',
          width: '90%',
          maxWidth: '480px',
          borderRadius: '20px',
          maxHeight: '92vh',
          overflowY: 'auto'
        }}
      >
        {/* Close Modal Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            right: '1.25rem',
            top: '1.25rem',
            color: '#64748B',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            padding: '0.4rem',
            borderRadius: '50%'
          }}
          aria-label="Close authentication modal"
        >
          <X size={22} />
        </button>

        {/* ROLE SELECTION TABS AT TOP */}
        {formMode !== 'forgot' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            backgroundColor: '#F1F5F9',
            borderRadius: '12px',
            padding: '4px',
            marginBottom: '1.5rem'
          }}>
            <button
              type="button"
              onClick={() => {
                setLoginMode('user');
                setErrorMsg('');
              }}
              style={{
                padding: '0.6rem 0.75rem',
                borderRadius: '9px',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                backgroundColor: loginMode === 'user' ? '#FFFFFF' : 'transparent',
                color: loginMode === 'user' ? '#0B4DA2' : '#64748B',
                boxShadow: loginMode === 'user' ? '0 2px 8px rgba(11, 77, 162, 0.12)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <UserCheck size={16} color={loginMode === 'user' ? '#0B4DA2' : '#64748B'} />
              User Login
            </button>

            <button
              type="button"
              onClick={() => {
                setLoginMode('admin');
                setFormMode('login');
                setErrorMsg('');
              }}
              style={{
                padding: '0.6rem 0.75rem',
                borderRadius: '9999px',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                backgroundColor: loginMode === 'admin' ? '#F36F21' : 'transparent',
                color: loginMode === 'admin' ? '#FFFFFF' : '#64748B',
                boxShadow: loginMode === 'admin' ? '0 2px 8px rgba(243, 111, 33, 0.25)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <ShieldCheck size={16} color={loginMode === 'admin' ? '#FFFFFF' : '#64748B'} />
              Admin Login
            </button>
          </div>
        )}

        {/* Modal Header Icon & Title */}
        <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '50px',
              height: '50px',
              borderRadius: '14px',
              backgroundColor: formMode === 'forgot' ? '#FFFBEB' : (loginMode === 'admin' ? '#FFF4EC' : '#EBF3FF'),
              color: formMode === 'forgot' ? '#D97706' : (loginMode === 'admin' ? '#F36F21' : '#0B4DA2'),
              marginBottom: '0.65rem'
            }}
          >
            {formMode === 'forgot' ? <Lock size={26} /> : (loginMode === 'admin' ? <ShieldCheck size={26} /> : <Lock size={26} />)}
          </div>

          <h3 style={{ color: loginMode === 'admin' && formMode !== 'forgot' ? '#F36F21' : '#0B4DA2', fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
            {formMode === 'forgot' 
              ? 'Reset Password' 
              : (loginMode === 'admin' 
                  ? 'Admin Command Center' 
                  : (formMode === 'signup' ? 'Create Fulcrum Account' : 'User Sign In'))}
          </h3>
          
          <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '0.3rem', marginBottom: 0 }}>
            {formMode === 'forgot'
              ? 'Enter your email address to receive password reset instructions'
              : (loginMode === 'admin'
                  ? 'Authorized Executive & Operations Access Only'
                  : (formMode === 'signup' ? 'Sign up for professional skincare ordering' : 'Access your customer profile & order history'))}
          </p>
        </div>

        {/* Inline Alerts */}
        {successMsg && (
          <div style={{
            backgroundColor: '#DCFCE7',
            color: '#166534',
            padding: '0.7rem 0.9rem',
            borderRadius: '8px',
            fontSize: '0.85rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 700
          }}>
            <CheckCircle size={17} /> {successMsg}
          </div>
        )}

        {errorMsg && (
          <div style={{
            backgroundColor: '#FEE2E2',
            color: '#991B1B',
            padding: '0.7rem 0.9rem',
            borderRadius: '8px',
            fontSize: '0.85rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 700
          }}>
            <AlertCircle size={17} /> {errorMsg}
          </div>
        )}

        {/* FORGOT PASSWORD FORM */}
        {formMode === 'forgot' && (
          <form onSubmit={handleForgotSubmit}>
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#334155' }}>
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="doctor@clinic.com"
                value={forgotEmail}
                onChange={(e) => { setForgotEmail(e.target.value); setErrorMsg(''); }}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', marginBottom: '1rem' }}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.875rem' }}>
              <button
                type="button"
                onClick={() => { setFormMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
                style={{ color: '#0B4DA2', fontWeight: 800, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* MODE 1: USER LOGIN / SIGN UP */}
        {formMode !== 'forgot' && loginMode === 'user' && (
          <form onSubmit={handleUserSubmit} autoComplete="on">
            {formMode === 'signup' && (
              <>
                <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#334155' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    autoComplete="name"
                    required
                    placeholder="Dr. Rajesh Varma"
                    value={formData.fullName}
                    onChange={handleUserChange}
                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem' }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#334155' }}>
                    Clinic / Business Name (Optional)
                  </label>
                  <input
                    type="text"
                    name="clinicName"
                    autoComplete="organization"
                    placeholder="Aura Aesthetics Center"
                    value={formData.clinicName}
                    onChange={handleUserChange}
                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem' }}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#334155' }}>
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={handleUserChange}
                    style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem' }}
                  />
                </div>
              </>
            )}

            <div className="form-group" style={{ marginBottom: '0.85rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#334155' }}>
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="doctor@clinic.com"
                value={formData.email}
                onChange={handleUserChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#334155' }}>
                Password *
              </label>
              <input
                type="password"
                name="password"
                autoComplete={formMode === 'signup' ? 'new-password' : 'current-password'}
                required
                minLength={6}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleUserChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem' }}
              />
            </div>

            {formMode === 'signup' && (
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#334155' }}>
                  Confirm Password *
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleUserChange}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem' }}
                />
              </div>
            )}

            {formMode === 'signup' ? (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <input
                  type="checkbox"
                  id="agreeTerms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  style={{ marginTop: '0.2rem' }}
                />
                <label htmlFor="agreeTerms" style={{ fontSize: '0.775rem', color: '#475569', cursor: 'pointer', lineHeight: 1.4 }}>
                  I agree to the Terms & Conditions and verified clinical ecosystem usage policies.
                </label>
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', fontSize: '0.8rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', color: '#475569' }}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember Me
                </label>
                <button
                  type="button"
                  onClick={() => { setFormMode('forgot'); setErrorMsg(''); setSuccessMsg(''); }}
                  style={{ background: 'none', border: 'none', color: '#0B4DA2', fontWeight: 700, cursor: 'pointer' }}
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', marginTop: '0.25rem' }}
            >
              {loading ? 'Processing...' : (formMode === 'signup' ? 'Create Account' : 'Sign In')}
            </button>

            {/* Quick Demo Credentials Helper */}
            {formMode === 'login' && (
              <div style={{
                marginTop: '1rem',
                padding: '0.65rem 0.85rem',
                backgroundColor: '#F8FAFC',
                border: '1px dashed #CBD5E1',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'block', marginBottom: '0.25rem' }}>
                  Testing User Dashboard Access?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, email: 'user@fulcrum.com', password: 'user123' });
                    setErrorMsg('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#0B4DA2',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Fill Demo User Credentials (user@fulcrum.com / user123)
                </button>
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem', color: '#64748B' }}>
              {formMode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => {
                  setFormMode(formMode === 'signup' ? 'login' : 'signup');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                style={{ color: '#F36F21', fontWeight: 800, background: 'none', border: 'none', cursor: 'pointer' }}
              >
                {formMode === 'signup' ? 'Sign In' : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        {/* MODE 2: ADMIN LOGIN */}
        {formMode !== 'forgot' && loginMode === 'admin' && (
          <form onSubmit={handleAdminSubmit} autoComplete="on">
            <div className="form-group" style={{ marginBottom: '0.85rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#334155' }}>
                Admin Email *
              </label>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="admin@fulcrum.com"
                value={adminData.email}
                onChange={handleAdminChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', color: '#334155' }}>
                Admin Password *
              </label>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
                minLength={6}
                placeholder="••••••••"
                value={adminData.password}
                onChange={handleAdminChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.9rem' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-orange"
              style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', marginTop: '0.25rem' }}
            >
              {loading ? 'Authenticating Admin...' : 'Admin Sign In'}
            </button>

            {/* Quick Demo Credentials Helper */}
            <div style={{
              marginTop: '1rem',
              padding: '0.65rem 0.85rem',
              backgroundColor: '#FFF4EC',
              border: '1px dashed #FDBA74',
              borderRadius: '8px',
              textAlign: 'center'
            }}>
              <span style={{ fontSize: '0.75rem', color: '#C2410C', display: 'block', marginBottom: '0.25rem' }}>
                Testing Executive Command Center Access?
              </span>
              <button
                type="button"
                onClick={() => {
                  setAdminData({ email: 'admin@fulcrum.com', password: 'admin123' });
                  setErrorMsg('');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#F36F21',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Fill Demo Admin Credentials (admin@fulcrum.com / admin123)
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
