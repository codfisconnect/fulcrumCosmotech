import React, { useState } from 'react';
import { REAL_TECHNOLOGIES } from '../data/realData';
import { ShieldCheck, Cpu, CheckCircle, ArrowRight, Zap, RefreshCw } from 'lucide-react';

export const TechnologyPage = ({ openQuoteModalForDevice }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTechModal, setActiveTechModal] = useState(null);

  const categories = ['All', 'Laser Hair Removal', 'Fractional Resurfacing', 'Non-Surgical Facelift', 'RF Microneedling', 'Picosecond Laser', 'Medical Hydro-Facial'];

  const filteredTechnologies = selectedCategory === 'All'
    ? REAL_TECHNOLOGIES
    : REAL_TECHNOLOGIES.filter(tech => tech.category === selectedCategory);

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: '#F8FAFC' }}>
      <div className="container">
        
        {/* Page Header */}
        <div className="section-header" style={{ marginBottom: '2.5rem' }}>
          <span className="text-eyebrow">ADVANCED MEDICAL DEVICES</span>
          <h1 className="heading-lg">Aesthetic Technology Catalogue</h1>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            Clinically validated, FDA & CE medical-grade aesthetic workstations engineered for precision outcomes.
          </p>
        </div>

        {/* Category Filters */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginBottom: '3rem'
        }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.875rem',
                fontWeight: selectedCategory === cat ? 700 : 500,
                backgroundColor: selectedCategory === cat ? '#0B4DA2' : '#FFFFFF',
                color: selectedCategory === cat ? '#FFFFFF' : '#334155',
                border: '1px solid',
                borderColor: selectedCategory === cat ? '#0B4DA2' : '#E2E8F0',
                boxShadow: selectedCategory === cat ? '0 4px 12px rgba(11,77,162,0.2)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Device Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '2rem'
        }} className="tech-grid">
          {filteredTechnologies.map((tech) => (
            <div key={tech.id} className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
              <div style={{
                position: 'relative',
                height: '240px',
                background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1.25rem',
                borderBottom: '1px solid #E2E8F0'
              }}>
                <img
                  src={tech.imageUrl}
                  alt={tech.name}
                  style={{
                    maxHeight: '100%',
                    maxWidth: '100%',
                    objectFit: 'contain',
                    filter: 'drop-shadow(0 8px 16px rgba(11,77,162,0.12))'
                  }}
                />
                {tech.isProfessionalOnly && (
                  <span className="badge-pro" style={{ position: 'absolute', top: '1rem', left: '1rem', backgroundColor: 'rgba(255,255,255,0.95)', boxShadow: '0 2px 6px rgba(0,0,0,0.06)' }}>
                    <ShieldCheck size={14} color="#0B4DA2" /> Professional Medical Use
                  </span>
                )}
              </div>

              <div style={{ padding: '1.75rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#F36F21', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  {tech.category}
                </div>
                
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0B4DA2', marginBottom: '0.5rem' }}>
                  {tech.name}
                </h3>
                
                <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                  {tech.description}
                </p>

                {/* Specs Pill List */}
                <div style={{ backgroundColor: '#F0F6FF', padding: '0.85rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <span style={{ color: '#64748B' }}>Wavelength / Tech:</span>
                    <strong style={{ color: '#0B4DA2' }}>{tech.wavelength}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748B' }}>Cooling System:</span>
                    <strong style={{ color: '#0B4DA2' }}>{tech.coolingSystem}</strong>
                  </div>
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', gap: '0.75rem' }}>
                  <button
                    onClick={() => setActiveTechModal(tech)}
                    className="btn btn-outline-blue"
                    style={{ flex: 1, padding: '0.6rem 0.85rem', fontSize: '0.825rem' }}
                  >
                    View Specs
                  </button>
                  
                  <button
                    onClick={() => openQuoteModalForDevice(tech.name)}
                    className="btn btn-orange"
                    style={{ flex: 1, padding: '0.6rem 0.85rem', fontSize: '0.825rem' }}
                  >
                    Get Quote
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Detailed Spec Modal */}
        {activeTechModal && (
          <div className="modal-overlay" onClick={() => setActiveTechModal(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '680px' }}>
              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0.5rem',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(11,77,162,0.08)'
                }}>
                  <img src={activeTechModal.imageUrl} alt={activeTechModal.name} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <span className="badge-pro" style={{ marginBottom: '0.35rem' }}>{activeTechModal.category}</span>
                  <h2 className="heading-md" style={{ color: '#0B4DA2', fontSize: '1.25rem' }}>{activeTechModal.name}</h2>
                  <p style={{ fontSize: '0.825rem', color: '#F36F21', fontWeight: 700 }}>{activeTechModal.tagline}</p>
                </div>
                <button onClick={() => setActiveTechModal(null)} style={{ color: '#64748B', fontSize: '1.2rem', padding: '0.25rem' }}>✕</button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', backgroundColor: '#F8FAFC', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Wavelength</div>
                  <div style={{ fontWeight: 700, color: '#0B4DA2', fontSize: '0.9rem' }}>{activeTechModal.wavelength}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Power Output</div>
                  <div style={{ fontWeight: 700, color: '#0B4DA2', fontSize: '0.9rem' }}>{activeTechModal.powerOutput}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Cooling System</div>
                  <div style={{ fontWeight: 700, color: '#0B4DA2', fontSize: '0.9rem' }}>{activeTechModal.coolingSystem}</div>
                </div>
              </div>

              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1E293B', marginBottom: '0.5rem' }}>Clinical Applications</h4>
              <ul style={{ listStyle: 'none', marginBottom: '1.25rem' }}>
                {activeTechModal.applications.map((app, idx) => (
                  <li key={idx} style={{ fontSize: '0.875rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <CheckCircle size={16} color="#0B4DA2" /> {app}
                  </li>
                ))}
              </ul>

              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1E293B', marginBottom: '0.5rem' }}>Key Clinical Benefits</h4>
              <ul style={{ listStyle: 'none', marginBottom: '1.5rem' }}>
                {activeTechModal.benefits.map((ben, idx) => (
                  <li key={idx} style={{ fontSize: '0.875rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <Zap size={16} color="#F36F21" /> {ben}
                  </li>
                ))}
              </ul>

              <button
                onClick={() => {
                  const techName = activeTechModal.name;
                  setActiveTechModal(null);
                  openQuoteModalForDevice(techName);
                }}
                className="btn btn-orange"
                style={{ width: '100%' }}
              >
                Request Quote for {activeTechModal.name}
              </button>
            </div>
          </div>
        )}

      </div>
      <style>{`
        @media (max-width: 992px) {
          .tech-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 600px) {
          .tech-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
