import React, { useState } from 'react';
import { Star } from 'lucide-react';

export const ReviewsCarousel = ({ testimonials }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  // Minimum distance to trigger swipe (in pixels)
  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    if (isLeftSwipe && activeIndex < testimonials.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else if (isRightSwipe && activeIndex > 0) {
      setActiveIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="reviews-carousel-wrapper">
      {/* Desktop Grid Layout */}
      <div className="reviews-desktop-grid">
        {testimonials.map((test) => (
          <div key={test.id} className="glass-card review-card">
            <div className="stars-row">
              {[...Array(test.rating)].map((_, i) => (
                <Star key={i} size={18} color="#F36F21" fill="#F36F21" />
              ))}
            </div>
            <p className="review-quote">
              "{test.quote}"
            </p>
            <div className="review-author-info">
              <div className="author-name">{test.name}</div>
              <div className="author-clinic">{test.clinic}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Swipe Carousel Layout */}
      <div 
        className="reviews-mobile-carousel"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div 
          className="reviews-carousel-slides"
          style={{ transform: `translateX(-${activeIndex * 84}%)` }}
        >
          {testimonials.map((test) => (
            <div key={test.id} className="glass-card review-card mobile-slide">
              <div className="stars-row">
                {[...Array(test.rating)].map((_, i) => (
                  <Star key={i} size={18} color="#F36F21" fill="#F36F21" />
                ))}
              </div>
              <p className="review-quote">
                "{test.quote}"
              </p>
              <div className="review-author-info">
                <div className="author-name">{test.name}</div>
                <div className="author-clinic">{test.clinic}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination Indicators */}
        <div className="carousel-indicators">
          {testimonials.map((_, index) => (
            <button
              key={index}
              className={`indicator-dot ${activeIndex === index ? 'active' : ''}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>

      <style>{`
        /* Desktop styles */
        .reviews-desktop-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .review-card {
          padding: 2rem;
          background-color: #FFFFFF;
          display: flex;
          flex-direction: column;
          border-radius: 16px;
        }

        .stars-row {
          display: flex;
          gap: 0.25rem;
          margin-bottom: 1rem;
        }

        .review-quote {
          font-size: 0.925rem;
          color: #334155;
          font-style: italic;
          margin-bottom: 1.5rem;
          line-height: 1.6;
        }

        .review-author-info {
          border-top: 1px solid #E2E8F0;
          padding-top: 1rem;
          margin-top: auto;
        }

        .author-name {
          font-weight: 700;
          color: #0B4DA2;
          font-size: 0.95rem;
        }

        .author-clinic {
          font-size: 0.8rem;
          color: #64748B;
        }

        .reviews-mobile-carousel {
          display: none;
        }

        /* Mobile Responsive Overrides */
        @media (max-width: 768px) {
          .reviews-desktop-grid {
            display: none;
          }

          .reviews-mobile-carousel {
            display: block;
            position: relative;
            overflow: hidden;
            width: 100%;
            padding-bottom: 0.5rem;
          }

          .reviews-carousel-slides {
            display: flex;
            transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            width: 100%;
            gap: 16px;
            padding: 0.5rem 0;
          }

          .review-card.mobile-slide {
            flex: 0 0 80%; /* Prominent size with 20% width left for peaking next card */
            box-sizing: border-box;
            margin: 0;
            padding: 1.5rem;
            border-radius: 16px;
            box-shadow: 0 4px 16px rgba(10, 25, 47, 0.04);
          }

          .carousel-indicators {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 6px;
            margin-top: 1.25rem;
          }

          .indicator-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: #CBD5E1;
            border: none;
            cursor: pointer;
            padding: 0;
            transition: all 0.2s ease;
          }

          .indicator-dot.active {
            width: 24px;
            border-radius: 999px;
            background-color: #F36F21;
          }
        }
      `}</style>
    </div>
  );
};
