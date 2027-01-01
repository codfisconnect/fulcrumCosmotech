import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Star,
  ShieldCheck,
  Truck,
  Sparkles,
  CheckCircle2,
  Plus,
  Minus,
  ShoppingCart,
  Zap,
  Clock,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Award,
  Heart,
  Share2
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { apiFetch } from '../lib/api';
import './SkincareDetailPage.css';
import { WhatsAppQuoteButton } from '../components/WhatsAppQuoteButton';
import { GalleryMainMedia, MediaThumb, firstPhotoUrl, isVideoMedia } from '../components/ProductMedia';
import { WishlistButton, SizeSelector } from '../components/ProductActions';
import { normalizeSizeMl, sizePriceRupees, formatRupees } from '../lib/pricing';
import { cartLineId } from '../context/CartContext';
import { isProfessionalProduct } from '../lib/whatsapp';
import { BrandWordmark } from '../components/BrandWordmark';
import { REAL_BRANDS } from '../data/brands';

export const SkincareDetailPage = ({ product: initialProduct, onBackToProducts, setActivePage }) => {
  const { addToCart, buyNow, cartItems } = useCart();
  const [product, setProduct] = useState(initialProduct);

  useEffect(() => {
    setProduct(initialProduct);
  }, [initialProduct]);

  useEffect(() => {
    if (!initialProduct || !initialProduct.id) return;
    const fetchDetail = async () => {
      try {
        const data = await apiFetch(`/api/products/${initialProduct.id}`);
        if (data) {
          // Merge over the normalised product: raw API rows carry a category
          // object and pricePaise, which the UI does not render directly.
          setProduct((prev) => ({
            ...prev,
            ...data,
            category: data.category?.name || data.category?.slug || prev?.category || 'SKINCARE',
            price: data.pricePaise == null ? null : Number(data.pricePaise || 0) / 100,
            priceHidden: data.pricePaise == null,
            formattedPrice: data.pricePaise == null ? '' : prev?.formattedPrice,
            imageUrl: firstPhotoUrl(data.images) || prev?.imageUrl,
            galleryImages: data.images?.length ? data.images.map((m, i) => ({
              id: m.id || i, label: m.altText || 'Gallery', url: m.url,
              mediaType: m.mediaType, contentType: m.contentType,
            })) : prev?.galleryImages,
            inStock: Number(data.stock ?? prev?.stock ?? 0) > 0,
            audience: data.audience || prev?.audience || 'PERSONAL',
            brandId: data.brandId || prev?.brandId || null,
            brandName: data.brandName || data.brand || prev?.brandName || prev?.brand || null,
            brand: data.brandName || data.brand || prev?.brand || null,
            brandInfo: data.brandInfo || prev?.brandInfo || null,
          }));
        }
      } catch (err) {
        console.error("Failed to fetch product details from backend API:", err);
      }
    };
    fetchDetail();
  }, [initialProduct.id]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedSize, setSelectedSize] = useState(50);
  const [activeTab, setActiveTab] = useState('description');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -12;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  if (!product) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2>Product Not Found</h2>
        <button onClick={onBackToProducts} className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Skincare Products
        </button>
      </div>
    );
  }

  // Gallery fallback (Exactly 3 images)
  const galleryImages = product.galleryImages || [
    { id: 1, label: 'Product', url: product.imageUrl },
    { id: 2, label: 'Packaging', url: product.imageUrl },
    { id: 3, label: 'Ingredients', url: product.imageUrl }
  ];

  const currentImage = galleryImages[activeImageIdx] || galleryImages[0];

  const inCartItem = cartItems.find((i) => cartLineId(i) === `${product.id}:${normalizeSizeMl(selectedSize)}`);
  const inCartQty = inCartItem ? inCartItem.quantity : 0;

  const handleAddToCart = () => {
    addToCart(product, qty, selectedSize);
  };

  const handleBuyNow = () => {
    buyNow(product, selectedSize);
  };

  const nextLightboxImage = () => {
    setActiveImageIdx((prev) => (prev + 1) % galleryImages.length);
  };

  const prevLightboxImage = () => {
    setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const detailBrand = product?.brandInfo
    || REAL_BRANDS.find((b) => b.id === product?.brandId || b.name === (product?.brandName || product?.brand))
    || null;
  const detailBrandName = product?.brandName || product?.brand || detailBrand?.name || null;

  return (
    <div className="skincare-detail-wrapper">
      {/* Breadcrumb Bar */}
      <div className="skincare-breadcrumb-bar">
        <div className="container">
          <div className="breadcrumb-nav">
            <button onClick={onBackToProducts} className="back-link-btn">
              <ArrowLeft size={16} /> {isProfessionalProduct(product) ? 'Back to Professional Products' : 'Back to Skincare Products'}
            </button>
            <span className="breadcrumb-divider">/</span>
            <span className="breadcrumb-category">{product.category}</span>
            <span className="breadcrumb-divider">/</span>
            <span className="breadcrumb-current">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Main E-Commerce Product Grid */}
      <section className="skincare-detail-hero">
        <div className="container">
          <div className="skincare-hero-grid">
            
            {/* LEFT COLUMN: Amazon-Style Buying Panel */}
            <div className="skincare-info-column">
              {detailBrand && isProfessionalProduct(product) && (
                <div style={{ marginBottom: '0.9rem' }}>
                  <BrandWordmark brand={detailBrand} size={30} />
                </div>
              )}
              <div className="skincare-meta-header">
                <span
                  className="skincare-category-badge"
                  style={product.accentColor ? { background: product.accentColor, color: '#ffffff', borderColor: product.accentColor, padding: '0.35rem 0.75rem', borderRadius: 999 } : undefined}
                >
                  {detailBrandName ? `${detailBrandName} · ${product.category}` : product.category}
                </span>
                <span className="skincare-stock-badge">
                  <ShieldCheck size={14} color={isProfessionalProduct(product) ? '#D90429' : '#16A34A'} />
                  {isProfessionalProduct(product) ? ' Professional use only' : ' In Stock • Ready for Express Dispatch'}
                </span>
              </div>

              <h1 className="skincare-product-title">{product.name}</h1>

              {/* Reviews & Star Rating (personal range only) */}
              {!isProfessionalProduct(product) && (
              <div className="skincare-reviews-row">
                <div className="stars-box">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={18} color="#F36F21" fill="#F36F21" />
                  ))}
                </div>
                <span className="rating-score">4.9 / 5.0</span>
                <span className="rating-count">(128 Clinical Reviews)</span>
              </div>
              )}

              {/* Price & Tax Box (professional: no price shown) */}
              {isProfessionalProduct(product) ? (
                <div className="skincare-price-card">
                  <div className="price-details-note">Professional use only</div>
                </div>
              ) : (
              <div className="skincare-price-card">
                <div className="price-value-box">
                  <span className="currency-symbol">₹</span>
                  <span className="price-num">{sizePriceRupees(product.price, selectedSize).toLocaleString('en-IN')}</span>
                </div>
                <div className="price-details-note">
                  Inclusive of all taxes. <strong>Free Express Clinical Shipping</strong> on all orders.
                  {' '}Add 2 items for 5% bundle discount, 3 or more for 10% off.
                </div>
              </div>
              )}

              {/* Short Summary */}
              <div className="skincare-summary-text">
                <p>{product.description}</p>
              </div>

              {/* Key Formulations / Highlights */}
              <div className="skincare-highlights-box">
                <h4>{isProfessionalProduct(product) ? 'Details:' : 'Key Clinical Benefits:'}</h4>
                <ul>
                  {(product.keyBenefits || [
                    'Dermatologist Tested & Verified Active Formulation',
                    'Deep Dermal Hydration & Skin Barrier Repair',
                    'Reduces Post-Procedure Erythema & Inflammation',
                    'Suitable for Daily Clinical & Home Care Protocols'
                  ]).map((ben, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={16} color="#0B4DA2" className="check-icon" />
                      <span>{ben}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Suitable Skin Types */}
              <div className="skincare-suitable-row">
                <span className="suitable-label">{isProfessionalProduct(product) ? 'Use:' : 'Suitable For:'}</span>
                <div className="suitable-pills">
                  {(isProfessionalProduct(product)
                    ? ['Professional use only', `${product.form || 'Gel / Liquid'} · ${selectedSize} mL`]
                    : (product.suitableFor || ['All Skin Types', 'Post-Procedure Skin', 'Sensitive Skin'])).map((type, i) => (
                    <span key={i} className="suitable-pill">{type}</span>
                  ))}
                </div>
              </div>

              {/* Size Selector: 15 / 30 / 50 mL (same for personal and professional) */}
              <div className="skincare-size-row" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#475569', minWidth: '80px' }}>Size:</span>
                <div style={{ flex: 1, maxWidth: 360 }}>
                  <SizeSelector
                    product={product}
                    sizeMl={selectedSize}
                    showPrice={!isProfessionalProduct(product)}
                    onChange={setSelectedSize}
                  />
                </div>
              </div>

              {isProfessionalProduct(product) ? (
                <div className="skincare-buy-box" style={{ display: 'grid', gap: '0.75rem' }}>
                  <div className="qty-picker-row">
                    <span className="qty-label">Quantity:</span>
                    <div className="qty-picker">
                      <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                        <Minus size={16} />
                      </button>
                      <span>{qty}</span>
                      <button onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                  <WhatsAppQuoteButton product={product} sizeMl={selectedSize} quantity={qty} style={{ width: '100%', minHeight: 52, fontSize: '1rem' }} />
                </div>
              ) : (
              <div className="skincare-buy-box">
                <div className="qty-picker-row">
                  <span className="qty-label">Quantity:</span>
                  <div className="qty-picker">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" disabled={!product.inStock}>
                      <Minus size={16} />
                    </button>
                    <span>{qty}</span>
                    <button onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity" disabled={!product.inStock}>
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <div className="skincare-dual-actions">
                  <button
                    onClick={handleAddToCart}
                    className={`btn-add-to-cart-lg ${inCartQty > 0 ? 'added' : ''}`}
                    disabled={!product.inStock}
                  >
                    <ShoppingCart size={18} />
                    {!product.inStock ? 'Out of Stock' : inCartQty > 0 ? `In Cart (${inCartQty}) - Add ${qty} More` : 'Add to Cart'}
                  </button>

                  <button onClick={handleBuyNow} className="btn-buy-now-lg" disabled={!product.inStock}>
                    <Zap size={18} /> {product.inStock ? 'Buy Now' : 'Unavailable'}
                  </button>
                </div>
              </div>
              )}

              {/* Trust Badges */}
              <div className="skincare-trust-footer">
                <div className="trust-item">
                  <Truck size={18} color="#0B4DA2" />
                  <span>24-48 Hours Express Dispatch</span>
                </div>
                <div className="trust-item">
                  <Award size={18} color="#F36F21" />
                  <span>100% Authentic Fulcrum Formula</span>
                </div>
                <div className="trust-item">
                  <ShieldCheck size={18} color="#0B4DA2" />
                  <span>ISO 13485 Manufacturing Quality</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Large Main Image + 4 Thumbnails */}
            <div className="skincare-gallery-column">
              <div
                className="skincare-main-image-box"
                onClick={() => setLightboxOpen(true)}
                title="Click to view full screen gallery"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{
                  transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
                  transition: tilt.x === 0 && tilt.y === 0 ? 'transform 0.5s ease' : 'none'
                }}
              >
                <GalleryMainMedia
                  item={currentImage}
                  poster={firstPhotoUrl(galleryImages)}
                  alt={`${product.name} - ${currentImage.label}`}
                  className="skincare-main-img"
                />

                <WishlistButton product={product} />

                {!isVideoMedia(currentImage) && (
                  <div className="skincare-zoom-badge">
                    <Maximize2 size={14} />
                    <span>Click to zoom</span>
                  </div>
                )}

                <div className="skincare-view-tag">
                  <span>{currentImage.label}</span>
                </div>
              </div>

              {/* 4 Thumbnail Strip */}
              <div className="skincare-thumbnails-grid">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    className={`skincare-thumb-btn ${activeImageIdx === idx ? 'active' : ''}`}
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View ${img.label}`}
                  >
                    <MediaThumb item={img} poster={firstPhotoUrl(galleryImages)} alt={img.label} />
                    <span className="thumb-caption">{img.label}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Detailed Information Tabs Section */}
      <section className="skincare-info-tabs-section">
        <div className="container">
          <div className="tabs-bar">
            <button
              className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`}
              onClick={() => setActiveTab('description')}
            >
              Detailed Description
            </button>
            <button
              className={`tab-btn ${activeTab === 'ingredients' ? 'active' : ''}`}
              onClick={() => setActiveTab('ingredients')}
            >
              Active Ingredients
            </button>
            <button
              className={`tab-btn ${activeTab === 'usage' ? 'active' : ''}`}
              onClick={() => setActiveTab('usage')}
            >
              How to Use / Routine
            </button>
            <button
              className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
              onClick={() => setActiveTab('specs')}
            >
              Product Specifications
            </button>
          </div>

          <div className="tab-pane-content">
            {activeTab === 'description' && (
              <div className="tab-content-block">
                <h3>About {product.name}</h3>
                <p>{product.description}</p>
                <p>
                  Formulated in state-of-the-art clinical laboratories, this high-performance treatment is specifically engineered to target dermal concerns, accelerate cellular turnover, and restore natural skin barrier radiance without causing micro-irritation.
                </p>
                <div className="clinical-features-grid">
                  <div className="c-feature-card">
                    <Sparkles size={24} color="#F36F21" />
                    <h4>Advanced Cellular Delivery</h4>
                    <p>Features optimized molecular weight vectors for deep trans-dermal penetration.</p>
                  </div>
                  <div className="c-feature-card">
                    <ShieldCheck size={24} color="#0B4DA2" />
                    <h4>Post-Procedure Safe</h4>
                    <p>Fragrance-free, non-comedogenic formulation safe for post-laser and peel maintenance.</p>
                  </div>
                  <div className="c-feature-card">
                    <Award size={24} color="#0B4DA2" />
                    <h4>Clinical Efficacy Tested</h4>
                    <p>Rigorously tested under dermatological supervision for maximal safety and efficacy.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div className="tab-content-block">
                <h3>Active Ingredients & Key Bio-Actives</h3>
                <p>Formulated with pure, pharmaceutical-grade bio-active ingredients:</p>
                <div className="ingredients-pills-grid">
                  {(product.activeIngredients || product.ingredients || [
                    'Multi-Weight Hyaluronic Acid Matrix',
                    'Vitamin B5 (Panthenol 5%)',
                    'Centella Asiatica (Cica) Extract',
                    'Copper Tripeptide-1 Complex',
                    'Pure Niacinamide 10%',
                    'Ceramide NP / AP / EOP Complex'
                  ]).map((ing, idx) => (
                    <div key={idx} className="ing-card">
                      <CheckCircle2 size={18} color="#F36F21" />
                      <span>{ing}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'usage' && (
              <div className="tab-content-block">
                <h3>How to Use & Clinical Application SOP</h3>
                <div className="usage-steps-list">
                  <div className="usage-step">
                    <span className="step-num">01</span>
                    <div>
                      <h4>Cleanse & Prep</h4>
                      <p>Start with clean, dry skin. Gently cleanse face using a mild pH-balanced cleanser.</p>
                    </div>
                  </div>
                  <div className="usage-step">
                    <span className="step-num">02</span>
                    <div>
                      <h4>Dispense & Apply</h4>
                      <p>{product.usageInstructions || 'Apply 3-4 drops onto face and neck, gently patting in upward circular motions until fully absorbed.'}</p>
                    </div>
                  </div>
                  <div className="usage-step">
                    <span className="step-num">03</span>
                    <div>
                      <h4>Seal & Protect</h4>
                      <p>Follow with moisturizer and broad-spectrum sunscreen (SPF 50+) during daytime routines.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="tab-content-block">
                <h3>Product Specifications</h3>
                <table className="skincare-specs-table">
                  <tbody>
                    <tr>
                      <th>Product Name</th>
                      <td>{product.name}</td>
                    </tr>
                    <tr>
                      <th>Category</th>
                      <td>{product.category}</td>
                    </tr>
                    <tr>
                      <th>Net Quantity / Size</th>
                      <td>15 mL / 30 mL / 50 mL</td>
                    </tr>
                    <tr>
                      <th>Formulation Type</th>
                      <td>Clinical Grade Serum / Cream</td>
                    </tr>
                    <tr>
                      <th>Skin Compatibility</th>
                      <td>Dermatologically Tested across Fitzpatrick Types I-VI</td>
                    </tr>
                    <tr>
                      <th>Shelf Life</th>
                      <td>24 Months from Manufacturing Date</td>
                    </tr>
                    <tr>
                      <th>Country of Origin</th>
                      <td>India • Manufactured to ISO 13485 Standards</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="skincare-lightbox-modal">
          <div className="lightbox-backdrop" onClick={() => setLightboxOpen(false)} />
          <div className="lightbox-content">
            <button className="lightbox-close-btn" onClick={() => setLightboxOpen(false)}>
              <X size={26} />
            </button>

            <div className="lightbox-image-wrapper">
              <GalleryMainMedia
                item={currentImage}
                poster={firstPhotoUrl(galleryImages)}
                alt={`${product.name} - ${currentImage.label}`}
                className="lightbox-img"
              />
            </div>

            <button className="lightbox-arrow left" onClick={prevLightboxImage}>
              <ChevronLeft size={28} />
            </button>
            <button className="lightbox-arrow right" onClick={nextLightboxImage}>
              <ChevronRight size={28} />
            </button>

            <div className="lightbox-footer">
              <div className="lightbox-counter">
                {isVideoMedia(currentImage) ? 'Video' : 'Image'} {activeImageIdx + 1} of {galleryImages.length}: <strong>{currentImage.label}</strong>
              </div>
              <div className="lightbox-thumbs">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    className={`lightbox-thumb-item ${activeImageIdx === idx ? 'active' : ''}`}
                    onClick={() => setActiveImageIdx(idx)}
                  >
                    <MediaThumb item={img} poster={firstPhotoUrl(galleryImages)} alt={img.label} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
