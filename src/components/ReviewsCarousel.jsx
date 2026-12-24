import React from 'react';
import { Star, StarHalf } from 'lucide-react';
import { REVIEWS } from '../data/reviews';

const Stars = ({ rating }) => {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className="stars-row" aria-label={`${rating} out of 5 stars`}>
      {[...Array(full)].map((_, i) => (
        <Star key={`f${i}`} size={16} color="#F36F21" fill="#F36F21" />
      ))}
      {half && (
        <span className="half-star">
          <Star size={16} color="#F36F21" fill="none" />
          <StarHalf size={16} color="#F36F21" fill="#F36F21" className="half-star-fill" />
        </span>
      )}
      {[...Array(5 - full - (half ? 1 : 0))].map((_, i) => (
        <Star key={`e${i}`} size={16} color="#CBD5E1" fill="#E2E8F0" />
      ))}
      <span className="rating-num">{rating.toFixed(1)}</span>
    </div>
  );
};

const ReviewCard = ({ review, hidden }) => (
  <article className="review-card" aria-hidden={hidden || undefined}>
    <Stars rating={review.rating} />
    <p className="review-quote">“{review.text}”</p>
    <div className="review-author-info">
      <div className="author-name">{review.name}</div>
      <div className="author-detail">{review.detail}</div>
      <div className="review-product">{review.product}</div>
    </div>
  </article>
);

export const ReviewsCarousel = () => {
  const loop = [...REVIEWS, ...REVIEWS];
  return (
    <div className="reviews-marquee">
      <div className="reviews-track">
        {loop.map((review, i) => (
          <ReviewCard key={`${review.id}-${i}`} review={review} hidden={i >= REVIEWS.length} />
        ))}
      </div>
      <style>{`
        .reviews-marquee {
          overflow: hidden;
          width: 100%;
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent);
          mask-image: linear-gradient(90deg, transparent, #000 4%, #000 96%, transparent);
        }
        .reviews-track {
          display: flex;
          gap: 1.25rem;
          width: max-content;
          padding: 0.5rem 0.625rem 1rem;
          animation: reviews-scroll 110s linear infinite;
          will-change: transform;
        }
        .reviews-marquee:hover .reviews-track,
        .reviews-marquee:active .reviews-track,
        .reviews-marquee:focus-within .reviews-track {
          animation-play-state: paused;
        }
        @keyframes reviews-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .review-card {
          flex: 0 0 300px;
          width: 300px;
          box-sizing: border-box;
          background: #FFFFFF;
          border-radius: 16px;
          padding: 1.4rem 1.4rem 1.2rem;
          display: flex;
          flex-direction: column;
          box-shadow: 0 4px 16px rgba(10, 25, 47, 0.05);
        }
        .stars-row { display: flex; align-items: center; gap: 0.2rem; margin-bottom: 0.8rem; }
        .half-star { position: relative; display: inline-flex; width: 16px; height: 16px; }
        .half-star-fill { position: absolute; left: 0; top: 0; }
        .rating-num { margin-left: 0.35rem; font-size: 0.85rem; font-weight: 700; color: #334155; }
        .review-quote {
          font-size: 0.925rem; color: #334155; line-height: 1.55;
          margin: 0 0 1.1rem;
        }
        .review-author-info { border-top: 1px solid #E2E8F0; padding-top: 0.85rem; margin-top: auto; }
        .author-name { font-weight: 700; color: #0B4DA2; font-size: 0.95rem; }
        .author-detail { font-size: 0.8rem; color: #64748B; margin-top: 0.1rem; }
        .review-product {
          display: inline-block; margin-top: 0.55rem; font-size: 0.72rem; font-weight: 700;
          letter-spacing: 0.02em; color: #B44A12; background: #FFF1E8;
          padding: 0.25rem 0.6rem; border-radius: 999px;
        }
        @media (max-width: 768px) {
          .review-card { flex-basis: 260px; width: 260px; padding: 1.15rem 1.2rem 1rem; }
          .reviews-track { gap: 1rem; animation-duration: 90s; }
        }
        @media (prefers-reduced-motion: reduce) {
          .reviews-track { animation: none; }
          .reviews-marquee { overflow-x: auto; }
        }
      `}</style>
    </div>
  );
};
