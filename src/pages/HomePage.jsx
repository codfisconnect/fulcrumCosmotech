import React from 'react';
import { HeroSlider } from '../components/HeroSlider';
import { REAL_TECHNOLOGIES, REAL_PRODUCTS, REAL_ACADEMY_COURSES, REAL_TESTIMONIALS } from '../data/realData';
import { Cpu, Sparkles, GraduationCap, Building2, ShieldCheck, ArrowRight, Star, CheckCircle, MessageSquare } from 'lucide-react';

export const HomePage = ({ setActivePage, openQuoteModal, openQuoteModalForDevice }) => {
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

      {/* 3. Complete Ecosystem Section */}
      <section style={{ padding: '5rem 0', backgroundColor: '#F8FAFC' }}>
        <div className="container">
          <div className="section-header">
            <span className="text-eyebrow">INTEGRATED AESTHETIC ECOSYSTEM</span>
            <h2 className="heading-lg">360° Support for Modern Aesthetic Practices</h2>
            <p className="text-lead" style={{ marginTop: '0.5rem' }}>
              We combine world-class medical devices, clinical formulations, expert training, and practice consulting under one roof.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '2rem'
          }} className="eco-grid">
            
            {/* Tech Card */}
            <div className="glass-card" style={{ padding: '2.25rem', backgroundColor: '#FFFFFF' }}>
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                backgroundColor: '#EBF3FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}>
                <Cpu size={28} color="#0B4DA2" />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
                Advanced Aesthetic Technology
              </h3>
              <p style={{ color: '#64748B', fontSize: '0.95rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                High-performance 808nm Diode Lasers, Fractional CO2, 7D HIFU, RF Microneedling, and Picosecond platforms engineered with precision cooling and safety certification.
              </p>
              <button onClick={() => setActivePage('technology')} className="btn btn-outline-blue btn-pill" style={{ fontSize: '0.875rem' }}>
                Explore Technology Catalogue <ArrowRight size={16} />
              </button>
            </div>

            {/* Products Card */}
            <div className="glass-card" style={{ padding: '2.25rem', backgroundColor: '#FFFFFF' }}>
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                backgroundColor: '#FFF4EC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}>
                <Sparkles size={28} color="#F36F21" />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
                Premium Skincare Products
              </h3>
              <p style={{ color: '#64748B', fontSize: '0.95rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                Clinical-grade serums and creams enriched with Hyaluronic Acid, Vitamin C 20%, Peptides, and Niacinamide formulated specifically for post-laser recovery and skin rejuvenation.
              </p>
              <button onClick={() => setActivePage('products')} className="btn btn-outline-orange btn-pill" style={{ fontSize: '0.875rem' }}>
                Browse Skincare Line <ArrowRight size={16} />
              </button>
            </div>

            {/* Academy Card */}
            <div className="glass-card" style={{ padding: '2.25rem', backgroundColor: '#FFFFFF' }}>
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                backgroundColor: '#EBF3FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}>
                <GraduationCap size={28} color="#0B4DA2" />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
                FAAAST Academy Training
              </h3>
              <p style={{ color: '#64748B', fontSize: '0.95rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                Certified hands-on workshops, live patient demonstrations, and masterclasses in medical cosmetology, laser safety, and injectable procedures.
              </p>
              <button onClick={() => setActivePage('academy')} className="btn btn-outline-blue btn-pill" style={{ fontSize: '0.875rem' }}>
                View Academy Courses <ArrowRight size={16} />
              </button>
            </div>

            {/* Consulting Card */}
            <div className="glass-card" style={{ padding: '2.25rem', backgroundColor: '#FFFFFF' }}>
              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                backgroundColor: '#FFF4EC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}>
                <Building2 size={28} color="#F36F21" />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
                Clinic Consulting & Support
              </h3>
              <p style={{ color: '#64748B', fontSize: '0.95rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                Turnkey clinic setup guidance, floorplan design, equipment ROI analysis, staff training, and clinical protocol SOP development.
              </p>
              <button onClick={() => setActivePage('consulting')} className="btn btn-outline-orange btn-pill" style={{ fontSize: '0.875rem' }}>
                Explore Turnkey Consulting <ArrowRight size={16} />
              </button>
            </div>

          </div>
        </div>
        <style>{`
          @media (max-width: 768px) {
            .eco-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>
      </section>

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
                <div style={{
                  position: 'relative',
                  height: '220px',
                  background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '1rem',
                  borderBottom: '1px solid #E2E8F0'
                }}>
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
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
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
            .tech-cards-grid { grid-template-columns: repeat(2, 1fr) !important; }
          }
          @media (max-width: 600px) {
            .tech-cards-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>
      </section>

      {/* 5. Testimonials Section */}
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
