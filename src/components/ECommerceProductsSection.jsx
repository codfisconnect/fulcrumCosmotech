import React from 'react';
import { ShoppingCart, Zap, Sparkles, Check, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useData } from '../context/DataContext';
import './ECommerceProductsSection.css';

export const ECommerceProductsSection = ({ setActivePage, openSkincareDetail }) => {
  const { products } = useData();
  const { addToCart, buyNow, cartItems } = useCart();

  const getItemQuantityInCart = (productId) => {
    const found = cartItems.find((item) => item.id === productId);
    return found ? found.quantity : 0;
  };

  const handleCardClick = (prod) => {
    if (openSkincareDetail) {
      openSkincareDetail(prod.slug || prod.id);
    } else if (setActivePage) {
      setActivePage('products');
    }
  };

  return (
    <section className="skincare-ecommerce-section">
      <div className="container">
        
        {/* Section Header */}
        <div className="section-header">
          <span className="text-eyebrow">PREMIUM SKINCARE</span>
          <h2 className="heading-lg">Professional Skincare, Made for Results</h2>
          <p className="text-lead" style={{ marginTop: '0.5rem' }}>
            Explore professional skincare formulations designed to complement modern aesthetic care.
          </p>
        </div>

        {/* 3 Product Cards Grid */}
        <div className="skincare-products-grid">
          {products.slice(0, 3).map((prod) => {
            const inCartQty = getItemQuantityInCart(prod.id);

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
                  />

                  {prod.category && (
                    <span className="skincare-badge">
                      <Sparkles size={13} color="#F36F21" /> {prod.category}
                    </span>
                  )}
                </div>

                {/* Product Card Content */}
                <div className="skincare-card-content">
                  <span className="skincare-card-cat">{prod.category}</span>
                  <h3 className="skincare-card-title">{prod.name}</h3>

                  <div className="skincare-card-price-row">
                    <span className="skincare-price">{prod.formattedPrice}</span>
                    <span className="skincare-b2b-tax">Incl. Tax & Delivery</span>
                  </div>

                  {/* Dual E-Commerce Action Buttons */}
                  <div className="skincare-card-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(prod);
                      }}
                      className={`btn-add-cart ${inCartQty > 0 ? 'added' : ''}`}
                    >
                      {inCartQty > 0 ? (
                        <>
                          <Check size={16} /> Added ({inCartQty})
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={16} /> Add to Cart
                        </>
                      )}
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        buyNow(prod);
                      }}
                      className="btn-buy-now"
                    >
                      <Zap size={16} /> Buy Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Explore All Products Card/Action on Mobile Only */}
          <div
            className="skincare-product-card explore-all-products-card-mobile"
            onClick={() => setActivePage && setActivePage('products')}
            style={{ cursor: 'pointer' }}
          >
            <div className="explore-all-inner">
              <span className="text-eyebrow">CATALOGUE</span>
              <h3>Explore All Products</h3>
              <div className="explore-all-icon-circle">
                <ArrowRight size={20} color="#FFFFFF" />
              </div>
            </div>
          </div>
        </div>

        {/* View All Skincare Products Button */}
        <div className="skincare-all-btn-wrapper">
          <button
            onClick={() => setActivePage && setActivePage('products')}
            className="btn btn-outline-blue btn-pill"
          >
            Explore Complete Skincare Catalogue <ArrowRight size={18} />
          </button>
        </div>

      </div>
    </section>
  );
};
