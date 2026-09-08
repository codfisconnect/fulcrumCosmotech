import React, { useState } from 'react';
import { 
  Building2, CheckCircle2, ArrowRight, Phone, Send, X, ShieldCheck, 
  TrendingUp, Award, Users, Settings, Layers, Sparkles, DollarSign, 
  HelpCircle, Clock, Check, ChevronRight, Briefcase, FileText, CheckCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { apiFetch } from '../lib/api';
import heroClinic from '../assets/hero/hero-clinic.png';

export const ConsultingPage = ({ setActivePage, openQuoteModalForDevice }) => {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: user?.user_metadata?.full_name || '',
    email: user?.email || '',
    phone: user?.user_metadata?.phone || '',
    city: '',
    projectScope: 'New Aesthetic Clinic Setup',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // POST enquiry to Spring Boot backend
      try {
        await apiFetch('/api/enquiries', {
          method: 'POST',
          body: JSON.stringify({
            fullName: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            subject: `Consulting Booking: ${formData.projectScope}`,
            message: `City: ${formData.city}. Scope: ${formData.projectScope}. Details: ${formData.message}`
          })
        });
      } catch (err) {
        console.error("Backend enquiry submission failed:", err);
      }

      if (isSupabaseConfigured) {
        await supabase.from('enquiries').insert([
          {
            user_id: user?.id || null,
            full_name: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            subject: `Consulting Booking: ${formData.projectScope}`,
            message: `City: ${formData.city}. Scope: ${formData.projectScope}. Details: ${formData.message}`
          }
        ]);
      }

      // Save to local storage for demo persistence
      const existing = JSON.parse(localStorage.getItem('fulcrum_demo_enquiries') || '[]');
      existing.push({
        id: 'enq_' + Date.now(),
        ...formData,
        subject: `Consulting Booking: ${formData.projectScope}`,
        created_at: new Date().toISOString()
      });
      localStorage.setItem('fulcrum_demo_enquiries', JSON.stringify(existing));

      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToBookingForm = () => {
    const element = document.getElementById('consulting-booking-form');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div style={{ backgroundColor: '#FFFFFF', color: 'var(--text-primary)' }}>
      
      {/* 1. HERO SECTION */}
      <section style={{ 
        position: 'relative', 
        padding: '5rem 0', 
        background: 'var(--bg-gradient-hero)', 
        overflow: 'hidden' 
      }}>
        <div className="container">
          <div className="consult-hero-grid">
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span className="text-eyebrow">360° CLINIC GROWTH & SERVICES</span>
              <h1 className="heading-xl" style={{ marginBottom: '1.25rem' }}>
                End-to-End Clinic Growth & Consulting
              </h1>
              <p className="text-lead" style={{ marginBottom: '2.25rem', maxWidth: '580px' }}>
                Fulcrum helps modern aesthetic clinics launch, scale, and thrive. From floor planning and legal licensing to device selection, clinical protocol design, and patient growth strategy.
              </p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button onClick={scrollToBookingForm} className="btn btn-primary btn-pill">
                  Book a Consultation <ArrowRight size={18} />
                </button>
                <button onClick={() => openQuoteModalForDevice('')} className="btn btn-outline-blue btn-pill" style={{ backgroundColor: '#FFFFFF' }}>
                  Get a Quote
                </button>
              </div>
            </div>
            <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <div className="consult-hero-img-wrap">
                <img 
                  src={heroClinic} 
                  alt="Aesthetic Clinic Consulting" 
                  className="consult-hero-img"
                />
                <div className="consult-hero-accent-badge">
                  <ShieldCheck size={20} color="#F36F21" />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--primary-blue)' }}>Turnkey Support</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>ISO & Medical Certified</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHY CLINIC CONSULTING */}
      <section style={{ padding: '6rem 0', backgroundColor: '#F8FAFC' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '4rem', textAlign: 'center' }}>
            <span className="text-eyebrow">THE FOUNDATION OF SUCCESS</span>
            <h2 className="heading-lg">Navigating the Path to a High-Yield Practice</h2>
            <p className="text-lead" style={{ marginTop: '0.75rem', maxWidth: '720px', margin: '0.75rem auto 0 auto' }}>
              Setting up or expanding an aesthetic clinic involves critical decisions across technology, compliance, and marketing. We eliminate the guesswork to build profitable practices.
            </p>
          </div>

          <div className="consult-cards-grid-4">
            <div className="glass-card flex-card" style={{ backgroundColor: '#FFFFFF', padding: '2.25rem' }}>
              <div className="icon-circle orange-bg" style={{ marginBottom: '1.25rem' }}>
                <Layers size={24} color="var(--accent-orange)" />
              </div>
              <h3 className="heading-md" style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--primary-blue)' }}>Strategic Space Planning</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                A poorly designed clinic layout ruins treatment flow and compromises patient privacy. We design ergonomic layouts to optimize movement and comfort.
              </p>
            </div>

            <div className="glass-card flex-card" style={{ backgroundColor: '#FFFFFF', padding: '2.25rem' }}>
              <div className="icon-circle blue-bg" style={{ marginBottom: '1.25rem' }}>
                <DollarSign size={24} color="var(--primary-blue)" />
              </div>
              <h3 className="heading-md" style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--primary-blue)' }}>Device ROI Maximization</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Choosing the wrong technology is the leading cause of early clinic failure. We structure technology portfolios with clear, audited payback calculations.
              </p>
            </div>

            <div className="glass-card flex-card" style={{ backgroundColor: '#FFFFFF', padding: '2.25rem' }}>
              <div className="icon-circle orange-bg" style={{ marginBottom: '1.25rem' }}>
                <Settings size={24} color="var(--accent-orange)" />
              </div>
              <h3 className="heading-md" style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--primary-blue)' }}>Standardized Clinical SOPs</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Inconsistent results lead to client churn and legal risks. We draft step-by-step treatment workflows and strict safety validation parameters.
              </p>
            </div>

            <div className="glass-card flex-card" style={{ backgroundColor: '#FFFFFF', padding: '2.25rem' }}>
              <div className="icon-circle blue-bg" style={{ marginBottom: '1.25rem' }}>
                <Users size={24} color="var(--primary-blue)" />
              </div>
              <h3 className="heading-md" style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--primary-blue)' }}>Sustainable Patient Growth</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Relying on discount deals degrades premium positioning. We deploy targeted B2B and B2C acquisition systems to secure loyal, high-value patients.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR CONSULTING APPROACH */}
      <section style={{ padding: '6rem 0' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '4.5rem', textAlign: 'center' }}>
            <span className="text-eyebrow">METHODOLOGY</span>
            <h2 className="heading-lg">Our 4-Phase Implementation Blueprint</h2>
            <p className="text-lead" style={{ marginTop: '0.75rem', maxWidth: '700px', margin: '0.75rem auto 0 auto' }}>
              We partner with you through every milestone, ensuring a seamless journey from raw concept layout to scaled multi-site clinical operation.
            </p>
          </div>

          <div className="timeline-container">
            <div className="timeline-item">
              <div className="timeline-number">01</div>
              <div className="timeline-content">
                <h4 style={{ color: 'var(--primary-blue)', fontWeight: 800, fontSize: '1.2rem', marginBottom: '0.5rem' }}>Phase 1: Viability & Strategy</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Catchment area analysis, competitive mapping, service menu pricing, and detailed multi-year financial ROI modeling.
                </p>
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-number">02</div>
              <div className="timeline-content">
                <h4 style={{ color: 'var(--primary-blue)', fontWeight: 800, fontSize: '1.2rem', marginBottom: '0.5rem' }}>Phase 2: Layout & Regulatory</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Ergonomic floor plan drawings, medical waste disposal alignment, electrical safety specs, and licensing check validation.
                </p>
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-number">03</div>
              <div className="timeline-content">
                <h4 style={{ color: 'var(--primary-blue)', fontWeight: 800, fontSize: '1.2rem', marginBottom: '0.5rem' }}>Phase 3: Technology & SOPs</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Procuring certified laser & RF platforms, establishing clinical treatment guidelines, and providing live staff shadowing.
                </p>
              </div>
            </div>

            <div className="timeline-item">
              <div className="timeline-number">04</div>
              <div className="timeline-content">
                <h4 style={{ color: 'var(--primary-blue)', fontWeight: 800, fontSize: '1.2rem', marginBottom: '0.5rem' }}>Phase 4: Launch & Scaling</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Marketing campaign rollout, Google Maps SEO optimization, recovery skincare product placement, and patient subscription strategies.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CLINIC SETUP & BUSINESS STRATEGY */}
      <section style={{ padding: '5rem 0', backgroundColor: '#F8FAFC', borderTop: '1px solid var(--border-light)' }}>
        <div className="container">
          <div className="feature-split-grid">
            <div>
              <span className="text-eyebrow">PILLAR 1</span>
              <h2 className="heading-lg" style={{ marginBottom: '1.5rem' }}>Clinic Setup & Strategic Planning</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem' }}>
                Establishing a premium brand identity in a crowded market requires careful space management and pricing strategies. We set up clinics with compliant operational structures.
              </p>
              <ul className="consult-feature-list">
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Floor Plan Optimization</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Ergonomic room plans ensuring separation of patient intake, high-end sterile treatment rooms, and quiet recovery suites.</span>
                  </div>
                </li>
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Financial Payback Projections</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Calculations for consumables cost, pricing matrices per session, package discount structures, and device breakeven metrics.</span>
                  </div>
                </li>
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Regulatory Checklist Validation</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Guides on laser room safety codes, waste disposal approvals, and local municipality medical clinic licensing.</span>
                  </div>
                </li>
              </ul>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="visual-display-box" style={{ background: '#FFFFFF', padding: '2.5rem', borderRadius: '20px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)', width: '100%' }}>
                <h4 style={{ color: 'var(--primary-blue)', fontWeight: 800, marginBottom: '1.25rem', borderBottom: '2px solid #FFF4EC', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Building2 size={20} color="var(--accent-orange)" /> Clinic Planning Checklist
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem', backgroundColor: '#F0F6FF', borderRadius: '8px', borderLeft: '4px solid var(--primary-blue)' }}>
                    <CheckCircle2 size={16} color="var(--primary-blue)" />
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary-blue)' }}>Room Layout Ergonomics Drawing</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem', backgroundColor: '#FFF4EC', borderRadius: '8px', borderLeft: '4px solid var(--accent-orange)' }}>
                    <CheckCircle2 size={16} color="var(--accent-orange)" />
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--accent-orange)' }}>Breakeven & Consumables Pricing</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                    <Clock size={16} color="var(--text-light)" />
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Medical License Dossier Review</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.65rem', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                    <Clock size={16} color="var(--text-light)" />
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Aesthetic Treatment Package Structure</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TECHNOLOGY & DEVICE PLANNING */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div className="feature-split-grid invert">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="visual-display-box" style={{ background: 'var(--dark-navy)', padding: '2.5rem', borderRadius: '20px', color: '#FFFFFF', boxShadow: 'var(--shadow-lg)', width: '100%' }}>
                <h4 style={{ color: '#FFFFFF', fontWeight: 800, marginBottom: '1.25rem', borderBottom: '2px solid rgba(243, 111, 33, 0.4)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Sparkles size={20} color="var(--accent-orange)" /> Equipment Audit Template
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', fontSize: '0.85rem' }}>
                    <span>808nm Diode Laser Master</span>
                    <span style={{ color: '#86EFAC', fontWeight: 800 }}>88% Target ROI</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', fontSize: '0.85rem' }}>
                    <span>Fractional CO2 Laser</span>
                    <span style={{ color: '#86EFAC', fontWeight: 800 }}>6.2 Months Payback</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', fontSize: '0.85rem' }}>
                    <span>7D HIFU Contour Ultra</span>
                    <span style={{ color: '#FDBA74', fontWeight: 800 }}>Expansion Needed</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.65rem', fontSize: '0.85rem' }}>
                    <span>RF Microneedling Pro</span>
                    <span style={{ color: '#86EFAC', fontWeight: 800 }}>82% Target ROI</span>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <span className="text-eyebrow">PILLAR 2</span>
              <h2 className="heading-lg" style={{ marginBottom: '1.5rem' }}>Technology Portfolio & ROI Audits</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem' }}>
                Your technology portfolio is your primary revenue engine. We evaluate your current systems or procurement plan to ensure you deploy devices that align with local client demand and provide high margins.
              </p>
              <ul className="consult-feature-list">
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Capability Gap Analysis</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Identifying clinical niches (e.g. hair removal, skin rejuvenation, body shaping) missing from your local market catchment area.</span>
                  </div>
                </li>
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Equipment Trade-in & Upgrades</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Formulating financial pathways to swap legacy or low-utilization equipment for cutting-edge laser and RF technologies.</span>
                  </div>
                </li>
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Parameter Tuning Guide</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Calibrating treatment settings to maximize efficacy and minimize post-care skin downtime, boosting word-of-mouth referrals.</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. OPERATIONS & WORKFLOW */}
      <section style={{ padding: '5rem 0', backgroundColor: '#F8FAFC', borderTop: '1px solid var(--border-light)' }}>
        <div className="container">
          <div className="feature-split-grid">
            <div>
              <span className="text-eyebrow">PILLAR 3</span>
              <h2 className="heading-lg" style={{ marginBottom: '1.5rem' }}>Operations & Clinical SOP manuals</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem' }}>
                Standardized operations guarantee clinical safety and allow your clinic to function smoothly without requiring constant physician oversight. We document customized workflow manual protocols.
              </p>
              <ul className="consult-feature-list">
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Standard Treatment SOPs</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Manuals detailing patient prep, patch testing, visual parameter adjustment, and immediate post-procedure recovery protocols.</span>
                  </div>
                </li>
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Clinical Staff Coaching</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Coordinating with FAAAST Academy for hands-on, live patient training to build master-level confidence in technicians and junior doctors.</span>
                  </div>
                </li>
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Consent & Liability Documentation</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Legally reviewed medical intake forms, custom post-care guidance leaflets, and treatment tracking logs.</span>
                  </div>
                </li>
              </ul>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="visual-display-box" style={{ background: '#FFFFFF', padding: '2.5rem', borderRadius: '20px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)', width: '100%' }}>
                <h4 style={{ color: 'var(--primary-blue)', fontWeight: 800, marginBottom: '1.25rem', borderBottom: '2px solid #FFF4EC', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Award size={20} color="var(--accent-orange)" /> Standard Operating Manuals
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Patient Intake & Skin Analysis Guide</span>
                    <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>Active SOP</span>
                  </div>
                  <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Laser Safety & Eye Protection Protocol</span>
                    <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>Active SOP</span>
                  </div>
                  <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Complication Handling & Escalation Matrix</span>
                    <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>Active SOP</span>
                  </div>
                  <div style={{ padding: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Skincare Recovery Kit Dispatch SOP</span>
                    <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>Active SOP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. GROWTH & PATIENT EXPERIENCE */}
      <section style={{ padding: '5rem 0', borderTop: '1px solid var(--border-light)' }}>
        <div className="container">
          <div className="feature-split-grid invert">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="visual-display-box" style={{ background: '#FFFFFF', padding: '2.5rem', borderRadius: '20px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)', width: '100%' }}>
                <h4 style={{ color: 'var(--primary-blue)', fontWeight: 800, marginBottom: '1.25rem', borderBottom: '2px solid #FFF4EC', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Briefcase size={20} color="var(--accent-orange)" /> Patient Growth Funnel
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem' }}>
                  <div style={{ padding: '0.65rem', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 800, color: 'var(--primary-blue)' }}>Step 1: Local Search Maps</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Rank in the top 3 for "Laser Hair Removal Near Me" query.</div>
                  </div>
                  <div style={{ padding: '0.65rem', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 800, color: 'var(--primary-blue)' }}>Step 2: Conversion Offer Page</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Provide diagnostic skin scan consultation lead offer.</div>
                  </div>
                  <div style={{ padding: '0.65rem', backgroundColor: '#F8FAFC', borderRadius: '8px' }}>
                    <div style={{ fontWeight: 800, color: 'var(--primary-blue)' }}>Step 3: Skincare Cross-Selling</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>Cross-sell premium recovery serums at post-care checkout.</div>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <span className="text-eyebrow">PILLAR 4</span>
              <h2 className="heading-lg" style={{ marginBottom: '1.5rem' }}>Growth & Skincare Product Upgrades</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem' }}>
                Maximizing patient lifetime value is more cost-effective than continuous acquisition. We help you design marketing campaigns and train staff to bundle treatments with retail skincare.
              </p>
              <ul className="consult-feature-list">
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Local Digital Marketing</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Setting up targeted local search Google Ads, maps ranking optimizations, and patient case study funnels.</span>
                  </div>
                </li>
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Skincare Cross-Selling Frameworks</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Integrating professional post-treatment recovery products (e.g. Niacinamide, Vitamin C, recovery creams) directly into treatment packages.</span>
                  </div>
                </li>
                <li>
                  <Check size={18} className="list-icon-check" />
                  <div>
                    <strong>Patient Loyalty & Subscriptions</strong>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Structuring annual membership packages that bundle maintenance sessions, turning seasonal clients into recurring revenue.</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE FULCRUM */}
      <section style={{ padding: '6rem 0', backgroundColor: 'var(--dark-navy)', color: '#FFFFFF' }}>
        <div className="container">
          <div style={{ maxWidth: '850px', margin: '0 auto', textAlign: 'center' }}>
            <span className="text-eyebrow" style={{ color: 'var(--accent-orange)' }}>THE UNIFIED PARTNER</span>
            <h2 className="heading-lg" style={{ color: '#FFFFFF', marginBottom: '1.5rem' }}>Why Choose Fulcrum Cosmotech?</h2>
            <p className="text-lead" style={{ color: '#94A3B8', marginBottom: '3.5rem' }}>
              Unlike standard consulting firms that provide only report decks, Fulcrum is a complete B2B ecosystem partner. We own the technology, the skincare formulas, and the clinical training academy.
            </p>

            <div className="consult-why-grid">
              <div style={{ textAlign: 'left', padding: '1.5rem', borderLeft: '3px solid var(--accent-orange)' }}>
                <h4 style={{ color: '#FFFFFF', fontWeight: 800, marginBottom: '0.5rem' }}>Unified Account Manager</h4>
                <p style={{ color: '#94A3B8', fontSize: '0.875rem', lineHeight: 1.5 }}>
                  No vendor finger-pointing. Your clinical space, your medical lasers, and your staff certificates are managed by a single partner team.
                </p>
              </div>

              <div style={{ textAlign: 'left', padding: '1.5rem', borderLeft: '3px solid var(--accent-orange)' }}>
                <h4 style={{ color: '#FFFFFF', fontWeight: 800, marginBottom: '0.5rem' }}>Integrated Tech Support</h4>
                <p style={{ color: '#94A3B8', fontSize: '0.875rem', lineHeight: 1.5 }}>
                  We provide direct, rapid, after-sales service and spare parts for all our distributed laser systems, minimizing machine downtime.
                </p>
              </div>

              <div style={{ textAlign: 'left', padding: '1.5rem', borderLeft: '3px solid var(--accent-orange)' }}>
                <h4 style={{ color: '#FFFFFF', fontWeight: 800, marginBottom: '0.5rem' }}>Direct Retail Margins</h4>
                <p style={{ color: '#94A3B8', fontSize: '0.875rem', lineHeight: 1.5 }}>
                  Gain direct B2B pricing on clinical skincare serums, ensuring up to 60% gross margins when cross-selling post-procedure care.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA & BOOKING FORM SECTION */}
      <section id="consulting-booking-form" style={{ padding: '6rem 0', backgroundColor: '#F8FAFC' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          
          <div className="consult-form-card" style={{ 
            backgroundColor: '#FFFFFF', 
            borderRadius: '24px', 
            boxShadow: 'var(--shadow-lg)', 
            border: '1px solid var(--border-light)',
            overflow: 'hidden'
          }}>
            <div className="consult-form-grid-columns">
              
              {/* Left Column: Context Info */}
              <div style={{ 
                backgroundColor: 'var(--primary-blue)', 
                color: '#FFFFFF', 
                padding: '3rem 2.5rem', 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'space-between' 
              }} className="consult-form-info-pane">
                <div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent-orange)', display: 'block', marginBottom: '0.75rem' }}>PRACTICE AUDIT</span>
                  <h3 className="heading-md" style={{ color: '#FFFFFF', fontSize: '1.85rem', fontWeight: 800, marginBottom: '1.25rem', lineHeight: 1.2 }}>
                    Schedule Your Practice Growth Audit
                  </h3>
                  <p style={{ color: '#BFDBFE', fontSize: '0.925rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                    Connect with our senior clinic directors to review floor layouts, model local catchment device ROI, or audit your clinical treatment SOPs.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                      <CheckCircle size={20} color="var(--accent-orange)" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>24-Hour Callback Guarantee</strong>
                        <span style={{ fontSize: '0.8rem', color: '#93C5FD' }}>A consultant will contact you within 1 business day.</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                      <CheckCircle size={20} color="var(--accent-orange)" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>Complimentary Floor Plan Review</strong>
                        <span style={{ fontSize: '0.8rem', color: '#93C5FD' }}>Submit your raw drawings for layout compliance audits.</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                      <CheckCircle size={20} color="var(--accent-orange)" style={{ flexShrink: 0, marginTop: '0.15rem' }} />
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.9rem' }}>Customized ROI Projection</strong>
                        <span style={{ fontSize: '0.8rem', color: '#93C5FD' }}>Get local catchment demand estimations.</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '1.5rem', marginTop: '2.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <Phone size={14} color="var(--accent-orange)" />
                    <span>Direct Hotline: <strong><a href="tel:+91449444301936" style={{ color: '#FFFFFF', textDecoration: 'underline' }}>+91 44 94443 01936</a></strong></span>
                  </div>
                </div>
              </div>

              {/* Right Column: React Form */}
              <div style={{ padding: '3rem 2.5rem' }}>
                {submitted ? (
                  <div style={{ textalign: 'center', padding: '3rem 1rem' }}>
                    <div style={{ 
                      width: '72px', 
                      height: '72px', 
                      borderRadius: '50%', 
                      backgroundColor: '#DCFCE7', 
                      color: '#166534', 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      marginBottom: '1.5rem' 
                    }}>
                      <CheckCircle size={36} />
                    </div>
                    <h3 className="heading-md" style={{ color: 'var(--primary-blue)', marginBottom: '0.75rem' }}>Strategy Consultation Booked!</h3>
                    <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '2rem' }}>
                      Thank you, <strong>{formData.fullName}</strong>. Our senior clinic setup director will reach out within 24 hours to schedule your strategy session for <strong>{formData.projectScope}</strong>.
                    </p>
                    <button 
                      onClick={() => {
                        setSubmitted(false);
                        setFormData({
                          fullName: user?.user_metadata?.full_name || '',
                          email: user?.email || '',
                          phone: user?.user_metadata?.phone || '',
                          city: '',
                          projectScope: 'New Aesthetic Clinic Setup',
                          message: ''
                        });
                      }} 
                      className="btn btn-outline-blue btn-pill"
                    >
                      Book Another Strategy Session
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="form-row-2">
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
                    </div>

                    <div className="form-group">
                      <label className="form-label">Clinic Location / City *</label>
                      <input 
                        type="text" 
                        name="city" 
                        required 
                        placeholder="New Delhi" 
                        value={formData.city} 
                        onChange={handleChange} 
                        className="form-input" 
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Project Scope / Primary Goal *</label>
                      <select 
                        name="projectScope" 
                        value={formData.projectScope} 
                        onChange={handleChange} 
                        className="form-select"
                      >
                        <option value="New Aesthetic Clinic Setup">New Turnkey Clinic Setup</option>
                        <option value="Technology Portfolio Upgrade">Technology Portfolio Audit & Upgrade</option>
                        <option value="Clinical Staff SOP Training">Clinical Staff SOP & Parameter Training</option>
                        <option value="Marketing & Patient Growth Strategy">Patient Acquisition & Growth Strategy</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Message / Tell Us About Your Practice *</label>
                      <textarea 
                        name="message" 
                        required 
                        rows={3} 
                        placeholder="How can we assist you with setup, technology, operations, or marketing?" 
                        value={formData.message} 
                        onChange={handleChange} 
                        className="form-textarea" 
                      />
                    </div>

                    <button 
                      type="submit" 
                      disabled={submitting} 
                      className="btn btn-orange" 
                      style={{ width: '100%', marginTop: '0.5rem' }}
                    >
                      {submitting ? 'Scheduling Session...' : 'Confirm Strategy Session Booking'} <Send size={16} />
                    </button>
                  </form>
                )}
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* CUSTOM INLINE RESPONSIVE CSS STYLES */}
      <style>{`
        .consult-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 3rem;
          min-height: 500px;
        }
        .consult-hero-img-wrap {
          position: relative;
          width: 100%;
          max-width: 640px;
        }
        .consult-hero-img {
          width: 100%;
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          border: 1px solid var(--border-light);
          display: block;
          height: auto;
        }
        .consult-hero-accent-badge {
          position: absolute;
          bottom: 1.5rem;
          left: -1.5rem;
          background-color: #FFFFFF;
          border-radius: 12px;
          padding: 0.75rem 1rem;
          display: flex;
          align-items: center;
          gap: 0.65rem;
          box-shadow: 0 10px 25px rgba(11, 77, 162, 0.15);
          border: 1px solid var(--border-light);
        }
        .consult-cards-grid-4 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }
        .flex-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          transition: var(--transition-smooth);
        }
        .flex-card:hover {
          transform: translateY(-5px);
          border-color: var(--accent-orange);
          box-shadow: var(--shadow-lg);
        }
        .icon-circle {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .orange-bg {
          background-color: var(--accent-orange-light);
        }
        .blue-bg {
          background-color: var(--primary-blue-light);
        }
        .timeline-container {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2rem;
          position: relative;
          margin-top: 2rem;
        }
        .timeline-container::before {
          content: '';
          position: absolute;
          top: 24px;
          left: 50px;
          right: 50px;
          height: 2px;
          background-color: var(--border-light);
          z-index: 1;
        }
        .timeline-item {
          position: relative;
          z-index: 2;
          text-align: center;
        }
        .timeline-number {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background-color: #FFFFFF;
          border: 2px solid var(--primary-blue);
          color: var(--primary-blue);
          font-weight: 800;
          font-size: 1.15rem;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.25rem auto;
          box-shadow: var(--shadow-sm);
          transition: var(--transition-fast);
        }
        .timeline-item:hover .timeline-number {
          background-color: var(--primary-blue);
          color: #FFFFFF;
          border-color: var(--primary-blue);
          transform: scale(1.1);
        }
        .timeline-content {
          padding: 0 0.5rem;
        }
        .feature-split-grid {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 4.5rem;
          align-items: center;
        }
        .feature-split-grid.invert {
          grid-template-columns: 0.9fr 1.1fr;
        }
        .consult-feature-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .consult-feature-list li {
          display: flex;
          gap: 1rem;
          align-items: flex-start;
        }
        .list-icon-check {
          color: var(--accent-orange);
          background-color: var(--accent-orange-light);
          padding: 0.2rem;
          border-radius: 50%;
          flex-shrink: 0;
          margin-top: 0.25rem;
        }
        .consult-why-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }
        .consult-form-grid-columns {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
        }
        
        /* Media Queries */
        @media (max-width: 992px) {
          .consult-hero-grid {
            grid-template-columns: 1fr;
            gap: 3rem;
            text-align: center;
          }
          .consult-hero-grid div {
            align-items: center;
          }
          .consult-hero-img-wrap {
            max-width: 500px;
          }
          .consult-hero-accent-badge {
            left: 1rem;
            bottom: -1rem;
          }
          .consult-cards-grid-4 {
            grid-template-columns: repeat(2, 1fr);
          }
          .timeline-container {
            grid-template-columns: repeat(2, 1fr);
            gap: 3rem;
          }
          .timeline-container::before {
            display: none;
          }
          .feature-split-grid, .feature-split-grid.invert {
            grid-template-columns: 1fr !important;
            gap: 3rem;
          }
          .consult-why-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .consult-form-grid-columns {
            grid-template-columns: 1fr;
          }
          .consult-form-info-pane {
            padding: 2.5rem 2rem !important;
          }
        }

        @media (max-width: 600px) {
          .consult-cards-grid-4 {
            grid-template-columns: 1fr;
          }
          .timeline-container {
            grid-template-columns: 1fr;
          }
          .form-row-2 {
            grid-template-columns: 1fr !important;
          }
          .consult-hero-grid {
            padding-top: 1rem;
          }
          .consult-hero-img-wrap {
            max-width: 100%;
          }
          .consult-hero-accent-badge {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};
