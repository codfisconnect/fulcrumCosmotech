import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ShoppingCart, Zap, Sparkles, ArrowLeft, ArrowRight, ShieldCheck, Truck, FlaskConical } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useData } from '../context/DataContext';
import heroProducts from '../assets/hero/hero-products.jpg';
import { QuantityStepper, WishlistButton, SizeSelector } from './ProductActions';
import { normalizeSizeMl, sizePriceRupees, formatRupees } from '../lib/pricing';
import { cartLineId } from '../context/CartContext';
import './ECommerceProductsSection.css';

export const ECommerceProductsSection = ({ setActivePage, openSkincareDetail }) => {
  const { products } = useData();
  const personalProducts = useMemo(
    () => (products || []).filter((product) => (product.audience || 'PERSONAL') === 'PERSONAL'),
    [products]
  );
  const categories = useMemo(
    () => ['ALL', ...new Set(personalProducts.map((p) => p.category).filter(Boolean))],
    [personalProducts]
  );
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [activeSlide, setActiveSlide] = useState(0);
  const trackRef = useRef(null);
  const { addToCart, buyNow, cartItems } = useCart();

  const visibleProducts = (activeCategory === 'ALL'
    ? personalProducts
    : personalProducts.filter((p) => p.category === activeCategory)
  ).slice(0, 6);

  const [selectedSizes, setSelectedSizes] = useState({});
  const sizeFor = (productId) => normalizeSizeMl(selectedSizes[productId]);
  const getItemQuantityInCart = (productId, sizeMl) => {
    const found = cartItems.find((item) => cartLineId(item) === `${productId}:${normalizeSizeMl(sizeMl)}`);
    return found ? found.quantity : 0;
  };

  const handleCardClick = (prod) => {
    if (openSkincareDetail) {
      openSkincareDetail(prod.slug || prod.id);
    } else if (setActivePage) {
      setActivePage('products');
    }
  };

  /* Desktop single-row track (same pattern as ecosystem row): 4 cards
     visible, next peeking; arrows step one card, "See More" scrolls to
     the end (remaining products + Explore All card) and back. */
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
  }, [visibleProducts.length, activeCategory]);

  const canScrollBack = scrollState.left > 4;
  const canScrollForward = scrollState.left < scrollState.max - 4;

  const scrollTrackByCard = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector('.skincare-product-card');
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

  const handleScroll = () => {
    updateScrollState();
    const track = trackRef.current;
    if (!track || !track.firstElementChild) return;
    const cardWidth = track.firstElementChild.getBoundingClientRect().width + 14;
    const index = Math.round(track.scrollLeft / cardWidth);
    setActiveSlide(Math.max(0, Math.min(index, visibleProducts.length)));
  };

  const selectCategory = (category) => {
    setActiveCategory(category);
    setActiveSlide(0);
    if (trackRef.current) trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
  };

  return (
    <section className="skincare-ecommerce-section">
      <div className="container">

        {/* Section Header */}
        <div className="section-header">
          <span className="text-eyebrow">PREMIUM SKINCARE</span>
          <h2 className="heading-lg"><span className="home-heading-full">Premium Skincare for Your Daily Routine</span><span className="home-heading-short">Premium Skincare</span></h2>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            Discover skincare products selected for everyday routines and personal care.
          </p>
        </div>

        {/* Category filter chips */}
        {categories.length > 2 && (
          <div className="skincare-chips" role="tablist" aria-label="Skincare categories">
            {categories.map((category) => (
              <button
                key={category}
                role="tab"
                aria-selected={activeCategory === category}
                className={`skincare-chip ${activeCategory === category ? 'active' : ''}`}
                onClick={() => selectCategory(category)}
              >
                {category === 'ALL' ? 'All Products' : category}
              </button>
            ))}
          </div>
        )}

        {/* Desktop row controls (hidden below 1024px; mobile uses swipe + dots) */}
        <div className="skincare-controls">
          <button
            type="button"
            className="skincare-nav-btn"
            onClick={() => scrollTrackByCard(-1)}
            disabled={!canScrollBack}
            aria-label="Scroll skincare products back"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            className="skincare-nav-btn"
            onClick={() => scrollTrackByCard(1)}
            disabled={!canScrollForward}
            aria-label="Scroll skincare products forward"
          >
            <ArrowRight size={18} />
          </button>
          <button
            type="button"
            className="skincare-see-more"
            onClick={toggleSeeMore}
            aria-expanded={!canScrollForward}
          >
            <span>{canScrollForward ? 'See More' : 'Back to Start'}</span>
            <ArrowRight
              size={16}
              className={canScrollForward ? '' : 'skincare-see-more-back'}
            />
          </button>
        </div>

        {/* Product Cards — single row on desktop, swipe carousel on mobile */}
        <div className="skincare-products-grid" ref={trackRef} onScroll={handleScroll}>
          {visibleProducts.map((prod) => {
            const selectedSize = sizeFor(prod.id);
            const inCartQty = getItemQuantityInCart(prod.id, selectedSize);
            const benefit = prod.keyBenefits?.[0] || prod.activeIngredients?.[0] || '';

            return (
              <div
                key={prod.id}
                className="skincare-product-card"
                onClick={() => handleCardClick(prod)}
                style={{ cursor: 'pointer' }}
                title={`View details for ${prod.name}`}
              >
                {/* Product Image Frame */}
                <div className="skincare-img-frame">
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="skincare-prod-img"
                    loading="lazy"
                  />

                  {prod.category && (
                    <span className="skincare-badge">
                      <Sparkles size={13} color="#F36F21" /> {prod.category}
                    </span>
                  )}
                  <span className="skincare-size-badge">{selectedSize} mL</span>
                  <WishlistButton product={prod} />
                </div>

                {/* Product Card Content */}
                <div className="skincare-card-content">
                  <span className="skincare-card-cat">{prod.category}</span>
                  <h3 className="skincare-card-title">{prod.name}</h3>
                  {benefit && <p className="skincare-card-benefit">{benefit}</p>}

                  <div className="skincare-card-price-row">
                    <span className="skincare-price">{formatRupees(sizePriceRupees(prod.price, selectedSize))}</span>
                    <span className="skincare-b2b-tax">Incl. Tax & Delivery</span>
                  </div>

                  <SizeSelector
                    product={prod}
                    sizeMl={selectedSize}
                    compact
                    onChange={(sizeMl) => setSelectedSizes((prev) => ({ ...prev, [prod.id]: sizeMl }))}
                  />

                  {/* Dual E-Commerce Action Buttons */}
                  <div className="skincare-card-actions" onClick={(e) => e.stopPropagation()}>
                    {inCartQty > 0 ? (
                      <QuantityStepper product={{ ...prod, cartLineId: `${prod.id}:${selectedSize}` }} quantity={inCartQty} />
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(prod, 1, selectedSize);
                        }}
                        disabled={!prod.inStock}
                        className="btn-add-cart"
                      >
                        {!prod.inStock ? (
                          <>Out of Stock</>
                        ) : (
                          <>
                            <ShoppingCart size={16} /> Add to Cart
                          </>
                        )}
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        buyNow(prod, selectedSize);
                      }}
                      disabled={!prod.inStock}
                      className="btn-buy-now"
                    >
                      <Zap size={16} /> {prod.inStock ? 'Buy Now' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Explore All Products Card (final card in the row/carousel) */}
          <div
            className="skincare-product-card explore-all-products-card-mobile explore-all-products-card"
            onClick={() => setActivePage && setActivePage('products')}
            style={{ cursor: 'pointer', '--explore-bg': `url(${heroProducts})` }}
          >
            <div className="explore-all-overlay" />
            <div className="explore-all-inner">
              <span className="text-eyebrow">SKINCARE COLLECTION</span>
              <h3>Explore All Products</h3>
              <p className="explore-all-sub">
                {personalProducts.length} clinical-grade formulas for your daily routine
              </p>
              <div className="explore-all-icon-circle">
                <ArrowRight size={20} color="#FFFFFF" />
              </div>
            </div>
          </div>
        </div>

        {/* Carousel dots (mobile) */}
        <div className="skincare-dots" aria-hidden="true">
          {[...visibleProducts, null].map((_, i) => (
            <span key={i} className={`skincare-dot ${i === activeSlide ? 'active' : ''}`} />
          ))}
        </div>

        {/* Trust strip — claims already made elsewhere on the site/logo */}
        <div className="skincare-trust-strip">
          <span><ShieldCheck size={16} /> ISO 9001 &amp; 2008 / 13485:2003 Certified Company</span>
          <span><FlaskConical size={16} /> Clinical-grade formulations</span>
          <span><Truck size={16} /> Price incl. tax &amp; delivery</span>
        </div>

        {/* View All Skincare Products Button */}
        <div className="skincare-all-btn-wrapper">
          <button
            onClick={() => setActivePage && setActivePage('products')}
            className="btn btn-outline-blue btn-pill"
          >
            Explore All Skincare Products <ArrowRight size={18} />
          </button>
        </div>

      </div>
    </section>
  );
};
