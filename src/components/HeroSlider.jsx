import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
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
          className={`hero-slide ${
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
  );
};