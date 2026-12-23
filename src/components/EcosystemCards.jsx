import React from 'react';
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import './EcosystemCards.css';

import pillarTech from '../assets/cards/pillar-tech.png';
import pillarProducts from '../assets/cards/pillar-products.png';
import cardTraining from '../assets/cards/card-training.png';
import cardConsulting from '../assets/cards/card-consulting.png';

export const EcosystemCards = ({ setActivePage }) => {
  const cards = [
    {
      id: 'professional-skincare',
      label: '01 • FOR MEDICAL PROFESSIONALS',
      title: 'Professional Skincare Products',
      description: 'Professional-use products for doctors and clinics — quote and supply via WhatsApp.',
      image: pillarProducts,
      actionText: 'Professional Access',
      targetPage: 'professional-skincare',
      isProfessional: true
    },
    {
      id: 'premium-skincare',
      label: '02 • PERSONAL SKINCARE',
      badgeText: 'SHOP PRODUCTS',
      title: 'Premium Skincare Products',
      description: 'Explore everyday skincare products for your personal routine.',
      image: pillarProducts,
      actionText: 'Shop Products',
      targetPage: 'products',
      isFeatured: true
    },
    {
      id: 'technology',
      label: '03 • ADVANCED TECHNOLOGY',
      title: 'Aesthetic & Cosmetic Technology',
      description: 'Clinically verified medical lasers and aesthetic energy devices engineered for maximal efficacy.',
      image: pillarTech,
      actionText: 'Explore Technology',
      targetPage: 'technology'
    },
    {
      id: 'academy',
      label: '04 • EDUCATION & CLINIC SUPPORT',
      title: 'FAAAST Academy',
      description: 'Hands-on clinical training and procedure workshops led by industry-leading expert dermatologists.',
      image: cardTraining,
      actionText: 'Explore Academy',
      targetPage: 'academy'
    },
    {
      id: 'consulting',
      label: '05 • BUSINESS CONSULTING',
      title: 'Practice & Clinic Consulting',
      description: 'Turnkey clinic setup, clinical protocols, operational workflow, and patient growth strategy.',
      image: cardConsulting,
      actionText: 'Explore Consulting',
      targetPage: 'consulting'
    }
  ];

  const handleCardClick = (targetPage) => {
    setActivePage(targetPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="ecosystem-section">
      <div className="container">
        <div className="section-header">
          <span className="text-eyebrow">INTEGRATED AESTHETIC ECOSYSTEM</span>
          <h2 className="heading-lg">360° Support for Modern Aesthetic Practices</h2>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            We combine professional and personal skincare, advanced aesthetic technology, expert training, and clinic support under one trusted partner.
          </p>
        </div>

        <div className="ecosystem-grid-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`eco-pillar-card ${card.isFeatured ? 'featured-ecommerce-card' : ''}`}
              onClick={() => handleCardClick(card.targetPage)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  handleCardClick(card.targetPage);
                }
              }}
            >
              <img src={card.image} alt={card.title} className="eco-pillar-img" />
              <div className="eco-pillar-overlay" />

              {(card.isFeatured || card.isProfessional) && (
                <div className="eco-featured-badge">
                  {card.isProfessional ? <ShieldCheck size={13} color="#FFFFFF" /> : <Sparkles size={13} color="#FFFFFF" />}
                  <span>{card.isProfessional ? 'VERIFIED PROFESSIONALS' : card.badgeText}</span>
                </div>
              )}

              <div className="eco-pillar-content">
                <span className="eco-pillar-label">{card.label}</span>
                <h3 className="eco-pillar-title">{card.title}</h3>
                <div className="eco-pillar-action">
                  <span>{card.actionText}</span>
                  <ArrowRight size={18} className="eco-pillar-arrow" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
