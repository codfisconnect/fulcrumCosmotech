import React, { useState } from 'react';
import { X, Lock, Mail, User, Building, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';

export const AuthModal = ({ isOpen, onClose }) => {
  const { signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    clinicName: '',
    role: 'Doctor'
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (isSignUp) {
        await signUp(formData);
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
        setSuccessMsg('Account created successfully! Welcome to Fulcrum Cosmotech.');
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        await signIn({ email: formData.email, password: formData.password });
        confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
        setSuccessMsg('Signed in successfully!');
        setTimeout(() => {
          onClose();
        }, 1200);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem' }}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{ position: 'absolute', right: '1.25rem', top: '1.25rem', color: '#64748B' }}
        >
          <X size={22} />
        </button>

        {/* Modal Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: '#EBF3FF',
            color: '#0B4DA2',
            marginBottom: '0.75rem'
          }}>
            <Lock size={24} />
          </div>
          <h3 className="heading-md">
            {isSignUp ? 'Create Fulcrum Account' : 'Sign In to Platform'}
          </h3>
          <p style={{ fontSize: '0.875rem', color: '#64748B', marginTop: '0.25rem' }}>
            Access professional pricing, quote history & academy enrollment
          </p>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div style={{
            backgroundColor: '#DCFCE7',
            color: '#166534',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.875rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <CheckCircle size={18} /> {successMsg}
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div style={{
            backgroundColor: '#FEE2E2',
            color: '#991B1B',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.875rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={18} /> {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isSignUp && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  placeholder="Dr. Rajesh Varma"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Professional Role *</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="form-select"
                >
                  <option value="Doctor">Doctor / Dermatologist / Plastic Surgeon</option>
                  <option value="Clinic Owner">Clinic Owner / Director</option>
                  <option value="Aesthetician">Aesthetic Practitioner / Cosmetologist</option>
                  <option value="Student">Student / Aspiring Specialist</option>
                  <option value="Product Buyer">Skincare Product Buyer</option>
                  <option value="Business Partner">Business Partner / Distributor</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Clinic / Practice Name</label>
                <input
                  type="text"
                  name="clinicName"
                  placeholder="Aura Aesthetics Center"
                  value={formData.clinicName}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              type="email"
              name="email"
              required
              placeholder="doctor@clinic.com"
              value={formData.email}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <input
              type="password"
              name="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              className="form-input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
          >
            {loading ? 'Processing...' : (isSignUp ? 'Create B2B Account' : 'Sign In')}
          </button>
        </form>

        {/* Toggle Sign In / Sign Up */}
        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: '#64748B' }}>
          {isSignUp ? 'Already have an account?' : "Don't have a professional account?"}{' '}
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setErrorMsg('');
            }}
            style={{ color: '#0B4DA2', fontWeight: 700 }}
          >
            {isSignUp ? 'Sign In' : 'Sign Up Now'}
          </button>
        </div>

      </div>
    </div>
  );
};
