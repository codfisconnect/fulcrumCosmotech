import React from 'react';
import { ShieldCheck, Award, Users, CheckCircle, Quote } from 'lucide-react';

export const AboutPage = ({ setActivePage }) => {
  return (
    <div style={{ padding: '3rem 0 4.5rem 0', backgroundColor: '#FFFFFF' }}>
      <div className="container">

        {/* Header */}
        <div className="section-header" style={{ marginBottom: '2.5rem' }}>
          <span className="text-eyebrow">ABOUT FULCRUM COSMOTECH</span>
          <h1 className="heading-lg">The Story Behind Fulcrum</h1>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            Every trusted brand begins with one person who refused to give up on a dream. This is ours.
          </p>
        </div>

        {/* Founder Story */}
        <div className="founder-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 400px) 1fr',
          gap: '3rem',
          alignItems: 'start',
          marginBottom: '3.5rem'
        }}>
          {/* Founder photo card */}
          <figure className="founder-card" style={{
            margin: 0,
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            backgroundColor: '#0B1F3A',
            position: 'relative'
          }}>
            <img
              src="/images/founder-prashant-bansal.jpg"
              alt="Prashant Bansal, Founder & CEO of Fulcrum Cosmotech"
              style={{ width: '100%', display: 'block', aspectRatio: '1 / 1', objectFit: 'cover', objectPosition: 'center top' }}
            />
            <figcaption style={{
              padding: '1.1rem 1.25rem 1.25rem',
              background: 'linear-gradient(135deg, #0B1F3A 0%, #0B4DA2 100%)',
              color: '#FFFFFF'
            }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: 1.2 }}>Prashant Bansal</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#FDBA8A', letterSpacing: '0.04em', marginTop: '0.25rem' }}>
                Founder &amp; CEO, Fulcrum Cosmotech
              </div>
            </figcaption>
          </figure>

          {/* Story text */}
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#F36F21', letterSpacing: '0.1em' }}>OUR FOUNDER&rsquo;S JOURNEY</span>
            <h2 className="heading-md" style={{ color: '#0B4DA2', margin: '0.5rem 0 1.1rem 0' }}>
              A Dream to Bring Honest Aesthetic Science to India
            </h2>

            <p style={{ color: '#475569', lineHeight: 1.75, marginBottom: '1rem' }}>
              Fulcrum Cosmotech began with a simple but powerful belief in the heart of our founder,
              Prashant Bansal — that doctors and patients in India deserve aesthetic products and
              technology they can truly trust. He saw clinics working hard to give people confidence,
              yet often struggling to find quality they could depend on. He decided that if no one
              else would build that trust, he would.
            </p>

            <p style={{ color: '#475569', lineHeight: 1.75, marginBottom: '1rem' }}>
              The beginning was not easy. Like every honest dream, it was tested — by doubt, by
              setbacks, and by days when giving up would have been simpler. But Prashant held on to
              one promise: never compromise on quality, and never forget the people behind every
              product. Step by step, clinic by clinic, that promise turned into relationships, and
              those relationships carried Fulcrum across the nation.
            </p>

            <blockquote style={{
              margin: '1.4rem 0',
              padding: '1.1rem 1.25rem',
              borderLeft: '4px solid #F36F21',
              backgroundColor: '#FFF7F0',
              borderRadius: '0 12px 12px 0',
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'flex-start'
            }}>
              <Quote size={22} color="#F36F21" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
              <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0B1F3A', lineHeight: 1.55, fontStyle: 'italic' }}>
                We don&rsquo;t just supply products. We stand behind every doctor who trusts us,
                and every person who looks in the mirror hoping to feel confident again.
              </span>
            </blockquote>

            <p style={{ color: '#475569', lineHeight: 1.75, marginBottom: '1rem' }}>
              Today, from our home in Chennai, Fulcrum supports doctors and clinics with professional
              formulations, personal skincare, aesthetic technology, hands-on training through
              FAAAST Academy, and honest consulting — as an ISO certified company. Behind every
              treatment is a person who smiles a little brighter, and that is the real change our
              work brings to the medical world.
            </p>

            <p style={{ color: '#475569', lineHeight: 1.75 }}>
              The journey continues, but the heart remains the same as the day it started — one
              man&rsquo;s dream, carried forward by a family of doctors, partners and customers who
              believe that trust is the most beautiful thing we can build.
            </p>
          </div>
        </div>

        {/* Mission strip */}
        <div style={{
          backgroundColor: '#F8FAFC',
          borderRadius: 'var(--radius-lg)',
          padding: '1.75rem 2rem',
          marginBottom: '3rem'
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#F36F21', letterSpacing: '0.1em' }}>OUR CORE MISSION</span>
          <h2 className="heading-md" style={{ color: '#0B4DA2', margin: '0.5rem 0 1rem 0' }}>
            Building the Most Trusted Aesthetic Ecosystem
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem 2rem' }}>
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

        {/* Values Cards */}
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
          .founder-grid { grid-template-columns: 1fr !important; gap: 2rem !important; }
          .founder-card { max-width: 420px; margin: 0 auto !important; width: 100%; }
          .values-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
