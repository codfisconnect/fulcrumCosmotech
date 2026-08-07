import React, { useState } from 'react';
import { REAL_PRODUCTS } from '../data/realData';
import { Sparkles, Check, MessageSquare, ShieldCheck, ArrowRight } from 'lucide-react';

export const ProductsPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Hydration & Barrier Repair', 'Pigmentation & Radiance', 'Anti-Aging & Cellular Renewal', 'Acne & Sebum Control', 'Sun Protection'];

  const filteredProducts = selectedCategory === 'All'
    ? REAL_PRODUCTS
    : REAL_PRODUCTS.filter(p => p.category === selectedCategory);

  const handleWhatsAppEnquiry = (productName) => {
    const text = encodeURIComponent(`Hi Fulcrum Cosmotech, I would like to enquire about B2B professional pricing for: ${productName}`);
    window.open(`https://wa.me/911245678987?text=${text}`, '_blank');
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: '#F8FAFC' }}>
      <div className="container">
        
        {/* Header */}
        <div className="section-header" style={{ marginBottom: '2.5rem' }}>
          <span className="text-eyebrow">CLINICAL FORMULATIONS</span>
          <h1 className="heading-lg">Professional Skincare Catalogue</h1>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            Dermatologist-formulated post-procedure recovery creams, high-potency serums, and protective skin barriers.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginBottom: '3rem'
        }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.875rem',
                fontWeight: selectedCategory === cat ? 700 : 500,
                backgroundColor: selectedCategory === cat ? '#F36F21' : '#FFFFFF',
                color: selectedCategory === cat ? '#FFFFFF' : '#334155',
                border: '1px solid',
                borderColor: selectedCategory === cat ? '#F36F21' : '#E2E8F0',
                transition: 'all 0.2s'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '2rem'
        }} className="prod-grid">
          {filteredProducts.map((product) => (
            <div key={product.id} className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
              <div style={{ position: 'relative', height: '230px', overflow: 'hidden' }}>
                <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <span className="badge-pro badge-orange" style={{ position: 'absolute', top: '1rem', left: '1rem', backgroundColor: 'rgba(255,255,255,0.95)' }}>
                  {product.size}
                </span>
              </div>

              <div style={{ padding: '1.75rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0B4DA2', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                  {product.category}
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1E293B', marginBottom: '0.5rem' }}>
                  {product.name}
                </h3>

                <p style={{ fontSize: '0.875rem', color: '#64748B', lineHeight: 1.5, marginBottom: '1rem' }}>
                  {product.description}
                </p>

                {/* Key Ingredients */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.775rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                    Active Ingredients:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {product.activeIngredients.map((ing, i) => (
                      <span key={i} style={{ fontSize: '0.725rem', backgroundColor: '#FFF4EC', color: '#F36F21', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: 600 }}>
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #E2E8F0' }}>
                  <button
                    onClick={() => handleWhatsAppEnquiry(product.name)}
                    className="btn btn-orange"
                    style={{ width: '100%', padding: '0.65rem 1rem', fontSize: '0.85rem' }}
                  >
                    <MessageSquare size={16} /> Enquire / Order via WhatsApp
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
      <style>{`
        @media (max-width: 992px) {
          .prod-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 600px) {
          .prod-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};
