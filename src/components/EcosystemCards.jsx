import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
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
      description: 'Professional-use products for doctors and clinics.',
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

  /* Desktop single-row track: 4 cards visible, 5th peeking.
     Arrows step one card; "See More" scrolls to the end (revealing the
     5th card) and then back to the start. */
  const trackRef = useRef(null);
  const [scrollState, setScrollState] = useState({ left: 0, max: 0 });

  const updateScrollState = () => {
    const track = trackRef.current;
    if (!track) return;
    setScrollState({
      left: track.scrollLeft,
      max: Math.max(0, track.scrollWidth - track.clientWidth)
    });
  };

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, []);

  const canScrollBack = scrollState.left > 4;
  const canScrollForward = scrollState.left < scrollState.max - 4;

  const scrollTrackByCard = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector('.eco-pillar-card');
    const step = card ? card.offsetWidth + 20 : track.clientWidth / 2;
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const toggleSeeMore = () => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: canScrollForward ? track.scrollWidth : 0,
      behavior: 'smooth'
    });
  };

  return (
    <section className="ecosystem-section">
      <div className="container">
        <div className="section-header">
          <span className="text-eyebrow">INTEGRATED AESTHETIC ECOSYSTEM</span>
          <h2 className="heading-lg"><span className="home-heading-full">360° Support for Modern Aesthetic Practices</span><span className="home-heading-short">360° Support for Your Practice</span></h2>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            We combine professional and personal skincare, advanced aesthetic technology, expert training, and clinic support under one trusted partner.
          </p>
        </div>

        <div className="ecosystem-controls">
          <button
            type="button"
            className="ecosystem-nav-btn"
            onClick={() => scrollTrackByCard(-1)}
            disabled={!canScrollBack}
            aria-label="Scroll ecosystem cards back"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            className="ecosystem-nav-btn"
            onClick={() => scrollTrackByCard(1)}
            disabled={!canScrollForward}
            aria-label="Scroll ecosystem cards forward"
          >
            <ArrowRight size={18} />
          </button>
          <button
            type="button"
            className="ecosystem-see-more"
            onClick={toggleSeeMore}
            aria-expanded={!canScrollForward}
          >
            <span>{canScrollForward ? 'See More' : 'Back to Start'}</span>
            <ArrowRight
              size={16}
              className={canScrollForward ? '' : 'ecosystem-see-more-back'}
            />
          </button>
        </div>

        <div
          className="ecosystem-grid-3"
          ref={trackRef}
          onScroll={updateScrollState}
        >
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
