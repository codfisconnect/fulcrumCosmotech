import React, { useState, useEffect } from 'react';
import { ArrowRight, GraduationCap, Cpu, Sparkles, Building2, ChevronLeft, ChevronRight } from 'lucide-react';

export const HeroSlider = ({ setActivePage, openQuoteModal }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 'slide-1',
      eyebrow: 'ADVANCED TECHNOLOGY • PROFESSIONAL RESULTS',
      title: 'Powering the Future of Aesthetics.',
      description: 'Discover advanced aesthetic technology designed to help professionals deliver precision, performance and exceptional results.',
      primaryBtn: 'Explore Technology',
      primaryAction: () => setActivePage('technology'),
      secondaryBtn: 'Get a Quote',
      secondaryAction: () => openQuoteModal(),
      bgGradient: 'linear-gradient(135deg, #F0F6FF 0%, #E6F0FA 60%, #FFFFFF 100%)',
      heroImage: 'https://images.unsplash.com/photo-1512290900676-26c2a5a545b6?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'slide-2',
      eyebrow: 'CLINICAL FORMULATIONS • DERMATOLOGIST PROVEN',
      title: 'Elevate Skin Health with Professional Products.',
      description: 'Medical-grade serums, post-laser care, and restorative formulations engineered to amplify clinical treatment outcomes.',
      primaryBtn: 'Explore Skincare',
      primaryAction: () => setActivePage('products'),
      secondaryBtn: 'Enquire via WhatsApp',
      secondaryAction: () => window.open('https://wa.me/911245678987?text=Hi%20Fulcrum%20Cosmotech,%20I%20want%20to%20enquire%20about%20professional%20skincare%20products.', '_blank'),
      bgGradient: 'linear-gradient(135deg, #FFF4EC 0%, #F0F6FF 60%, #FFFFFF 100%)',
      heroImage: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'slide-3',
      eyebrow: 'FAAAST ACADEMY • PRACTICAL HANDS-ON TRAINING',
      title: 'Master Aesthetic Medicine with Industry Experts.',
      description: 'Certified clinical courses, live model workshops, and career placement support for doctors and aesthetic practitioners.',
      primaryBtn: 'Explore Courses',
      primaryAction: () => setActivePage('academy'),
      secondaryBtn: 'Apply for Training',
      secondaryAction: () => setActivePage('academy'),
      bgGradient: 'linear-gradient(135deg, #EBF3FF 0%, #F8FAFC 60%, #FFFFFF 100%)',
      heroImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 'slide-4',
      eyebrow: 'TURNKEY SOLUTIONS • CLINIC GROWTH SUPPORT',
      title: 'Build & Scale Your Aesthetic Practice.',
      description: 'End-to-end business consulting, floor design, technology portfolio selection, and staff clinical coaching.',
      primaryBtn: 'Book Consultation',
      primaryAction: () => setActivePage('consulting'),
      secondaryBtn: 'Talk to Expert',
      secondaryAction: () => setActivePage('consulting'),
      bgGradient: 'linear-gradient(135deg, #F0F6FF 0%, #FFF4EC 60%, #FFFFFF 100%)',
      heroImage: 'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80'
    }
  ];

  const pillars = [
    {
      id: 'pillar-academy',
      icon: GraduationCap,
      color: '#0B4DA2',
      title: 'FAAAST Academy',
      subtitle: 'Hands-on training by industry experts',
      page: 'academy'
    },
    {
      id: 'pillar-tech',
      icon: Cpu,
      color: '#0B4DA2',
      title: 'Advanced Technology',
      subtitle: 'Cutting-edge devices for better outcomes',
      page: 'technology'
    },
    {
      id: 'pillar-products',
      icon: Sparkles,
      color: '#F36F21',
      title: 'Premium Products',
      subtitle: 'Professional skincare for every need',
      page: 'products'
    },
    {
      id: 'pillar-consulting',
      icon: Building2,
      color: '#F36F21',
      title: 'Clinic Consulting',
      subtitle: 'End-to-end business growth support',
      page: 'consulting'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const activeSlideData = slides[currentSlide];

  return (
    <section style={{
      position: 'relative',
      background: activeSlideData.bgGradient,
      padding: '4rem 0 3.5rem 0',
      overflow: 'hidden',
      transition: 'background 0.8s ease'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1.1fr 0.9fr',
          gap: '3rem',
          alignItems: 'center',
          minHeight: '440px'
        }} className="hero-grid">
          
          {/* Left Hero Text Column */}
          <div>
            <span className="text-eyebrow">
              {activeSlideData.eyebrow}
            </span>

            <h1 className="heading-xl" style={{ marginBottom: '1.25rem' }}>
              {activeSlideData.title}
            </h1>

            <p className="text-lead" style={{ marginBottom: '2.25rem', maxWidth: '580px' }}>
              {activeSlideData.description}
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button 
                onClick={activeSlideData.primaryAction} 
                className="btn btn-primary"
              >
                {activeSlideData.primaryBtn} <ArrowRight size={18} />
              </button>

              <button 
                onClick={activeSlideData.secondaryAction} 
                className="btn btn-outline-orange"
              >
                {activeSlideData.secondaryBtn} <ArrowRight size={18} />
              </button>
            </div>

            {/* Slider Dots */}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '2.5rem', alignItems: 'center' }}>
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  style={{
                    width: currentSlide === idx ? '28px' : '10px',
                    height: '10px',
                    borderRadius: '9999px',
                    backgroundColor: currentSlide === idx ? '#F36F21' : '#BFDBFE',
                    transition: 'all 0.3s ease',
                    padding: 0
                  }}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Right Showcase Column (Hero Image Visual) */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <div style={{
              position: 'relative',
              width: '100%',
              maxWidth: '480px',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(11,77,162,0.18)',
              border: '4px solid #FFFFFF'
            }}>
              <img
                src={activeSlideData.heroImage}
                alt="Aesthetic Medical Technology"
                style={{ width: '100%', height: '380px', objectFit: 'cover', display: 'block' }}
              />
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(10,25,47,0.7) 0%, transparent 60%)',
                display: 'flex',
                alignItems: 'flex-end',
                padding: '1.5rem'
              }}>
                <div style={{ color: '#FFFFFF' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#F36F21', letterSpacing: '0.1em' }}>
                    FULCRUM PLATFORM
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                    Certified Aesthetic Solutions
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Key Pillars Feature Cards Grid (Analyzed directly from UI Screenshot) */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '1.25rem',
          marginTop: '3.5rem'
        }} className="pillars-grid">
          {pillars.map((pillar) => {
            const IconComp = pillar.icon;
            return (
              <div
                key={pillar.id}
                onClick={() => setActivePage(pillar.page)}
                className="glass-card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: pillar.color === '#F36F21' ? '#FFF4EC' : '#EBF3FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <IconComp size={22} color={pillar.color} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1E293B', marginBottom: '0.15rem' }}>
                    {pillar.title}
                  </h4>
                  <p style={{ fontSize: '0.775rem', color: '#64748B', lineHeight: 1.3 }}>
                    {pillar.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (max-width: 992px) {
          .hero-grid { grid-template-columns: 1fr !important; gap: 2rem !important; }
          .pillars-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 576px) {
          .pillars-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
};
