import React, { useEffect, useRef, useState } from 'react';
import { HeroSlider } from '../components/HeroSlider';
import { EcosystemCards } from '../components/EcosystemCards';
import { OurBrands } from '../components/OurBrands';
import { ECommerceProductsSection } from '../components/ECommerceProductsSection';
import { ReviewsCarousel } from '../components/ReviewsCarousel';
import { REAL_TECHNOLOGIES, REAL_PRODUCTS, REAL_ACADEMY_COURSES } from '../data/realData';
import { Cpu, Sparkles, GraduationCap, Building2, ShieldCheck, ArrowRight, Star, CheckCircle, MessageSquare } from 'lucide-react';


// Animated count-up stat (runs once when scrolled into view)
const CountUp = ({ end, decimals = 0, suffix = '' }) => {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(end); return undefined; }
    let raf;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / 1600, 1);
        setValue(end * (1 - Math.pow(1 - t, 3)));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [end]);
  const text = decimals
    ? value.toFixed(decimals)
    : Math.round(value).toLocaleString('en-IN');
  return <span ref={ref}>{text}{suffix}</span>;
};

export const HomePage = ({ setActivePage, openQuoteModal, openQuoteModalForDevice, openProductDetail, openSkincareDetail }) => {
  // Scroll-reveal: sections fade/slide in as they enter the viewport
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const els = document.querySelectorAll('.home-page > section:not(.fulcrum-hero)');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('revealed'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => { el.classList.add('reveal-init'); io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <div className="home-page">
      {/* 1. Hero Slider Section */}
      <HeroSlider setActivePage={setActivePage} openQuoteModal={openQuoteModal} />

      {/* 2. Trust Metrics Counter Section */}
      <section className="trust-metrics-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stats-item">
              <div className="stats-number"><CountUp end={500} suffix="+" /></div>
              <div className="stats-label">Satisfied Clinics</div>
            </div>
            <div className="stats-item">
              <div className="stats-number"><CountUp end={1200} suffix="+" /></div>
              <div className="stats-label">Medical Devices Installed</div>
            </div>
            <div className="stats-item">
              <div className="stats-number"><CountUp end={99.8} decimals={1} suffix="%" /></div>
              <div className="stats-label">Clinical Uptime Guarantee</div>
            </div>
          </div>
        </div>
        <style>{`
        /* Hidden by default on desktop/tablet */
        .explore-all-tech-card-mobile {
          display: none !important;
        }

          .trust-metrics-section {
            background-color: #063970;
            color: #FFFFFF;
            padding: 3rem 0;
            position: relative;
            z-index: 10;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
            text-align: center;
          }
          .stats-item {
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .stats-number {
            font-size: 2.75rem;
            font-weight: 800;
            color: #F36F21;
            line-height: 1.1;
          }
          .stats-label {
            font-size: 0.9rem;
            font-weight: 600;
            color: #BFDBFE;
            margin-top: 0.5rem;
            line-height: 1.3;
          }
          
          @media (max-width: 768px) {
            .trust-metrics-section {
              padding: 1.35rem 0 !important;
            }
            .stats-grid {
              grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
              gap: 0.5rem !important;
            }
            .stats-item + .stats-item {
              border-left: 1px solid rgba(255,255,255,0.18);
            }
            .stats-number {
              font-size: 1.45rem !important;
            }
            .stats-label {
              font-size: 0.68rem !important;
              margin-top: 0.2rem !important;
              line-height: 1.3 !important;
              padding: 0 0.25rem;
            }
          }
        `}</style>
      </section>

      {/* 3. Complete Image-Led 2x2 Ecosystem Section */}
      {/* Our Brands: six registered brand logos, one moving row */}
      <OurBrands />

      <EcosystemCards setActivePage={setActivePage} />

      {/* 4. Featured Technology Showcase */}
      <section className="featured-tech-section" style={{ padding: '5rem 0' }}>
        <div className="container">
          <div className="section-header">
            <span className="text-eyebrow">FEATURED MEDICAL DEVICES</span>
            <h2 className="heading-lg"><span className="home-heading-full">Cutting-Edge Aesthetic Equipment</span><span className="home-heading-short">Aesthetic Equipment</span></h2>
            <p className="text-lead" style={{ marginTop: '0.5rem' }}>
              Clinically verified technology engineered for maximal efficacy and safety across all skin types.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '2rem'
          }} className="tech-cards-grid">
            {REAL_TECHNOLOGIES.slice(0, 3).map((tech) => {
              const deviceStyle = {
                'tech-diode-master': { scale: 1.45 },
                'tech-cosmofrax-co2': { scale: 1.45 },
                'tech-cosmofreeze': { scale: 1.55 },
                'tech-koolvaq': { scale: 1.35 },
                'tech-cosmosonic-us900': { scale: 1.45 },
                'tech-hydroderm-re1': { scale: 1.7 }
              }[tech.id] || { scale: 1.45 };

              return (
                <div key={tech.id} className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
                  <div
                    className="tech-card-image"
                    onClick={() => openProductDetail && openProductDetail(tech.slug || tech.id)}
                    style={{
                      position: 'relative',
                      height: '220px',
                      background: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0',
                      borderBottom: '1px solid #E2E8F0',
                      cursor: 'pointer',
                      overflow: 'hidden'
                    }}
                    title={`View details for ${tech.name}`}
                  >
                    <img
                      src={tech.imageUrl}
                      alt={tech.name}
                      style={{
                        height: '100%',
                        width: '100%',
                        objectFit: 'contain',
                        mixBlendMode: 'multiply',
                        '--device-scale': String(deviceStyle.scale)
                      }}
                    />
                  <span className="badge-pro" style={{
                    position: 'absolute',
                    top: '0.75rem',
                    left: '0.75rem',
                    zIndex: 2,
                    backgroundColor: 'rgba(255,255,255,0.95)',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.35rem 0.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.65rem',
                    fontWeight: '800',
                    color: '#0B4DA2',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em'
                  }}>
                    <ShieldCheck size={12} color="#0B4DA2" /> PROFESSIONAL USE
                  </span>
                </div>

                <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <h3
                    onClick={() => openProductDetail && openProductDetail(tech.slug || tech.id)}
                    style={{
                      fontSize: '1.15rem',
                      fontWeight: 700,
                      color: '#0B4DA2',
                      marginBottom: '1.25rem',
                      cursor: 'pointer',
                      textAlign: 'center',
                      lineHeight: '1.35'
                    }}
                  >
                    {tech.name}
                  </h3>

                  <div style={{ marginTop: 'auto' }}>
                    <button
                      onClick={() => openQuoteModalForDevice(tech.name)}
                      className="btn btn-orange"
                      style={{
                        width: '100%',
                        padding: '0.65rem 1rem',
                        fontSize: '0.875rem',
                        fontWeight: '700',
                        borderRadius: '999px',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(243, 111, 33, 0.15)'
                      }}
                    >
                      Get Quote
                    </button>
                  </div>
                </div>
              </div>
            )})}

            {/* Explore All Medical Devices Card on Mobile Only */}
            <div
              className="glass-card explore-all-tech-card-mobile"
              onClick={() => setActivePage && setActivePage('technology')}
              style={{ cursor: 'pointer' }}
            >
              <div className="explore-all-inner">
                <span className="text-eyebrow">COLLECTION</span>
                <h3>Explore All Medical Devices</h3>
                <div className="explore-all-icon-circle">
                  <ArrowRight size={20} color="#FFFFFF" />
                </div>
              </div>
            </div>
          </div>

          <div className="tech-explore-all-wrapper" style={{ textAlign: 'center', marginTop: '3rem' }}>
            <button onClick={() => setActivePage('technology')} className="btn btn-primary btn-pill">
              Explore All Technologies <ArrowRight size={18} />
            </button>
          </div>
        </div>
       <style>{`
        .tech-card-image {
          padding: 0 !important;
          overflow: hidden !important;
          background: #FFFFFF !important;
        }
         .tech-card-image img {
           height: 100% !important;
           width: 100% !important;
           max-height: 100% !important;
           max-width: 100% !important;
           object-fit: contain !important;
           mix-blend-mode: multiply !important;
           transform: scale(var(--device-scale, 1.2)) !important;
           transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1) !important;
         }
         .glass-card:hover .tech-card-image img {
           transform: scale(calc(var(--device-scale, 1.2) * 1.03)) !important;
         }

  @media (max-width: 992px) {
    .tech-cards-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      gap: 0.65rem !important;
    }
  }

  @media (max-width: 600px) {
    .tech-cards-grid {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      scroll-snap-type: x mandatory !important;
      gap: 16px !important;
      width: auto !important;
      max-width: none !important;
      margin: 0 -1rem !important; /* Bleed to screen edges (container padding is 1rem on mobile) */
      padding: 0.25rem 14% 1rem 14% !important;
      scrollbar-width: none !important;
      -webkit-overflow-scrolling: touch;
    }

    .tech-cards-grid::-webkit-scrollbar {
      display: none !important;
    }

    .tech-cards-grid .glass-card {
      flex: 0 0 72% !important; /* Centred card + peek of neighbours */
      scroll-snap-align: center !important;
      width: auto !important;
      min-width: 0 !important;
      max-width: none !important;
      border-radius: 16px !important;
      box-sizing: border-box !important;
      background: #ffffff !important;
      box-shadow: 0 4px 16px rgba(10, 25, 47, 0.04) !important;
    }

    .tech-cards-grid .glass-card > div:first-child {
      height: 152px !important;
      padding: 0 !important;
    }

    .tech-cards-grid .glass-card > div:first-child img {
      max-height: 100% !important;
      height: 100% !important;
      width: 100% !important;
    }

    .tech-cards-grid .badge-pro {
      top: 0.6rem !important;
      left: 0.6rem !important;
      font-size: 0.6rem !important;
      padding: 0.28rem 0.6rem !important;
      border-radius: 9999px !important;
      display: flex !important;
      align-items: center !important;
      gap: 3px !important;
    }

    .tech-cards-grid .badge-pro svg {
      width: 10px !important;
      height: 10px !important;
    }

    .tech-cards-grid .glass-card > div:nth-child(2) {
      padding: 0.85rem 0.9rem 0.95rem !important;
    }

    .tech-cards-grid h3 {
      font-size: 0.92rem !important;
      line-height: 1.3 !important;
      margin-bottom: 0.7rem !important;
    }

    .tech-cards-grid .glass-card button {
      padding: 0.5rem 1rem !important;
      font-size: 0.78rem !important;
      border-radius: 999px !important;
      width: 100% !important;
      height: auto !important;
      min-height: 0 !important;
      font-weight: 700 !important;
    }

    .tech-explore-all-wrapper {
      display: none !important;
    }

    /* Explore All Card for mobile scroll */
    .tech-cards-grid .explore-all-tech-card-mobile {
      display: flex !important;
      flex: 0 0 72% !important;
      scroll-snap-align: center !important;
      background: linear-gradient(135deg, #0a192f 0%, #0b4da2 100%) !important;
      border: none !important;
      align-items: center !important;
      justify-content: center !important;
      color: #ffffff !important;
      padding: 1.5rem 1.25rem !important;
      text-align: center !important;
      box-sizing: border-box !important;
      border-radius: 16px !important;
      box-shadow: 0 10px 30px rgba(11, 77, 162, 0.15) !important;
    }

    .explore-all-tech-card-mobile .explore-all-inner {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      justify-content: center !important;
    }

    .explore-all-tech-card-mobile .text-eyebrow {
      color: #f36f21 !important;
      font-size: 0.75rem !important;
      font-weight: 800 !important;
      letter-spacing: 0.1em !important;
      margin-bottom: 0.5rem !important;
      display: block !important;
    }

    .tech-cards-grid .explore-all-tech-card-mobile h3 {
      font-size: 1.12rem !important;
      font-weight: 800 !important;
      color: #ffffff !important;
      margin: 0.4rem 0 1.1rem 0 !important;
      line-height: 1.3 !important;
      height: auto !important;
      display: block !important;
      -webkit-line-clamp: none !important;
      overflow: visible !important;
    }

    .explore-all-tech-card-mobile .explore-all-icon-circle {
      width: 46px !important;
      height: 46px !important;
      border-radius: 50% !important;
      background-color: #f36f21 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      box-shadow: 0 4px 14px rgba(243, 111, 33, 0.4) !important;
    }
  }
`}</style>
      </section>

      {/* 5. NEW E-COMMERCE PRODUCTS SECTION */}
      <ECommerceProductsSection setActivePage={setActivePage} openSkincareDetail={openSkincareDetail} />

      {/* 6. Testimonials Section */}
      <section className="testimonials-section" style={{ padding: '5rem 0', backgroundColor: '#F0F6FF' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2.5rem' }}>
            <span className="text-eyebrow">CUSTOMER & DOCTOR REVIEWS</span>
            <h2 className="heading-lg">What Our Customers Say</h2>
          </div>

          <ReviewsCarousel />
        </div>
      </section>

      {/* 7. Call To Action Banner */}
      <section 
        className="cta-banner-section" 
        style={{
          background: 'linear-gradient(135deg, #0A192F 0%, #0B4DA2 100%)',
          color: '#FFFFFF',
          padding: '3.5rem 0',
          textAlign: 'center'
        }}
      >
        <div className="container" style={{ maxWidth: '600px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Fulcrum Cosmotech Today
          </h2>
          <p style={{ fontSize: '1.05rem', color: '#CBD5E1', marginBottom: '1.5rem', lineHeight: 1.5 }}>
            Connect with our team for medical technology, products and clinic consulting.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button onClick={openQuoteModal} className="btn btn-orange btn-pill" style={{ padding: '0.75rem 2rem', fontSize: '0.95rem' }}>
              Request B2B Quote
            </button>
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 768px) {
          .featured-tech-section {
            padding: 2rem 0 !important;
          }
          .testimonials-section {
            padding: 2rem 0 !important;
          }
          .cta-banner-section {
            padding: 2rem 0 !important;
          }
          .cta-banner-section h2 {
            font-size: 1.4rem !important;
          }
          .cta-banner-section p {
            font-size: 0.95rem !important;
            padding: 0 10px;
          }
        }
      `}</style>
    </div>
  );
};
