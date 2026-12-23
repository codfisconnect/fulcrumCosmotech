import React, { useState } from "react";
import { useData } from "../context/DataContext";
import { useCart } from "../context/CartContext";
import {
  ShoppingCart,
  Zap,
  ArrowRight,
  Search,
} from "lucide-react";
import { WhatsAppQuoteButton } from "../components/WhatsAppQuoteButton";
import { QuantityStepper, WishlistButton } from "../components/ProductActions";
import { isProfessionalProduct } from "../lib/whatsapp";
import { XproDrsWordmark } from "../components/XproDrsWordmark";

export const ProductsPage = ({ openSkincareDetail, audience = 'PERSONAL' }) => {
  const { products } = useData();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const { addToCart, buyNow, cartItems } = useCart();

  const isProfessionalPage = audience === 'PROFESSIONAL';
  // XPRO-DRS series chips carry their packaging accent colours.
  const categoryOptions = isProfessionalPage
    ? [
        { name: "All", accent: "#111111" },
        { name: "GA", accent: "#D90429" },
        { name: "TCA", accent: "#009444" },
        { name: "SALY & MANDI", accent: "#C4005A" },
        { name: "COMBO", accent: "#1B6FA8" },
        { name: "TCA COMPLEX", accent: "#F26522" },
      ]
    : [
        { name: "All" },
        { name: "FACIAL SERUM" },
        { name: "BRIGHTENING SERUM" },
        { name: "RENEWAL CREAM" },
      ];

  /* =========================================================
     FILTER PRODUCTS
  ========================================================= */

  const filteredProducts = (products || []).filter((product) => {
    const matchesAudience = (product.audience || 'PERSONAL') === audience;
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const query = searchQuery.trim().toLowerCase();

    const matchesSearch =
      query === "" ||
      product.name?.toLowerCase().includes(query) ||
      product.category?.toLowerCase().includes(query) ||
      product.description?.toLowerCase().includes(query);

    return matchesAudience && matchesCategory && matchesSearch;
  });

  /* =========================================================
     CART QUANTITY
  ========================================================= */

  const getItemQuantityInCart = (productId) => {
    const found = cartItems?.find(
      (item) => item.id === productId
    );

    return found ? found.quantity : 0;
  };

  /* =========================================================
     OPEN PRODUCT
  ========================================================= */

  const handleProductClick = (product) => {
    if (!openSkincareDetail) return;

    openSkincareDetail(product.slug || product.id);
  };

  /* =========================================================
     ADD TO CART
  ========================================================= */

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    addToCart(product);
  };

  /* =========================================================
     BUY NOW
  ========================================================= */

  const handleBuyNow = (e, product) => {
    e.stopPropagation();
    buyNow(product);
  };

  return (
    <>
      <main className="products-page">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <section className={`products-header ${isProfessionalPage ? 'xpro-header' : ''}`}>
          {isProfessionalPage ? (
            <>
              <XproDrsWordmark size={42} />
              <h1 className="xpro-title">Professional Chemical Formulations</h1>
              <p className="xpro-subtitle">
                Curated to dermatologist specifications · Professional use only
              </p>
            </>
          ) : (
            <>
              <span className="products-eyebrow">PREMIUM SKINCARE</span>
              <h1>Premium Skincare Products</h1>
              <p>Explore skincare products selected for everyday routines, skin comfort, and care.</p>
            </>
          )}
        </section>


        {/* =====================================================
            SEARCH
        ===================================================== */}

        <div className="product-search-wrapper">

          <div className="product-search">

            <Search
              size={18}
              className="product-search-icon"
            />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
              placeholder={isProfessionalPage ? "Search GA, TCA, Combo..." : "Search products, serums, creams..."}
            />

            {searchQuery && (
              <button
                className="search-clear"
                onClick={() => setSearchQuery("")}
                type="button"
              >
                ×
              </button>
            )}

          </div>

        </div>


        {/* =====================================================
            CATEGORY FILTER
        ===================================================== */}

        <div className="product-category-filter">

          {categoryOptions.map(({ name: category, accent }) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category
                  ? `category-btn active ${isProfessionalPage ? 'xpro-chip-active' : ''}`
                  : "category-btn"
              }
              style={isProfessionalPage && selectedCategory === category
                ? { background: accent, borderColor: accent }
                : undefined}
              onClick={() =>
                setSelectedCategory(category)
              }
            >
              {isProfessionalPage && (
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-block', width: 9, height: 9, borderRadius: 999,
                    marginRight: 7, verticalAlign: 'middle',
                    background: selectedCategory === category ? '#ffffff' : accent,
                  }}
                />
              )}
              {category}
            </button>
          ))}

        </div>


        {/* =====================================================
            PRODUCT GRID
        ===================================================== */}

        <div className="prod-grid">

          {filteredProducts.length === 0 ? (

            /* =================================================
               EMPTY STATE
            ================================================= */

            <div className="products-empty">

              <div className="empty-icon">
                🔍
              </div>

              <h3>
                No products found
              </h3>

              <p>
                Try searching for a different product or category.
              </p>

            </div>

          ) : (

            filteredProducts.map((product) => {

              const inCartQty =
                getItemQuantityInCart(product.id);

              return (

                <article
                  key={product.id}
                  className="product-card"
                  style={product.accentColor ? { borderTop: `4px solid ${product.accentColor}` } : undefined}
                  onClick={() =>
                    handleProductClick(product)
                  }
                  title={`View details for ${product.name}`}
                >

                  {/* =================================================
                      PRODUCT IMAGE
                  ================================================= */}

                  <div className="prod-card-image">

                    <img
                      src={product.imageUrl}
                      alt={product.name}
                    />

                    <span className="product-size-badge">
                      {product.size ? product.size.toUpperCase() : '50 ML'}
                    </span>

                    <WishlistButton product={product} />

                  </div>


                  {/* =================================================
                      PRODUCT CONTENT
                  ================================================= */}

                  <div className="prod-card-content">

                    {/* CATEGORY */}

                    <div
                      className="product-category"
                      style={product.accentColor ? { color: product.accentColor } : undefined}
                    >
                      {product.brand === 'XPRO-DRS' ? `XPRO-DRS · ${product.category}` : product.category}
                    </div>


                    {/* PRODUCT NAME */}

                    <h3 className="prod-card-title">
                      {product.code || product.name}
                    </h3>


                    {/* SIZE */}

                    <div className="product-size">
                      {product.form ? `${product.form} · ` : 'Size: '}{product.size || '50 ml'}
                    </div>


                    {/* PRICE */}

                    <div className="product-price-row">

                      <div className="product-price">
                        {product.formattedPrice ||
                          `₹ ${product.price?.toLocaleString(
                            "en-IN"
                          )}`}
                      </div>


                      {/* DESKTOP ONLY */}

                      <span className="view-details-link">
                        View Details
                        <ArrowRight size={14} />
                      </span>

                    </div>


                    {/* =================================================
                        DESCRIPTION
                        Desktop only.
                        Automatically hidden on mobile.
                    ================================================= */}

                    <p className="prod-card-description">
                      {product.description
                        ? `${product.description.slice(0, 110)}...`
                        : ""}
                    </p>


                    {/* =================================================
                        ACTION BUTTONS
                    ================================================= */}

                    <div
                      className={`product-actions ${inCartQty > 0 && !isProfessionalProduct(product) ? 'in-cart' : ''}`}
                      onClick={(e) =>
                        e.stopPropagation()
                      }
                    >
                      {isProfessionalProduct(product) ? (
                        <WhatsAppQuoteButton
                          product={product}
                          style={{ gridColumn: '1 / -1', width: '100%', minHeight: 44 }}
                        />
                      ) : (
                        <>
                          {inCartQty > 0 ? (
                            <QuantityStepper product={product} quantity={inCartQty} />
                          ) : (
                            <button
                              type="button"
                              className="product-action-btn cart-btn"
                              onClick={(e) => handleAddToCart(e, product)}
                              disabled={!product.inStock}
                              aria-label={!product.inStock ? product.name + ' is out of stock' : 'Add ' + product.name + ' to cart'}
                            >
                              <ShoppingCart size={14} />
                              <span>
                                {!product.inStock ? "Out of Stock" : "Add to Cart"}
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="product-action-btn buy-btn"
                            onClick={(e) => handleBuyNow(e, product)}
                            disabled={!product.inStock}
                          >
                            <Zap size={14} />
                            <span>
                              {product.inStock ? 'Buy Now' : 'Unavailable'}
                            </span>
                          </button>
                        </>
                      )}
                    </div>

                  </div>

                </article>

              );
            })

          )}

        </div>

      </main>


      {/* =========================================================
          PRODUCT PAGE STYLES
      ========================================================= */}

      <style>{`

        /* =======================================================
           PAGE
        ======================================================= */

        .products-page {
          width: 100%;
          box-sizing: border-box;

          padding:
            3.5rem
            clamp(1rem, 4vw, 4rem)
            5rem;

          background: #f8fafc;
        }


        /* =======================================================
           HEADER
        ======================================================= */

        .products-header {
          max-width: 760px;
          margin: 0 auto 2.5rem;
          text-align: center;
        }

        .products-eyebrow {
          display: inline-block;

          margin-bottom: 0.6rem;

          font-size: 0.72rem;
          font-weight: 800;

          letter-spacing: 0.08em;

          color: #f36f21;
        }

        .products-header h1 {
          margin: 0;

          font-size: clamp(2rem, 4vw, 3rem);
          line-height: 1.1;

          color: #0b4da2;
          font-weight: 800;
        }

        .products-header p {
          max-width: 650px;

          margin: 0.7rem auto 0;

          color: #64748b;

          font-size: 0.95rem;
          line-height: 1.6;
        }


        /* =======================================================
           SEARCH
        ======================================================= */

        .product-search-wrapper {
          display: flex;
          justify-content: center;

          width: 100%;

          margin-bottom: 1.4rem;
        }

        .product-search {
          position: relative;

          width: 100%;
          max-width: 600px;
        }

        .product-search input {
          width: 100%;
          height: 52px;

          box-sizing: border-box;

          padding:
            0 3rem
            0 3rem;

          border: 1px solid #d9e2ec;
          border-radius: 999px;

          outline: none;

          background: #ffffff;

          color: #0b4da2;

          font-size: 0.95rem;

          box-shadow:
            0 4px 18px
            rgba(10, 25, 47, 0.05);

          transition: 0.2s ease;
        }

        .product-search input:focus {
          border-color: #0b4da2;

          box-shadow:
            0 0 0 3px
            rgba(11, 77, 162, 0.08);
        }

        .product-search-icon {
          position: absolute;

          left: 1.1rem;
          top: 50%;

          transform: translateY(-50%);

          color: #64748b;

          pointer-events: none;
        }

        .search-clear {
          position: absolute;

          right: 1rem;
          top: 50%;

          transform: translateY(-50%);

          border: none;
          background: transparent;

          color: #64748b;

          font-size: 1.2rem;

          cursor: pointer;
        }


        /* =======================================================
           CATEGORY FILTER
        ======================================================= */

        .product-category-filter {
          display: flex;

          justify-content: center;
          align-items: center;

          flex-wrap: wrap;

          gap: 0.5rem;

          margin-bottom: 3rem;
        }

        .category-btn {
          padding:
            0.6rem
            1.15rem;

          border:
            1px solid
            #e2e8f0;

          border-radius: 999px;

          background: #ffffff;

          color: #334155;

          font-size: 0.82rem;
          font-weight: 500;

          cursor: pointer;

          transition:
            background 0.2s ease,
            color 0.2s ease,
            border 0.2s ease,
            transform 0.2s ease;
        }

        .category-btn:hover {
          border-color: #f36f21;

          color: #f36f21;

          transform: translateY(-1px);
        }

        .category-btn.active {
          border-color: #f36f21;

          background: #f36f21;

          color: #ffffff;

          font-weight: 700;
        }


        /* =======================================================
           PRODUCT GRID
           DESKTOP = 3
        ======================================================= */

        .prod-grid {
          width: 100%;

          display: grid;

          grid-template-columns:
            repeat(3, minmax(0, 1fr));

          gap: 2rem;
        }


        /* =======================================================
           PRODUCT CARD
        ======================================================= */

        .product-card {
          min-width: 0;

          display: flex;
          flex-direction: column;

          overflow: hidden;

          background: #ffffff;

          border:
            1px solid
            #e2e8f0;

          border-radius: 18px;

          box-shadow:
            0 8px 25px
            rgba(15, 23, 42, 0.06);

          cursor: pointer;

          transition:
            transform 0.25s ease,
            box-shadow 0.25s ease;
        }

        .product-card:hover {
          transform: translateY(-5px);

          box-shadow:
            0 16px 35px
            rgba(15, 23, 42, 0.11);
        }


        /* =======================================================
           IMAGE
        ======================================================= */

        .prod-card-image {
          position: relative;

          width: 100%;
          height: 250px;

          display: flex;

          align-items: center;
          justify-content: center;

          box-sizing: border-box;

          padding: 1rem;

          background:
            linear-gradient(
              135deg,
              #f8fafc 0%,
              #f1f5f9 100%
            );
        }

        .prod-card-image img {
          width: 100%;
          height: 100%;

          max-width: 100%;
          max-height: 100%;

          object-fit: contain;

          display: block;
        }


        /* =======================================================
           50 ML BADGE
        ======================================================= */

        .product-size-badge {
          position: absolute;

          top: 0.85rem;
          left: 0.85rem;

          padding:
            0.3rem
            0.55rem;

          border-radius: 6px;

          background:
            rgba(255, 255, 255, 0.95);

          color: #f36f21;

          font-size: 0.62rem;
          font-weight: 800;

          text-transform: uppercase;
        }


        /* =======================================================
           CONTENT
        ======================================================= */

        .prod-card-content {
          flex: 1;

          display: flex;
          flex-direction: column;

          padding: 1.35rem;
        }


        /* =======================================================
           CATEGORY
        ======================================================= */

        .product-category {
          margin-bottom: 0.3rem;

          color: #f36f21;

          font-size: 0.68rem;
          font-weight: 800;

          text-transform: uppercase;
        }


        /* =======================================================
           PRODUCT TITLE
        ======================================================= */

        .prod-card-title {
          margin: 0 0 0.35rem;

          color: #0b4da2;

          font-size: 1.05rem;
          line-height: 1.3;

          font-weight: 700;
        }


        /* =======================================================
           SIZE
        ======================================================= */

        .product-size {
          margin-bottom: 0.7rem;

          color: #64748b;

          font-size: 0.78rem;
          font-weight: 600;
        }


        /* =======================================================
           PRICE
        ======================================================= */

        .product-price-row {
          display: flex;

          align-items: center;
          justify-content: space-between;

          gap: 0.5rem;

          margin-bottom: 0.75rem;
        }

        .product-price {
          color: #1e293b;

          font-size: 1.2rem;

          font-weight: 800;

          white-space: nowrap;
        }

        .view-details-link {
          display: flex;

          align-items: center;

          gap: 0.25rem;

          color: #0b4da2;

          font-size: 0.78rem;
          font-weight: 600;

          white-space: nowrap;
        }


        /* =======================================================
           DESCRIPTION
           DESKTOP ONLY
        ======================================================= */

        .prod-card-description {
          margin: 0 0 1rem;

          color: #64748b;

          font-size: 0.82rem;

          line-height: 1.5;
        }


        /* =======================================================
           BUTTONS
        ======================================================= */

        .product-actions {
          display: grid;

          grid-template-columns:
            1fr 1fr;

          gap: 0.65rem;

          margin-top: auto;

          padding-top: 0.9rem;

          border-top:
            1px solid
            #e2e8f0;
        }

        .product-action-btn {
          min-width: 0;

          display: flex;

          align-items: center;
          justify-content: center;

          gap: 0.25rem;

          padding:
            0.65rem
            0.4rem;

          border: none;

          border-radius: 999px;

          color: #ffffff;

          font-size: 0.72rem;
          font-weight: 700;

          white-space: nowrap;

          cursor: pointer;

          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease;
        }

        .product-action-btn:hover {
          transform: translateY(-1px);
        }

        .cart-btn {
          background: #0b5fbd;

          box-shadow:
            0 5px 14px
            rgba(11, 95, 189, 0.2);
        }

        .buy-btn {
          background: #f36f21;

          box-shadow:
            0 5px 14px
            rgba(243, 111, 33, 0.2);
        }

        .product-action-btn svg {
          flex-shrink: 0;
        }


        /* =======================================================
           EMPTY STATE
        ======================================================= */

        .products-empty {
          grid-column: 1 / -1;

          padding: 4rem 1rem;

          text-align: center;

          background: #ffffff;

          border:
            1px solid
            #e2e8f0;

          border-radius: 18px;
        }

        .empty-icon {
          margin-bottom: 0.75rem;

          font-size: 2rem;
        }

        .products-empty h3 {
          margin: 0 0 0.4rem;

          color: #0b4da2;
        }

        .products-empty p {
          margin: 0;

          color: #64748b;
        }


        /* =======================================================
           TABLET
        ======================================================= */

        @media (max-width: 992px) {

          .prod-grid {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));

            gap: 1rem;
          }

        }


        /* =======================================================
           MOBILE
           ALWAYS 2 CARDS
        ======================================================= */

        @media (max-width: 768px) {

          .products-page {
            padding:
              1.25rem
              0.65rem
              2.5rem;
          }


          /* HEADER */

          .products-header {
            margin-bottom: 1.1rem;
          }

          .products-eyebrow {
            margin-bottom: 0.35rem;

            font-size: 0.58rem;
          }

          .products-header h1 {
            font-size: 1.35rem;

            line-height: 1.15;
          }

          .products-header p {
            margin-top: 0.35rem;

            font-size: 0.68rem;

            line-height: 1.4;

            max-width: 340px;
          }


          /* SEARCH */

          .product-search-wrapper {
            margin-bottom: 0.75rem;
          }

          .product-search input {
            height: 40px;

            padding:
              0 2.5rem
              0 2.5rem;

            font-size: 0.72rem;
          }

          .product-search-icon {
            left: 0.8rem;

            width: 15px;
            height: 15px;
          }


          /* CATEGORIES */

          .product-category-filter {
            justify-content: flex-start;

            flex-wrap: nowrap;

            overflow-x: auto;

            margin-bottom: 1rem;

            padding:
              0.15rem
              0.05rem
              0.4rem;

            gap: 0.4rem;

            scrollbar-width: none;
          }

          .product-category-filter::-webkit-scrollbar {
            display: none;
          }

          .category-btn {
            flex: 0 0 auto;

            padding:
              0.4rem
              0.75rem;

            font-size: 0.62rem;
          }


          /* ===============================================
             EXACTLY TWO CARDS
          =============================================== */

          .prod-grid {
            display: grid !important;

            grid-template-columns:
              repeat(2, minmax(0, 1fr)) !important;

            gap: 0.75rem !important;

            width: 100%;

            margin: 0;

            padding: 0;
          }


          /* CARD */

          .product-card {
            width: 100% !important;

            min-width: 0 !important;

            border-radius: 12px;

            box-shadow:
              0 4px 14px
              rgba(15, 23, 42, 0.06);
          }

          .product-card:hover {
            transform: none;
          }


          /* IMAGE */

          .prod-card-image {
            width: 100%;

            height: 165px !important;

            min-height: 165px !important;

            padding: 0.5rem !important;
          }

          .prod-card-image img {
            width: 100%;

            height: 100%;

            object-fit: contain;
          }


          /* BADGE */

          .product-size-badge {
            top: 0.4rem;

            left: 0.4rem;

            padding:
              0.22rem
              0.4rem;

            border-radius: 4px;

            font-size: 0.55rem;
          }


          /* CONTENT */

          .prod-card-content {
            padding:
              0.75rem !important;
          }


          /* CATEGORY */

          .product-category {
            margin-bottom: 0.2rem;

            font-size: 0.65rem;

            line-height: 1.15;

            white-space: nowrap;

            overflow: hidden;

            text-overflow: ellipsis;
          }


          /* TITLE */

          .prod-card-title {
            margin-bottom: 0.25rem;

            font-size: 0.95rem !important;

            line-height: 1.35;

            display: -webkit-box;

            -webkit-box-orient: vertical;

            -webkit-line-clamp: 2;

            line-clamp: 2;

            overflow: hidden;

            height: 2.7em;
          }


          /* SIZE */

          .product-size {
            margin-bottom: 0.4rem;

            font-size: 0.75rem;
          }


          /* PRICE */

          .product-price-row {
            margin-bottom: 0.5rem;

            display: flex !important;
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
            gap: 4px !important;
          }

          .product-price {
            font-size: 1.05rem;
          }


          /* =================================================
             REMOVE DESCRIPTION COMPLETELY ON MOBILE
          ================================================= */

          .prod-card-description {
            display: none !important;
          }


          /* =================================================
             REMOVE VIEW DETAILS ON MOBILE
          ================================================= */

          .view-details-link {
            display: none !important;
          }


          /* BUTTON AREA */

          .product-actions {
            padding-top: 0.5rem;

            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 6px !important;
          }


          /* BUTTONS */

          .product-action-btn {
            min-width: 0;

            height: 36px !important;
            padding: 0 !important;

            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 4px !important;

            font-size: 0.72rem !important;

            line-height: 1;

            border-radius: 999px;
          }

          .product-action-btn svg {
            width: 12px;
            height: 12px;
          }

          /* In-cart: stepper needs full card width for 44px tap targets
             in the 2-column grid; Buy Now moves to its own row below. */
          .product-actions.in-cart .qty-stepper {
            grid-column: 1 / -1;
          }
          .product-actions.in-cart .buy-btn {
            grid-column: 1 / -1;
            height: 40px !important;
          }

        }


        /* =======================================================
           SMALL PHONES
           STILL TWO CARDS — NEVER THREE
        ======================================================= */

        @media (max-width: 380px) {

          .products-page {
            padding-left: 0.5rem;
            padding-right: 0.5rem;
          }

          .prod-grid {
            grid-template-columns:
              repeat(2, minmax(0, 1fr)) !important;

            gap: 0.5rem !important;
          }

          .prod-card-image {
            height: 140px !important;

            min-height: 140px !important;
          }

          .prod-card-content {
            padding: 0.65rem !important;
          }

          .prod-card-title {
            font-size: 0.85rem !important;
          }

          .product-price {
            font-size: 0.95rem;
          }

          .product-action-btn {
            font-size: 0.68rem !important;
            height: 32px !important;
          }

          .product-action-btn svg {
            width: 10px;
            height: 10px;
          }

        }

        .xpro-header { margin-bottom: 1.75rem; }
        .products-header h1.xpro-title {
          margin: 1rem 0 0.35rem;
          color: #111111;
        }
        .xpro-subtitle {
          margin: 0;
          color: #555555;
          font-weight: 600;
        }
        .xpro-chip-active { color: #ffffff !important; }
      `}</style>
    </>
  );
};

export default ProductsPage;