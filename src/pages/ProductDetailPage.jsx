import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  FileText,
  Clock,
  Award,
  Sparkles,
  Layers,
  PhoneCall
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import './ProductDetailPage.css';
import { GalleryMainMedia, MediaThumb, firstPhotoUrl, isVideoMedia } from '../components/ProductMedia';

export const ProductDetailPage = ({ device: initialDevice, onBackToTech, openQuoteModalForDevice, setActivePage }) => {
  const [device, setDevice] = useState(initialDevice);

  useEffect(() => {
    setDevice(initialDevice);
  }, [initialDevice]);

  useEffect(() => {
    if (!initialDevice || (!initialDevice.id && !initialDevice.slug)) return;
    const fetchDetail = async () => {
      try {
        const idOrSlug = initialDevice.id || initialDevice.slug;
        const data = await apiFetch(`/api/technologies/${idOrSlug}`);
        if (data) {
          setDevice((prev) => ({
            ...prev,
            ...data,
            category: data.category?.name || data.category?.slug || prev?.category,
            imageUrl: firstPhotoUrl(data.images) || prev?.imageUrl || data.imageUrl,
          }));
        }
      } catch (err) {
        console.error("Failed to fetch technology device details from backend API:", err);
      }
    };
    fetchDetail();
  }, [initialDevice.id, initialDevice.slug]);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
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

  if (!device) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2>Device not found</h2>
        <button onClick={onBackToTech} className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Technology Catalogue
        </button>
      </div>
    );
  }

  // Ensure galleryImages has 4 views fallback
  const galleryImages = device.galleryImages || [
    { id: 1, label: 'Front View', url: device.imageUrl || device.mainImage },
    { id: 2, label: 'Side Profile', url: device.imageUrl || device.mainImage },
    { id: 3, label: 'Rear Control Panel', url: device.imageUrl || device.mainImage },
    { id: 4, label: '3/4 Applicator Angle', url: device.imageUrl || device.mainImage }
  ];

  const currentImage = galleryImages[activeImageIndex] || galleryImages[0];

  const nextLightboxImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
  };

  const prevLightboxImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  return (
    <div className="product-detail-wrapper">
      {/* Top Breadcrumbs Navigation */}
      <div className="product-breadcrumb-bar">
        <div className="container">
          <div className="breadcrumb-nav">
            <button onClick={onBackToTech} className="back-link-btn">
              <ArrowLeft size={16} /> Back to Technology Catalogue
            </button>
            <span className="breadcrumb-divider">/</span>
            <span className="breadcrumb-category">{device.category}</span>
            <span className="breadcrumb-divider">/</span>
            <span className="breadcrumb-current">{device.name}</span>
          </div>
        </div>
      </div>

      {/* Main Product Hero Grid */}
      <section className="product-hero-section">
        <div className="container">
          <div className="product-grid-layout">

            {/* LEFT COLUMN: Product Details & Buying Actions */}
            <div className="product-info-col">
              <div className="product-category-tag">{device.category}</div>
              <h1 className="product-title">{device.name}</h1>
              <p className="product-tagline">{device.tagline || device.shortDescription}</p>

              <div className="product-meta-badges">
                <span className="badge-pro-medical">
                  <ShieldCheck size={16} color="#0B4DA2" /> Certified Medical B2B Platform • ISO 13485
                </span>
                <span className="badge-uptime">
                  <Clock size={15} color="#F36F21" /> 99.8% Clinical Uptime Guarantee
                </span>
              </div>

              <div className="product-summary-box">
                <p>{device.description}</p>
              </div>

              {/* Key Specifications Grid */}
              <div className="product-quick-specs">
                <div className="spec-card">
                  <span className="spec-label">Wavelength / Tech</span>
                  <span className="spec-val">{device.wavelength || 'Clinical Multi-Wave'}</span>
                </div>
                <div className="spec-card">
                  <span className="spec-label">Power Output</span>
                  <span className="spec-val">{device.powerOutput || 'High Fluence Engine'}</span>
                </div>
                <div className="spec-card">
                  <span className="spec-label">Cooling Engine</span>
                  <span className="spec-val">{device.coolingSystem || 'Dual Sapphire Contact'}</span>
                </div>
                <div className="spec-card">
                  <span className="spec-label">Warranty / Service</span>
                  <span className="spec-val">2 Years On-Site Comprehensive</span>
                </div>
              </div>

              {/* Key Benefits Bullets */}
              <div className="product-benefits-list">
                <h4>Key Clinical Advantages:</h4>
                <ul>
                  {(device.benefits || []).map((ben, i) => (
                    <li key={i}>
                      <CheckCircle2 size={16} color="#0B4DA2" className="benefit-icon" />
                      <span>{ben}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Purchase / Quote CTA Buttons */}
              <div className="product-action-buttons">
                <button
                  onClick={() => openQuoteModalForDevice(device.name)}
                  className="btn btn-orange btn-pill btn-large-quote"
                >
                  <Zap size={18} /> Request B2B Quote & Pricing <ArrowRight size={18} />
                </button>

                <button
                  onClick={() => openQuoteModalForDevice(`Demo Request: ${device.name}`)}
                  className="btn btn-outline-blue btn-pill"
                >
                  <PhoneCall size={16} /> Schedule Live Clinic Demo
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: 4-View Image Gallery & Lightbox Trigger */}
            <div className="product-gallery-col">
              <div
                className="product-main-image-box"
                onClick={() => setLightboxOpen(true)}
                title="Click to view 4-angle full screen lightbox"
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
                  alt={`${device.name} - ${currentImage.label}`}
                  className="product-main-img"
                />

                <div className="image-zoom-badge">
                  <Maximize2 size={15} />
                  <span>Click to view 4-angle lightbox</span>
                </div>

                <div className="image-view-label">
                  <span>{isVideoMedia(currentImage) ? 'Video' : 'View'} {activeImageIndex + 1}/{galleryImages.length}: {currentImage.label}</span>
                </div>
              </div>

              {/* 4-Thumbnail View Selection Strip */}
              <div className="product-thumbnails-strip">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    className={`thumb-btn ${activeImageIndex === idx ? 'active' : ''}`}
                    onClick={() => setActiveImageIndex(idx)}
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

      {/* Detailed Technical Specifications & Information Tabs */}
      <section className="product-details-tabs-section">
        <div className="container">
          <div className="tabs-header-nav">
            <button
              className={`tab-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Clinical Overview
            </button>
            <button
              className={`tab-nav-btn ${activeTab === 'specs' ? 'active' : ''}`}
              onClick={() => setActiveTab('specs')}
            >
              Technical Specifications
            </button>
            <button
              className={`tab-nav-btn ${activeTab === 'applications' ? 'active' : ''}`}
              onClick={() => setActiveTab('applications')}
            >
              Treatment Indications
            </button>
            <button
              className={`tab-nav-btn ${activeTab === 'why' ? 'active' : ''}`}
              onClick={() => setActiveTab('why')}
            >
              Why Choose Fulcrum
            </button>
          </div>

          <div className="tab-content-wrapper">
            {activeTab === 'overview' && (
              <div className="tab-pane">
                <h3>About {device.name}</h3>
                <p>{device.description}</p>
                <div className="overview-features-grid">
                  <div className="feature-block">
                    <Award size={24} color="#0B4DA2" />
                    <h4>Precision Engineering</h4>
                    <p>Designed with medical-grade components guaranteed for multi-year high-volume clinic usage.</p>
                  </div>
                  <div className="feature-block">
                    <Sparkles size={24} color="#F36F21" />
                    <h4>Optimal Patient Comfort</h4>
                    <p>Integrates advanced cooling technology to maintain skin protection and minimize procedure downtime.</p>
                  </div>
                  <div className="feature-block">
                    <Layers size={24} color="#0B4DA2" />
                    <h4>Multi-Protocol Flexibility</h4>
                    <p>Configurable preset protocols tailored for all Fitzpatrick skin phototypes I through VI.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="tab-pane">
                <h3>Detailed Technical Specifications</h3>
                <table className="specs-table">
                  <tbody>
                    <tr>
                      <th>Device Name</th>
                      <td>{device.name}</td>
                    </tr>
                    <tr>
                      <th>Category</th>
                      <td>{device.category}</td>
                    </tr>
                    <tr>
                      <th>Operating Wavelength</th>
                      <td>{device.wavelength || '808nm / Multi-Spectrum'}</td>
                    </tr>
                    <tr>
                      <th>Peak Power Output</th>
                      <td>{device.powerOutput || '1200W High Peak'}</td>
                    </tr>
                    <tr>
                      <th>Cooling System</th>
                      <td>{device.coolingSystem || 'Dual Sapphire Contact (-10°C)'}</td>
                    </tr>
                    <tr>
                      <th>Pulse Repetition Rate</th>
                      <td>Up to 10Hz Continuous In-Motion</td>
                    </tr>
                    <tr>
                      <th>User Interface</th>
                      <td>12.1-inch True Color Touch Screen LCD</td>
                    </tr>
                    <tr>
                      <th>Electrical Requirements</th>
                      <td>AC 220V ± 10%, 50Hz / 16A</td>
                    </tr>
                    <tr>
                      <th>Regulatory Certification</th>
                      <td>CE Medical Certified / ISO 13485 Manufacturing Standard</td>
                    </tr>
                    <tr>
                      <th>Warranty</th>
                      <td>2-Year Comprehensive On-Site Warranty + Guaranteed Spare Parts</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'applications' && (
              <div className="tab-pane">
                <h3>Clinical Applications & Indications</h3>
                <div className="applications-grid">
                  {(device.applications || []).map((app, index) => (
                    <div key={index} className="app-card">
                      <CheckCircle2 size={20} color="#F36F21" />
                      <span>{app}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'why' && (
              <div className="tab-pane">
                <h3>Why Partner with Fulcrum Cosmotech?</h3>
                <div className="why-grid">
                  <div className="why-card">
                    <h4>FAAAST Academy On-Site Doctor Training</h4>
                    <p>Every equipment purchase includes certified hands-on clinical training for your doctors and staff.</p>
                  </div>
                  <div className="why-card">
                    <h4>24/7 Technical Service Support</h4>
                    <p>Dedicated bio-medical service team providing rapid 24-hour response across India.</p>
                  </div>
                  <div className="why-card">
                    <h4>Turnkey Clinic ROI Consulting</h4>
                    <p>We assist your practice in pricing protocols, marketing packages, and maximizing device ROI.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="product-bottom-cta">
        <div className="container">
          <div className="cta-banner-card">
            <h2>Equip Your Clinic with {device.name}</h2>
            <p>Get instant B2B pricing, trade-in options, and customized financing plans for your practice.</p>
            <div className="cta-banner-buttons">
              <button
                onClick={() => openQuoteModalForDevice(device.name)}
                className="btn btn-orange btn-pill"
              >
                Request Quotation <ArrowRight size={18} />
              </button>
              <button
                onClick={onBackToTech}
                className="btn btn-outline-blue btn-pill"
                style={{ color: '#FFFFFF', borderColor: '#FFFFFF' }}
              >
                View All Medical Devices
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Screen Image Lightbox Modal */}
      {lightboxOpen && (
        <div className="product-lightbox-modal">
          <div className="lightbox-backdrop" onClick={() => setLightboxOpen(false)} />
          <div className="lightbox-content">
            <button className="lightbox-close-btn" onClick={() => setLightboxOpen(false)}>
              <X size={26} />
            </button>

            <div className="lightbox-image-wrapper">
              <GalleryMainMedia
                item={currentImage}
                poster={firstPhotoUrl(galleryImages)}
                alt={`${device.name} - ${currentImage.label}`}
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
                {isVideoMedia(currentImage) ? 'Video' : 'View'} {activeImageIndex + 1} of {galleryImages.length}: <strong>{currentImage.label}</strong>
              </div>
              <div className="lightbox-thumbs">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    className={`lightbox-thumb-item ${activeImageIndex === idx ? 'active' : ''}`}
                    onClick={() => setActiveImageIndex(idx)}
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
