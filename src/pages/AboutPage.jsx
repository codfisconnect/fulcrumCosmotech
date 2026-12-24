import React from 'react';
import { ShieldCheck, Award, Users, CheckCircle } from 'lucide-react';
import aboutImage from '../assets/hero/hero-clinic.png';

// NOTE: The founder photo/story section was hidden on 24 Dec 2026 at the
// client's request. It can be restored from commit 23740ef when the client
// asks to add it back.
export const AboutPage = ({ setActivePage }) => {
  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: '#FFFFFF' }}>
      <div className="container">

        {/* Header */}
        <div className="section-header" style={{ marginBottom: '3.5rem' }}>
          <span className="text-eyebrow">ABOUT FULCRUM COSMOTECH</span>
          <h1 className="heading-lg">Pioneering Aesthetic Innovation &amp; Excellence</h1>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            Empowering aesthetic medical practitioners, plastic surgeons, and clinic directors with state-of-the-art technology, clinical education, and practice support.
          </p>
        </div>

        {/* Mission & Vision Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '3rem',
          alignItems: 'center',
          marginBottom: '4rem'
        }} className="about-grid">
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#F36F21', letterSpacing: '0.1em' }}>OUR CORE MISSION</span>
            <h2 className="heading-md" style={{ color: '#0B4DA2', margin: '0.5rem 0 1rem 0' }}>
              Building the Most Trusted Aesthetic Ecosystem
            </h2>
            <p style={{ color: '#475569', lineHeight: 1.7, marginBottom: '1.25rem' }}>
              Fulcrum Cosmotech was founded with a singular vision: to bridge the gap between world-class medical aesthetic technology and healthcare providers. We provide doctors with high-precision devices, certified clinical training through FAAAST Academy, and clinical skincare formulations designed for optimal recovery.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: '#1E293B' }}>
                <CheckCircle size={18} color="#0B4DA2" /> Medical-Grade Certified Systems
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: '#1E293B' }}>
                <CheckCircle size={18} color="#0B4DA2" /> FAAAST Hands-on Practical Training
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: '#1E293B' }}>
                <CheckCircle size={18} color="#0B4DA2" /> Clinical Technical Support &amp; Spares
              </div>
            </div>
          </div>

          <div>
            <img
              src={aboutImage}
              alt="Fulcrum Cosmotech aesthetic clinic"
              style={{ width: '100%', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', display: 'block' }}
            />
          </div>
        </div>

        {/* Leadership & Values Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '2rem'
        }} className="values-grid">
          <div className="glass-card" style={{ padding: '2rem', backgroundColor: '#F8FAFC' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#EBF3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <ShieldCheck size={24} color="#0B4DA2" />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
              Quality &amp; Safety First
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.5 }}>
              All machines undergo rigorous multi-stage calibration, energy density testing, and safety protocols prior to clinical deployment.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '2rem', backgroundColor: '#F8FAFC' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#FFF4EC', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Award size={24} color="#F36F21" />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
              Educational Excellence
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.5 }}>
              Our FAAAST Academy instructors are practicing dermatologists and surgeons committed to delivering practical hands-on coaching.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '2rem', backgroundColor: '#F8FAFC' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#EBF3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Users size={24} color="#0B4DA2" />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
              Lifetime Partnership
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.5 }}>
              We partner with clinics throughout their growth journey, offering trade-ins, equipment upgrades, and clinical marketing support.
            </p>
          </div>
        </div>

      </div>
      <style>{`
        @media (max-width: 992px) {
          .about-grid { grid-template-columns: 1fr !important; }
          .values-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
