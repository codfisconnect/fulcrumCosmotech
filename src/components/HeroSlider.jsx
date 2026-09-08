import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Headphones,
} from "lucide-react";
import "./HeroSlider.css";

import { useData } from "../context/DataContext";

export const HeroSlider = ({ setActivePage, openQuoteModal }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { heroSlides } = useData();

  // --------------------------------------------------
  // PREPARE SLIDES
  // --------------------------------------------------
  const slides = heroSlides.map((slide) => ({
    ...slide,

    // Main page navigation
    primaryAction: () => {
      setActivePage(slide.targetPage);
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    },

    // Quote modal
    secondaryAction: () => {
      openQuoteModal();
    },
  }));

  // --------------------------------------------------
  // AUTO PLAY
  // --------------------------------------------------
  useEffect(() => {
    if (!slides.length) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 7000);

    return () => clearInterval(timer);
  }, [slides.length]);

  // --------------------------------------------------
  // NEXT SLIDE
  // --------------------------------------------------
  const nextSlide = (e) => {
    if (e) e.stopPropagation();

    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  // --------------------------------------------------
  // PREVIOUS SLIDE
  // --------------------------------------------------
  const prevSlide = (e) => {
    if (e) e.stopPropagation();

    setCurrentSlide(
      (prev) => (prev - 1 + slides.length) % slides.length
    );
  };

  // --------------------------------------------------
  // OPEN CURRENT SLIDE PAGE
  // --------------------------------------------------
  const openCurrentPage = () => {
    if (!activeSlide?.targetPage) return;

    setActivePage(activeSlide.targetPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // --------------------------------------------------
  // KEYBOARD ACCESSIBILITY
  // --------------------------------------------------
  const handleHeroKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openCurrentPage();
    }
  };

  // --------------------------------------------------
  // SAFETY CHECK
  // --------------------------------------------------
  if (!slides.length) {
    return null;
  }

  const activeSlide = slides[currentSlide];

  return (
    <>
      {/* DESKTOP & TABLET HERO SLIDER */}
      <section
        className="fulcrum-hero"
        role="region"
        aria-label={`Explore ${activeSlide.title}`}
      >
        {/* ==================================================
            BACKGROUND HERO IMAGES
            Clicking the image opens the current page
        ================================================== */}

        {slides.map((slide, index) => (
          <div
            key={slide.id || index}
            className={`hero-slide slide-${slide.id} ${
              index === currentSlide ? "active" : ""
            }`}
            onClick={openCurrentPage}
            role="button"
            tabIndex={index === currentSlide ? 0 : -1}
            onKeyDown={
              index === currentSlide ? handleHeroKeyDown : undefined
            }
            aria-label={`Open ${slide.title}`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className={`hero-slide-img ${
                slide.positionClass || ""
              }`}
            />
          </div>
        ))}

        {/* ==================================================
            GRADIENT OVERLAY
        ================================================== */}

        <div className="hero-overlay" />

        {/* ==================================================
            HERO CONTENT
            Clicking content opens current page
        ================================================== */}

        <div
          className="hero-container-inner"
          onClick={openCurrentPage}
          role="button"
          tabIndex={0}
          onKeyDown={handleHeroKeyDown}
          aria-label={`Open ${activeSlide.title}`}
        >
          <div className="hero-content" key={currentSlide}>
            <div className="hero-animated-text">

              {/* EYEBROW */}
              <span className="hero-eyebrow">
                <Sparkles
                  size={14}
                  className="eyebrow-icon"
                />

                {activeSlide.eyebrow}
              </span>

              {/* TITLE */}
              <h1 className="hero-title">
                {activeSlide.title}
              </h1>

              {/* DESCRIPTION */}
              <p className="hero-description">
                {activeSlide.description}
              </p>

              {/* ==================================================
                  BUTTONS
              ================================================== */}

              <div
                className="hero-actions"
                onClick={(e) => e.stopPropagation()}
              >
                {/* EXPLORE BUTTON */}
                <button
                  className="hero-btn-primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    activeSlide.primaryAction();
                  }}
                >
                  {activeSlide.primaryBtn}

                  <ArrowRight size={18} />
                </button>

                {/* GET A QUOTE */}
                <button
                  className="hero-btn-secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    activeSlide.secondaryAction();
                  }}
                >
                  {activeSlide.secondaryBtn}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT-SIDE FEATURE CARDS (Desktop & Tablet) */}
          {activeSlide.showFeatureCards && (
            <div className="hero-feature-cards-desktop" onClick={(e) => e.stopPropagation()}>
              <div className="hero-feature-card">
                <div className="feature-card-icon-wrap icon-blue">
                  <ShoppingBag size={20} />
                </div>
                <div className="feature-card-text">
                  <h3>Wide Range of Products</h3>
                  <p>Serums, Creams, Masks & More</p>
                </div>
              </div>
              <div className="hero-feature-card">
                <div className="feature-card-icon-wrap icon-orange">
                  <ShieldCheck size={20} />
                </div>
                <div className="feature-card-text">
                  <h3>100% Authentic Products</h3>
                  <p>Original, Safe, Effective.</p>
                </div>
              </div>
              <div className="hero-feature-card">
                <div className="feature-card-icon-wrap icon-blue">
                  <Truck size={20} />
                </div>
                <div className="feature-card-text">
                  <h3>Fast Shipping Across India</h3>
                  <p>Quick delivery, secure packaging</p>
                </div>
              </div>
              <div className="hero-feature-card">
                <div className="feature-card-icon-wrap icon-orange">
                  <Headphones size={20} />
                </div>
                <div className="feature-card-text">
                  <h3>Expert Support 24/7</h3>
                  <p>We're here to help you anytime</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ==================================================
            LEFT ARROW
        ================================================== */}

        <button
          className="hero-arrow hero-arrow-left"
          onClick={prevSlide}
          aria-label="Previous slide"
        >
          <ChevronLeft size={22} />
        </button>

        {/* ==================================================
            RIGHT ARROW
        ================================================== */}

        <button
          className="hero-arrow hero-arrow-right"
          onClick={nextSlide}
          aria-label="Next slide"
        >
          <ChevronRight size={22} />
        </button>

        {/* ==================================================
            SLIDER INDICATORS
        ================================================== */}

        <div
          className="hero-indicators"
          onClick={(e) => e.stopPropagation()}
        >
          {slides.map((slide, index) => (
            <button
              key={slide.id || index}
              className={`hero-dot ${
                currentSlide === index ? "active" : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSlide(index);
              }}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={
                currentSlide === index ? "true" : undefined
              }
            />
          ))}
        </div>
      </section>

      {/* DEDICATED SINGLE-COLUMN MINIMALIST MOBILE HERO */}
      <section
        className="mobile-hero-container"
        role="region"
        aria-label={`Explore Mobile ${activeSlide.title}`}
      >
        <div className="mobile-hero-content-wrapper" key={currentSlide}>
          
          {/* Full-width Product Image (Uncropped, Responsive, Centered) */}
          <div className="mobile-hero-image-frame" onClick={openCurrentPage}>
            <img 
              src={activeSlide.image} 
              alt={activeSlide.title} 
              className={`mobile-hero-img mobile-slide-${activeSlide.id}`} 
            />
          </div>

          {/* Overlay Feature Cards on Mobile (only for products slide) */}
          {activeSlide.showFeatureCards && (
            <div className="mobile-hero-feature-cards" onClick={(e) => e.stopPropagation()}>
              <div className="mobile-feature-card">
                <div className="mobile-feature-card-icon-wrap">
                  <ShoppingBag size={14} />
                </div>
                <div className="mobile-feature-card-text">
                  <h4>Wide Range of Products</h4>
                  <p>Serums, Creams, Masks & More</p>
                </div>
              </div>
              <div className="mobile-feature-card">
                <div className="mobile-feature-card-icon-wrap">
                  <ShieldCheck size={14} />
                </div>
                <div className="mobile-feature-card-text">
                  <h4>100% Authentic Products</h4>
                  <p>Original, Safe, Effective.</p>
                </div>
              </div>
              <div className="mobile-feature-card">
                <div className="mobile-feature-card-icon-wrap">
                  <Truck size={14} />
                </div>
                <div className="mobile-feature-card-text">
                  <h4>Fast Shipping Across India</h4>
                  <p>Quick delivery, secure packaging</p>
                </div>
              </div>
              <div className="mobile-feature-card">
                <div className="mobile-feature-card-icon-wrap">
                  <Headphones size={14} />
                </div>
                <div className="mobile-feature-card-text">
                  <h4>Expert Support 24/7</h4>
                  <p>We're here to help you anytime</p>
                </div>
              </div>
            </div>
          )}

          <div className="mobile-hero-text-section">
            {/* Eyebrow */}
            <span className="mobile-hero-eyebrow">
              <Sparkles size={12} className="eyebrow-icon" />
              {activeSlide.eyebrow}
            </span>

            {/* Heading */}
            <h1 className="mobile-hero-title">
              {activeSlide.title}
            </h1>

            {/* Description */}
            <p className="mobile-hero-description">
              {activeSlide.description}
            </p>

            {/* Call to Actions */}
            <div className="mobile-hero-actions">
              <button 
                className="mobile-hero-btn-primary"
                onClick={activeSlide.primaryAction}
              >
                {activeSlide.primaryBtn}
                <ArrowRight size={16} />
              </button>
              
              <button 
                className="mobile-hero-btn-secondary"
                onClick={activeSlide.secondaryAction}
              >
                {activeSlide.secondaryBtn}
              </button>
            </div>

            {/* Dots Indicators */}
            <div className="mobile-hero-indicators">
              {slides.map((slide, index) => (
                <button
                  key={slide.id || index}
                  className={`mobile-hero-dot ${
                    currentSlide === index ? "active" : ""
                  }`}
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={currentSlide === index ? "true" : undefined}
                />
              ))}
            </div>
          </div>

        </div>
      </section>
    </>
  );
};