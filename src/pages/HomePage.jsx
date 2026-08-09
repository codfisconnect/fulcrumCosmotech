import React from 'react';
import { HeroSlider } from '../components/HeroSlider';
import { EcosystemCards } from '../components/EcosystemCards';
import { ECommerceProductsSection } from '../components/ECommerceProductsSection';
import { REAL_TECHNOLOGIES, REAL_PRODUCTS, REAL_ACADEMY_COURSES, REAL_TESTIMONIALS } from '../data/realData';
import { Cpu, Sparkles, GraduationCap, Building2, ShieldCheck, ArrowRight, Star, CheckCircle, MessageSquare } from 'lucide-react';

export const HomePage = ({ setActivePage, openQuoteModal, openQuoteModalForDevice, openProductDetail, openSkincareDetail }) => {
  return (
    <div>
      {/* 1. Hero Slider Section */}
      <HeroSlider setActivePage={setActivePage} openQuoteModal={openQuoteModal} />

      {/* 2. Trust Metrics Counter Section */}
      <section style={{ backgroundColor: '#0B4DA2', color: '#FFFFFF', padding: '2.5rem 0' }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1.5rem',
            textAlign: 'center'
          }} className="stats-grid">
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#F36F21', lineHeight: 1 }}>500+</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#BFDBFE', marginTop: '0.35rem' }}>Aesthetic Clinics Served</div>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#F36F21', lineHeight: 1 }}>1,200+</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#BFDBFE', marginTop: '0.35rem' }}>Medical Devices Installed</div>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#F36F21', lineHeight: 1 }}>2,500+</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#BFDBFE', marginTop: '0.35rem' }}>FAAAST Certified Doctors</div>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#F36F21', lineHeight: 1 }}>99.8%</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#BFDBFE', marginTop: '0.35rem' }}>Clinical Uptime Guarantee</div>
            </div>
          </div>
        </div>
        <style>{`
          @media (max-width: 768px) {
            .stats-grid { grid-template-columns: repeat(2, 1fr) !important; gap: 1.5rem !important; }
          }
        `}</style>
      </section>

      {/* 3. Complete Image-Led 2x2 Ecosystem Section */}
      <EcosystemCards setActivePage={setActivePage} />

      {/* 4. Featured Technology Showcase */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div className="section-header">
            <span className="text-eyebrow">FEATURED MEDICAL DEVICES</span>
            <h2 className="heading-lg">Cutting-Edge Aesthetic Equipment</h2>
            <p className="text-lead" style={{ marginTop: '0.5rem' }}>
              Clinically verified technology engineered for maximal efficacy and safety across all skin types.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '2rem'
          }} className="tech-cards-grid">
            {REAL_TECHNOLOGIES.slice(0, 3).map((tech) => (
              <div key={tech.id} className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div
                  onClick={() => openProductDetail && openProductDetail(tech.slug || tech.id)}
                  style={{
                    position: 'relative',
                    height: '220px',
                    background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem',
                    borderBottom: '1px solid #E2E8F0',
                    cursor: 'pointer'
                  }}
                  title={`View details for ${tech.name}`}
                >
                  <img
                    src={tech.imageUrl}
                    alt={tech.name}
                    style={{
                      maxHeight: '100%',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      filter: 'drop-shadow(0 6px 14px rgba(11,77,162,0.12))'
                    }}
                  />
                  <span className="badge-pro" style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', backgroundColor: 'rgba(255,255,255,0.95)', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}>
                    <ShieldCheck size={14} color="#0B4DA2" /> Professional Use
                  </span>
                </div>

                <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#F36F21', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                    {tech.category}
                  </div>
                  <h3
                    onClick={() => openProductDetail && openProductDetail(tech.slug || tech.id)}
                    style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem', cursor: 'pointer' }}
                  >
                    {tech.name}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                    {tech.description.slice(0, 115)}...
                  </p>

                  <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.8rem', color: '#0B4DA2', fontWeight: 700 }}>
                      Specs: {tech.wavelength.split('/')[0]}
                    </div>
                    <button
                      onClick={() => openQuoteModalForDevice(tech.name)}
                      className="btn btn-orange"
                      style={{ padding: '0.45rem 1rem', fontSize: '0.8rem' }}
                    >
                      Get Quote
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <button onClick={() => setActivePage('technology')} className="btn btn-primary btn-pill">
              View All 6 Medical Devices <ArrowRight size={18} />
            </button>
          </div>
        </div>
      <style>{`
  @media (max-width: 992px) {
    .tech-cards-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      gap: 0.65rem !important;
    }
  }

  @media (max-width: 600px) {
    .tech-cards-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      gap: 0.45rem !important;
    }

    .tech-cards-grid .glass-card {
      min-width: 0 !important;
      border-radius: 10px !important;
    }

    .tech-cards-grid .glass-card > div:first-child {
      height: 105px !important;
      padding: 0.35rem !important;
    }

    .tech-cards-grid .glass-card > div:first-child img {
      max-height: 80px !important;
    }

    .tech-cards-grid .badge-pro {
      top: 0.3rem !important;
      left: 0.3rem !important;
      font-size: 0.42rem !important;
      padding: 0.2rem 0.3rem !important;
    }

    .tech-cards-grid .badge-pro svg {
      width: 8px !important;
      height: 8px !important;
    }

    .tech-cards-grid .glass-card > div:nth-child(2) {
      padding: 0.55rem !important;
    }

    .tech-cards-grid .glass-card > div:nth-child(2) > div:first-child {
      font-size: 0.42rem !important;
      margin-bottom: 0.2rem !important;
    }

    .tech-cards-grid h3 {
      font-size: 0.58rem !important;
      line-height: 1.15 !important;
      margin-bottom: 0.25rem !important;
    }

    /* Hide description on mobile */
    .tech-cards-grid p {
      display: none !important;
    }

    .tech-cards-grid .glass-card > div:nth-child(2) > div:last-child {
      padding-top: 0.4rem !important;
      margin-top: 0.35rem !important;
    }

    .tech-cards-grid .glass-card > div:nth-child(2) > div:last-child > div {
      font-size: 0.42rem !important;
    }

    .tech-cards-grid .glass-card button {
      padding: 0.25rem 0.4rem !important;
      font-size: 0.42rem !important;
      border-radius: 20px !important;
    }
  }
`}</style>
      </section>

      {/* 5. NEW E-COMMERCE PRODUCTS SECTION */}
      <ECommerceProductsSection setActivePage={setActivePage} openSkincareDetail={openSkincareDetail} />

      {/* 6. Testimonials Section */}
      <section style={{ padding: '5rem 0', backgroundColor: '#F0F6FF' }}>
        <div className="container">
          <div className="section-header">
            <span className="text-eyebrow">CLIENT VERIFIED REVIEWS</span>
            <h2 className="heading-lg">Trusted by Leading Dermatologists & Surgeons</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }} className="test-grid">
            {REAL_TESTIMONIALS.map((test) => (
              <div key={test.id} className="glass-card" style={{ padding: '2rem', backgroundColor: '#FFFFFF' }}>
                <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem' }}>
                  {[...Array(test.rating)].map((_, i) => (
                    <Star key={i} size={18} color="#F36F21" fill="#F36F21" />
                  ))}
                </div>
                <p style={{ fontSize: '0.925rem', color: '#334155', fontStyle: 'italic', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                  "{test.quote}"
                </p>
                <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '1rem' }}>
                  <div style={{ fontWeight: 700, color: '#0B4DA2', fontSize: '0.95rem' }}>{test.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748B' }}>{test.clinic}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <style>{`
          @media (max-width: 992px) {
            .test-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>
      </section>

      {/* 6. Call To Action Banner */}
      <section style={{
        background: 'linear-gradient(135deg, #0A192F 0%, #0B4DA2 100%)',
        color: '#FFFFFF',
        padding: '4.5rem 0',
        textAlign: 'center'
      }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#F36F21', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            READY TO ELEVATE YOUR CLINIC?
          </span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0.75rem 0 1.25rem 0' }}>
            Partner with Fulcrum Cosmotech Today
          </h2>
          <p style={{ fontSize: '1.1rem', color: '#CBD5E1', marginBottom: '2rem' }}>
            Get in touch with our team of medical technology specialists for customized device demonstrations, B2B pricing, or FAAAST Academy training schedules.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button onClick={openQuoteModal} className="btn btn-orange btn-pill">
              Request B2B Quote <ArrowRight size={18} />
            </button>
            <button onClick={() => setActivePage('contact')} className="btn btn-outline-blue btn-pill" style={{ color: '#FFFFFF', borderColor: '#FFFFFF' }}>
              Contact Representative
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
