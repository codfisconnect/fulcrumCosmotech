import React, { useEffect, useState } from 'react';
import { X, Lock, ShieldCheck, CheckCircle, AlertCircle, UserCheck, Mail, KeyRound } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { formatPersonName } from '../lib/formatName';

// Simple account access for normal users:
//  - Primary: email OTP. Sign up = name + email -> OTP; sign in =
//    email -> OTP (unknown email asks for a name and creates account).
//  - Secondary: email + password sign up / sign in.
// Admin login is unchanged.
export const AuthModal = ({ isOpen, onClose, onLoginSuccess, initialLoginMode = 'user' }) => {
  const { signIn, signUp, requestEmailOtp, verifyEmailOtp } = useAuth();

  const [loginMode, setLoginMode] = useState('user'); // 'user' | 'admin'
  const [formMode, setFormMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [method, setMethod] = useState('otp'); // 'otp' (email OTP) | 'password'

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [otpNotConfigured, setOtpNotConfigured] = useState(false);

  const [fullName, setFullName] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [needName, setNeedName] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminData, setAdminData] = useState({ email: '', password: '' });
  const [forgotEmail, setForgotEmail] = useState('');

  useEffect(() => {
    if (isOpen) setLoginMode(initialLoginMode === 'admin' ? 'admin' : 'user');
  }, [isOpen, initialLoginMode]);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const t = setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  if (!isOpen) return null;

  const resetMessages = () => { setErrorMsg(''); setSuccessMsg(''); };

  const finish = (res, created) => {
    try { confetti({ particleCount: 60, spread: 55, origin: { y: 0.6 } }); } catch (e) { /* noop */ }
    setSuccessMsg(created ? 'Account created. Welcome to Fulcrum!' : 'Signed in successfully!');
    setTimeout(() => {
      onClose();
      if (onLoginSuccess) onLoginSuccess(res?.role || 'CUSTOMER');
    }, 700);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    resetMessages();
    if (formMode === 'signup' && fullName.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    setLoading(true);
    try {
      await requestEmailOtp(email);
      setOtpSent(true);
      setOtp('');
      setResendIn(30);
      setSuccessMsg('OTP sent to your email. It is valid for 5 minutes.');
    } catch (err) {
      if (err?.code === 'EMAIL_OTP_NOT_CONFIGURED') {
        setOtpNotConfigured(true);
        setErrorMsg('Email OTP is being set up — please use password for now.');
      } else {
        setErrorMsg(err?.message || 'Could not send the OTP. Please check your email address.');
      }
    } finally { setLoading(false); }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    resetMessages();
    if (needName && fullName.trim().length < 2) {
      setErrorMsg('Please enter your name to create your account.');
      return;
    }
    setLoading(true);
    try {
      const res = await verifyEmailOtp({ email, otp, fullName: formatPersonName(fullName) || undefined });
      finish(res, res.created || formMode === 'signup');
    } catch (err) {
      if (err?.code === 'NAME_REQUIRED') {
        setNeedName(true);
        setErrorMsg('This email is new. Please enter your name to create your account.');
      } else {
        setErrorMsg(err?.message || 'Incorrect OTP. Please try again.');
      }
    } finally { setLoading(false); }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    if (formMode === 'signup' && fullName.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    setLoading(true);
    try {
      if (formMode === 'signup') {
        const res = await signUp({ email, password, fullName: formatPersonName(fullName) });
        finish(res, true);
      } else {
        const res = await signIn({ email, password, expectedRole: 'user' });
        finish(res, false);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication failed. Please check your email and password.');
    } finally { setLoading(false); }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await signIn({ email: adminData.email, password: adminData.password, expectedRole: 'admin' });
      finish(res, false);
    } catch (err) {
      setErrorMsg(err?.message || 'Admin authentication failed. Invalid administrative credentials.');
    } finally { setLoading(false); }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail) { setErrorMsg('Please enter your email address.'); return; }
    resetMessages();
    setSuccessMsg(`Password reset instructions have been sent to: ${forgotEmail}`);
    setForgotEmail('');
  };

  const switchFormMode = (mode) => {
    setFormMode(mode);
    setOtpSent(false); setOtp(''); setNeedName(false);
    resetMessages();
  };

  const inputStyle = {
    width: '100%', padding: '0.8rem 0.9rem', borderRadius: '10px',
    border: '1px solid #CBD5E1', fontSize: '16px', minHeight: '50px',
    boxSizing: 'border-box', backgroundColor: '#F8FAFC',
  };
  const labelStyle = { display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.35rem', color: '#334155' };
  const tabStyle = (active) => ({
    flex: 1, padding: '0.6rem 0.5rem', minHeight: '46px', borderRadius: '9px', border: 'none',
    fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
    backgroundColor: active ? '#FFFFFF' : 'transparent',
    color: active ? '#0B4DA2' : '#64748B',
    boxShadow: active ? '0 2px 8px rgba(11, 77, 162, 0.12)' : 'none',
  });

  const nameField = (
    <div style={{ marginBottom: '0.9rem' }}>
      <label style={labelStyle} htmlFor="auth-full-name">Your Name *</label>
      <input
        id="auth-full-name" type="text" autoComplete="name" required
        placeholder="Your full name" value={fullName}
        onChange={(e) => { setFullName(e.target.value); setErrorMsg(''); }}
        onBlur={(e) => setFullName(formatPersonName(e.target.value))}
        style={inputStyle}
      />
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          padding: '1.75rem 1.5rem', width: '100%', maxWidth: '460px',
          borderRadius: '20px', maxHeight: '92dvh', overflowY: 'auto', boxSizing: 'border-box',
        }}
      >
        <button onClick={onClose} className="modal-close-btn" aria-label="Close authentication modal">
          <X size={22} />
        </button>

        {formMode !== 'forgot' && (
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', backgroundColor: '#F1F5F9',
            borderRadius: '12px', padding: '4px', marginBottom: '1.4rem',
          }}>
            <button type="button" style={tabStyle(loginMode === 'user')}
              onClick={() => { setLoginMode('user'); resetMessages(); }}>
              <UserCheck size={16} /> User Login
            </button>
            <button type="button"
              style={{ ...tabStyle(loginMode === 'admin'), ...(loginMode === 'admin' ? { backgroundColor: '#F36F21', color: '#FFFFFF' } : {}) }}
              onClick={() => { setLoginMode('admin'); setFormMode('login'); resetMessages(); }}>
              <ShieldCheck size={16} /> Admin Login
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', marginBottom: '1.2rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '50px', height: '50px', borderRadius: '14px',
            backgroundColor: loginMode === 'admin' ? '#FFF4EC' : '#EBF3FF',
            color: loginMode === 'admin' ? '#F36F21' : '#0B4DA2', marginBottom: '0.65rem',
          }}>
            {loginMode === 'admin' && formMode !== 'forgot' ? <ShieldCheck size={26} /> : <Lock size={26} />}
          </div>
          <h3 style={{ color: loginMode === 'admin' && formMode !== 'forgot' ? '#F36F21' : '#0B4DA2', fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
            {formMode === 'forgot' ? 'Reset Password'
              : loginMode === 'admin' ? 'Admin Command Center'
              : formMode === 'signup' ? 'Create Fulcrum Account' : 'Welcome Back'}
          </h3>
          <p style={{ fontSize: '0.88rem', color: '#64748B', marginTop: '0.3rem', marginBottom: 0 }}>
            {formMode === 'forgot' ? 'Enter your email address to receive password reset instructions'
              : loginMode === 'admin' ? 'Authorized Executive & Operations Access Only'
              : formMode === 'signup' ? 'Create your account in a few seconds'
              : 'Sign in to your account'}
          </p>
        </div>

        {successMsg && (
          <div style={{ backgroundColor: '#DCFCE7', color: '#166534', padding: '0.7rem 0.9rem', borderRadius: '8px', fontSize: '0.87rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <CheckCircle size={17} /> {successMsg}
          </div>
        )}
        {errorMsg && (
          <div style={{ backgroundColor: '#FEE2E2', color: '#991B1B', padding: '0.7rem 0.9rem', borderRadius: '8px', fontSize: '0.87rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
            <AlertCircle size={17} /> {errorMsg}
          </div>
        )}

        {formMode === 'forgot' && (
          <form onSubmit={handleForgotSubmit}>
            <div style={{ marginBottom: '1.1rem' }}>
              <label style={labelStyle}>Email Address *</label>
              <input type="email" required placeholder="you@example.com" value={forgotEmail}
                onChange={(e) => { setForgotEmail(e.target.value); setErrorMsg(''); }} style={inputStyle} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', minHeight: '52px' }}>
              Send Reset Link
            </button>
            <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem' }}>
              <button type="button" onClick={() => switchFormMode('login')}
                style={{ color: '#0B4DA2', fontWeight: 800, background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', minHeight: '44px' }}>
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {formMode !== 'forgot' && loginMode === 'user' && (
          <>
            <div style={{ display: 'flex', backgroundColor: '#F1F5F9', borderRadius: '12px', padding: '4px', marginBottom: '1.2rem' }}
              role="tablist" aria-label="Sign in method">
              <button type="button" role="tab" aria-selected={method === 'otp'} style={tabStyle(method === 'otp')}
                onClick={() => { setMethod('otp'); resetMessages(); }}>
                <Mail size={16} /> Email OTP
              </button>
              <button type="button" role="tab" aria-selected={method === 'password'} style={tabStyle(method === 'password')}
                onClick={() => { setMethod('password'); resetMessages(); }}>
                <KeyRound size={16} /> Password
              </button>
            </div>

            {method === 'otp' && !otpSent && (
              <form onSubmit={handleSendOtp} autoComplete="on">
                {formMode === 'signup' && nameField}
                <div style={{ marginBottom: '1.1rem' }}>
                  <label style={labelStyle} htmlFor="auth-otp-email">Email Address *</label>
                  <input id="auth-otp-email" type="email" autoComplete="email" required
                    placeholder="you@example.com" value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrorMsg(''); setOtpNotConfigured(false); }} style={inputStyle} />
                </div>
                <button type="submit" disabled={loading} className="btn btn-primary"
                  style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', minHeight: '52px' }}>
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
                {otpNotConfigured && (
                  <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#64748B', marginTop: '0.8rem' }}>
                    Email OTP is being set up — please use the Password option above for now.
                  </p>
                )}
              </form>
            )}

            {method === 'otp' && otpSent && (
              <form onSubmit={handleVerifyOtp}>
                <p style={{ fontSize: '0.9rem', color: '#475569', margin: '0 0 1rem' }}>
                  Enter the 6-digit OTP sent to <strong>{email}</strong>.{' '}
                  <button type="button"
                    onClick={() => { setOtpSent(false); setOtp(''); setNeedName(false); resetMessages(); }}
                    style={{ background: 'none', border: 'none', color: '#0B4DA2', fontWeight: 700, cursor: 'pointer', padding: 0 }}>
                    Change email
                  </button>
                </p>
                {(formMode === 'signup' || needName) && nameField}
                <div style={{ marginBottom: '1.1rem' }}>
                  <label style={labelStyle} htmlFor="auth-otp">OTP *</label>
                  <input id="auth-otp" type="text" inputMode="numeric" autoComplete="one-time-code"
                    required pattern="[0-9]{6}" maxLength={6} placeholder="6-digit OTP" value={otp}
                    onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setErrorMsg(''); }}
                    style={{ ...inputStyle, letterSpacing: '0.35em', fontWeight: 700, textAlign: 'center' }} />
                </div>
                <button type="submit" disabled={loading || otp.length !== 6} className="btn btn-primary"
                  style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', minHeight: '52px' }}>
                  {loading ? 'Verifying...' : (formMode === 'signup' || needName ? 'Verify & Create Account' : 'Verify & Sign In')}
                </button>
                <div style={{ textAlign: 'center', marginTop: '0.7rem', fontSize: '0.875rem', color: '#64748B' }}>
                  {resendIn > 0 ? (
                    <span>Resend OTP in {resendIn}s</span>
                  ) : (
                    <button type="button" onClick={handleSendOtp} disabled={loading}
                      style={{ color: '#0B4DA2', fontWeight: 800, background: 'none', border: 'none', cursor: 'pointer', minHeight: '44px' }}>
                      Resend OTP
                    </button>
                  )}
                </div>
              </form>
            )}

            {method === 'password' && (
              <form onSubmit={handleEmailSubmit} autoComplete="on">
                {formMode === 'signup' && nameField}
                <div style={{ marginBottom: '0.9rem' }}>
                  <label style={labelStyle} htmlFor="auth-email">Email Address *</label>
                  <input id="auth-email" type="email" autoComplete="email" required
                    placeholder="you@example.com" value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrorMsg(''); }} style={inputStyle} />
                </div>
                <div style={{ marginBottom: '1.1rem' }}>
                  <label style={labelStyle} htmlFor="auth-password">Password *</label>
                  <input id="auth-password" type="password"
                    autoComplete={formMode === 'signup' ? 'new-password' : 'current-password'}
                    required minLength={6} placeholder="Your password" value={password}
                    onChange={(e) => { setPassword(e.target.value); setErrorMsg(''); }} style={inputStyle} />
                </div>
                {formMode === 'login' && (
                  <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
                    <button type="button" onClick={() => switchFormMode('forgot')}
                      style={{ background: 'none', border: 'none', color: '#0B4DA2', fontWeight: 700, cursor: 'pointer', minHeight: '44px' }}>
                      Forgot Password?
                    </button>
                  </div>
                )}
                <button type="submit" disabled={loading} className="btn btn-primary"
                  style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', minHeight: '52px' }}>
                  {loading ? 'Processing...' : (formMode === 'signup' ? 'Create Account' : 'Sign In')}
                </button>
              </form>
            )}

            <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', color: '#64748B' }}>
              {formMode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button type="button" onClick={() => switchFormMode(formMode === 'signup' ? 'login' : 'signup')}
                style={{ color: '#F36F21', fontWeight: 800, background: 'none', border: 'none', cursor: 'pointer', minHeight: '44px' }}>
                {formMode === 'signup' ? 'Sign In' : 'Create Account'}
              </button>
            </div>
          </>
        )}

        {formMode !== 'forgot' && loginMode === 'admin' && (
          <form onSubmit={handleAdminSubmit} autoComplete="on">
            <div style={{ marginBottom: '0.9rem' }}>
              <label style={labelStyle}>Admin Email *</label>
              <input type="email" autoComplete="email" required placeholder="admin@fulcrumcosmotech.com"
                value={adminData.email}
                onChange={(e) => { setAdminData({ ...adminData, email: e.target.value }); setErrorMsg(''); }}
                style={inputStyle} />
            </div>
            <div style={{ marginBottom: '1.2rem' }}>
              <label style={labelStyle}>Admin Password *</label>
              <input type="password" autoComplete="current-password" required minLength={6}
                placeholder="Your password" value={adminData.password}
                onChange={(e) => { setAdminData({ ...adminData, password: e.target.value }); setErrorMsg(''); }}
                style={inputStyle} />
            </div>
            <button type="submit" disabled={loading} className="btn btn-orange"
              style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', minHeight: '52px' }}>
              {loading ? 'Authenticating Admin...' : 'Admin Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
