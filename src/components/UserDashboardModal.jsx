import React, { useState, useEffect } from 'react';
import { X, User, FileText, Clock, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { localAuthStore } from '../lib/supabase';
import { formatPersonName } from '../lib/formatName';

export const UserDashboardModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState([]);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (isOpen && user) {
        try {
          const fetchedQuotes = await apiFetch('/api/quotes');
          setQuotes(fetchedQuotes);
        } catch (e) {
          console.error("Failed to fetch user quotes:", e);
          setQuotes(localAuthStore.getQuotes());
        }
        setApplications(localAuthStore.getApplications());
      }
    };
    fetchUserData();
  }, [isOpen, user]);

  if (!isOpen || !user) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '650px' }}>
        <button
          onClick={onClose}
          className="modal-close-btn" aria-label="Close"
        >
          <X size={22} />
        </button>

        {/* Dashboard Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem' }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            backgroundColor: '#0B4DA2',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
            fontWeight: 800
          }}>
            {(formatPersonName(user?.fullName || user?.user_metadata?.full_name || '') || (user?.email || 'U')).charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="heading-md" style={{ fontSize: '1.25rem' }}>
              {formatPersonName(user?.fullName || user?.user_metadata?.full_name || '') || (user?.email || '').split('@')[0] || 'My Account'}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.85rem', color: '#64748B', marginTop: '0.2rem' }}>
              <span>{user?.email || ''}</span>
              <span className="badge-pro">{user?.user_metadata?.role || 'CUSTOMER'}</span>
            </div>
          </div>
        </div>

        {/* Quotes Section */}
        <div style={{ marginBottom: '1.75rem' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} /> Requested Device Quotes ({quotes.length})
          </h4>

          {quotes.length === 0 ? (
            <div style={{ backgroundColor: '#F8FAFC', padding: '1rem', borderRadius: 'var(--radius-sm)', textStyle: 'italic', fontSize: '0.875rem', color: '#64748B' }}>
              No active device quote requests found. Browse the Technology catalogue to request pricing.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {quotes.map((q) => (
                <div key={q.id} style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem 1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: '#FFFFFF'
                }}>
                  <div>
                    <div style={{ fontWeight: 700, color: '#1E293B', fontSize: '0.95rem' }}>{q.interested_device}</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748B', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.25rem' }}>
                      <Clock size={14} /> Requested on: {new Date(q.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    backgroundColor: '#DCFCE7',
                    color: '#166534',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}>
                    <CheckCircle2 size={12} /> Pending Review
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Academy Applications Section */}
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={18} /> FAAAST Academy Applications ({applications.length})
          </h4>

          {applications.length === 0 ? (
            <div style={{ backgroundColor: '#F8FAFC', padding: '1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', color: '#64748B' }}>
              No academy applications submitted yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {applications.map((app) => (
                <div key={app.id} style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem 1rem',
                  backgroundColor: '#FFFFFF'
                }}>
                  <div style={{ fontWeight: 700, color: '#1E293B' }}>{app.course_title}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '0.25rem' }}>
                    Submitted by: {app.full_name} ({app.qualification})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
