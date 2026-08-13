import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import './EcosystemCards.css';

import pillarTech from '../assets/cards/pillar-tech.png';
import pillarProducts from '../assets/cards/pillar-products.png';
import cardTraining from '../assets/cards/card-training.png';
import cardConsulting from '../assets/cards/card-consulting.png';

export const EcosystemCards = ({ setActivePage }) => {
  const cards = [
    {
      id: 'technology',
      label: '01 • ADVANCED TECHNOLOGY',
      title: 'Aesthetic & Cosmetic Technology',
      description:
        'Clinically verified medical lasers and aesthetic energy devices engineered for maximal efficacy.',
      image: pillarTech,
      actionText: 'Explore Technology',
      targetPage: 'technology',
      isFeatured: false
    },
    {
      id: 'products',
      label: '02 • E-COMMERCE',
      badgeText: 'PRIMARY BUSINESS FOCUS',
      title: 'Premium Skincare Products',
      description:
        'Dermatologist-formulated post-procedure recovery creams and high-potency skincare serums.',
      image: pillarProducts,
      actionText: 'Explore Products',
      targetPage: 'products',
      isFeatured: true
    },
    {
      id: 'academy',
      label: '03 • EDUCATION & CLINIC SUPPORT',
      title: 'FAAAST Academy',
      description:
        'Hands-on clinical training and procedure workshops led by industry-leading expert dermatologists.',
      image: cardTraining,
      actionText: 'Explore Academy',
      targetPage: 'academy',
      isFeatured: false
    },
    {
      id: 'consulting',
      label: '04 • BUSINESS CONSULTING',
      title: 'Practice & Clinic Consulting',
      description:
        'Turnkey clinic setup, clinical protocols, operational workflow, and patient growth strategy.',
      image: cardConsulting,
      actionText: 'Explore Consulting',
      targetPage: 'consulting',
      isFeatured: false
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
            We combine advanced aesthetic technology, professional skincare products, expert training, and clinic support under one trusted partner.
          </p>
        </div>

        {/* EXACTLY 3 CARDS IN ONE HORIZONTAL ROW */}
        <div className="ecosystem-grid-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className={`eco-pillar-card ${card.isFeatured ? 'featured-ecommerce-card' : ''}`}
              onClick={() => handleCardClick(card.targetPage)}
              role="button"
              tabIndex={0}
            >
              {/* Background Image */}
              <img
                src={card.image}
                alt={card.title}
                className="eco-pillar-img"
              />

              {/* Gradient Overlay for Text Legibility */}
              <div className="eco-pillar-overlay" />

              {/* Featured Badge for E-Commerce */}
              {card.isFeatured && (
                <div className="eco-featured-badge">
                  <Sparkles size={13} color="#FFFFFF" />
                  <span>{card.badgeText}</span>
                </div>
              )}

              {/* Text Content Block */}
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
