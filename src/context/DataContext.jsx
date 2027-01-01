import React, { createContext, useContext, useState, useEffect } from 'react';
import { REAL_TECHNOLOGIES, REAL_PRODUCTS } from '../data/realData';
import { REAL_BRANDS, REAL_CATEGORIES } from '../data/brands';
import { apiFetch } from '../lib/api';
import { uploadOneProductMedia, MAX_PRODUCT_MEDIA } from '../lib/productMedia';
import { useAuth } from './AuthContext';

import productsHero from "../assets/hero/hero-products.jpg";
import technologyHero from "../assets/hero/hero-technology.png";
import faaastHero from "../assets/hero/hero-faaast.png";
import clinicHero from "../assets/hero/hero-clinic.png";

const DataContext = createContext();

const mediaTypeOf = (entry) => (entry?.mediaType === 'video'
  || String(entry?.contentType || '').startsWith('video/')
  || /\.(mp4|webm|mov)(\?|#|$)/i.test(String(entry?.url || ''))
  ? 'video' : 'image');

const mapBackendProduct = (product) => {
  const media = (product.images || []).filter((m) => m && m.url)
    .map((m) => ({ ...m, mediaType: mediaTypeOf(m) }));
  const photos = media.filter((m) => m.mediaType === 'image');
  return {
  ...product,
  images: media,
  audience: product.audience || 'PERSONAL',
  // Professional prices are hidden publicly (API strips pricePaise for
  // non-admin viewers); admin still receives and edits the base price.
  price: product.pricePaise == null ? null : Number(product.pricePaise || 0) / 100,
  priceHidden: product.pricePaise == null,
  formattedPrice: product.pricePaise == null
    ? ''
    : '₹ ' + (Number(product.pricePaise || 0) / 100).toLocaleString('en-IN'),
  // Card thumbnail is always a photo, never a video file.
  imageUrl: photos[0]?.url || product.imageUrl || '/images/products/caffeine-hero.jpg',
  galleryImages: media.length ? media.map((image, index) => ({
    id: image.id || index,
    label: image.altText || (index === 0 ? 'Product' : 'Gallery'),
    url: image.url,
    mediaType: image.mediaType,
    contentType: image.contentType,
  })) : [{ id: 1, label: 'Product', url: product.imageUrl || '/images/products/caffeine-hero.jpg', mediaType: 'image' }],
  packagingUrl: photos[1]?.url || product.packagingUrl || '',
  ingredientsUrl: photos[2]?.url || product.ingredientsUrl || '',
  category: product.category?.name || product.category?.slug || product.category || 'SKINCARE',
  categoryId: product.categoryId,
  brandId: product.brandId || product.brandInfo?.id || null,
  brandName: product.brandInfo?.name || product.brandName || (typeof product.brand === 'string' ? product.brand : null),
  brand: product.brandInfo?.name || product.brandName || (typeof product.brand === 'string' ? product.brand : null),
  brandInfo: product.brandInfo || null,
  inStock: Number(product.stock || 0) > 0,
  };
};

const STORAGE_KEYS = {
  PRODUCTS: 'fulcrum_products_v3',
  TECHNOLOGIES: 'fulcrum_technologies_v2',
  HERO_SLIDES: 'fulcrum_hero_slides_v5', // Reload the updated homepage hero content
  ORDERS: 'fulcrum_orders_v2',
  QUOTES: 'fulcrum_quotes_v2',
  CUSTOMERS: 'fulcrum_customers_v2'
};

const defaultSlides = [
  {
    id: "products",
    image: productsHero,
    targetPage: "products",
    eyebrow: "SKINCARE PRODUCTS",
    title: "Formulated for Superior Clinical Results.",
    description: "Explore professional skincare solutions engineered to complement aesthetic procedures.",
    primaryBtn: "Explore Products",
    secondaryBtn: "Get a Quote",
    positionClass: "pos-right"
  },
  {
    id: "technology",
    image: technologyHero,
    targetPage: "technology",
    eyebrow: "ADVANCED TECHNOLOGY • PROFESSIONAL RESULTS",
    title: "Powering the Future of Aesthetics.",
    description: "Discover advanced aesthetic technology designed to help professionals deliver precision, performance and exceptional clinical results.",
    primaryBtn: "Explore Technology",
    secondaryBtn: "Get a Quote",
    positionClass: "pos-right"
  },
  {
    id: "faaast",
    image: faaastHero,
    targetPage: "academy",
    eyebrow: "FAAAST ACADEMY • EXPERT EDUCATION",
    title: "Empowering Aesthetics Specialists.",
    description: "Hands-on clinical training, live procedure workshops, and career placement support led by industry-leading expert dermatologists.",
    primaryBtn: "Explore Academy",
    secondaryBtn: "Get a Quote",
    positionClass: "pos-right"
  },
  {
    id: "clinic",
    image: clinicHero,
    targetPage: "consulting",
    eyebrow: "04 • CLINICAL CONSULTATION",
    title: "Practice & Clinic Consulting",
    description: "Turnkey clinic setup, clinical protocols, operational workflow, regulatory compliance, and patient growth strategy.",
    primaryBtn: "Explore Consulting",
    secondaryBtn: "Get a Quote",
    positionClass: "pos-right"
  }
];



export const DataProvider = ({ children }) => {
  // Until the API responds (or if it is unreachable), fall back to the
  // full local catalogue. Professional products are visible to everyone
  // (doctor-specific notice only, no purchase restriction), so the
  // fallback matches live API behaviour.
  const [products, setProducts] = useState(() => REAL_PRODUCTS.map((prod) => (
    (prod.audience || 'PERSONAL') === 'PROFESSIONAL'
      ? { ...prod, price: null, pricePaise: null, priceHidden: true, formattedPrice: '' }
      : prod
  )));
  const [brands, setBrands] = useState(() => REAL_BRANDS);
  const [categories, setCategories] = useState(() => REAL_CATEGORIES);

  const [technologies, setTechnologies] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TECHNOLOGIES);
    return saved ? JSON.parse(saved) : REAL_TECHNOLOGIES;
  });

  const [heroSlides, setHeroSlides] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HERO_SLIDES);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          if (parsed.length < defaultSlides.length) {
            // Append missing default slides (e.g. the 4th clinic consulting slide)
            const parsedIds = new Set(parsed.map(s => s.id));
            const missing = defaultSlides.filter(s => !parsedIds.has(s.id));
            return [...parsed, ...missing];
          }
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return defaultSlides;
  });

  const { user } = useAuth();

  const [orders, setOrders] = useState([]);

  const refreshOrders = async () => {
    if (user) {
      try {
        const fetchedOrders = await apiFetch('/api/orders');
        if (fetchedOrders && Array.isArray(fetchedOrders)) {
          const mapped = fetchedOrders.map((ord) => {
            const shipping = ord.shippingSnapshot || {};
            const orderNumber = ord.orderNumber || ord.id || 'Order';
            const orderDate = ord.createdAt ? new Date(ord.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
            const status = ord.orderStatus || 'PENDING_PAYMENT';
            return {
              id: orderNumber,
              rawId: ord.id,
              orderNumber,
              customer: shipping.fullName || ord.user?.fullName || 'Customer',
              email: ord.user?.email || '',
              phone: shipping.phone || ord.user?.phone || '',
              clinicName: shipping.clinicName || ord.user?.clinicName || '',
              address: [shipping.line1, shipping.line2, shipping.city, shipping.state, shipping.postalCode].filter(Boolean).join(', '),
              city: shipping.city || '',
              postalCode: shipping.postalCode || '',
              paymentMethod: ord.paymentMethod || 'RAZORPAY',
              paymentStatus: ord.paymentStatus || 'PENDING',
              refundedPaise: Number(ord.refundedPaise || 0),
              total: Number(ord.totalPaise || 0) / 100,
              subtotal: Number(ord.subtotalPaise ?? ord.totalPaise ?? 0) / 100,
              bundleDiscount: Number(ord.bundleDiscountPaise || 0) / 100,
              bundleRate: Number(ord.bundleRate || 0),
              status,
              date: orderDate,
              trackingNo: (status === 'SHIPPED' || status === 'DELIVERED') ? orderNumber : 'Pending Shipment',
              estDelivery: ord.createdAt ? new Date(new Date(ord.createdAt).getTime() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : 'To be calculated',
              items: (ord.items || []).map((item) => {
                const matchedProduct = products.find((p) => p.id === item.productId || p.slug === item.productId);
                return {
                  productId: item.productId,
                  name: item.productName || 'Skincare product',
                  qty: item.quantity,
                  size: item.size || (item.sizeMl ? `${item.sizeMl} mL` : ''),
                  price: Number(item.unitPricePaise || 0) / 100,
                  img: matchedProduct ? matchedProduct.imageUrl : '/images/products/caffeine-hero.jpg',
                };
              }),
            };
          });
          setOrders(mapped);
        }
      } catch (err) {
        console.error("Failed to load orders from backend API:", err);
      }
    } else {
      setOrders([]);
    }
  };

  useEffect(() => {
    refreshOrders();
  }, [user, products]);

  const [quotes, setQuotes] = useState([]);

  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        const allRows = [];
        let page = 1;
        let totalPages = 1;
        do {
          const data = await apiFetch('/api/products?page=' + page + '&limit=50');
          const rows = Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []);
          allRows.push(...rows);
          totalPages = Number(data?.pagination?.totalPages || 1);
          page += 1;
        } while (page <= totalPages && page <= 20);
        if (active && allRows.length > 0) setProducts(allRows.map(mapBackendProduct));
      } catch (err) {
        // Keep the local PERSONAL catalogue fallback so the storefront
        // still renders when the API is unreachable.
        console.error("Failed to load authorized products from the backend, using local catalogue:", err);
      }
    };
    loadProducts();
    return () => { active = false; };
  }, [user?.id, user?.doctorVerification?.status]);

  useEffect(() => {
    let active = true;
    const loadCatalogueMeta = async () => {
      try {
        const [brandRows, categoryRows] = await Promise.all([
          apiFetch('/api/brands?includeInactive=1'),
          apiFetch('/api/categories'),
        ]);
        if (!active) return;
        if (Array.isArray(brandRows) && brandRows.length > 0) setBrands(brandRows);
        if (Array.isArray(categoryRows) && categoryRows.length > 0) setCategories(categoryRows);
      } catch (err) {
        console.error('Failed to load brands/categories, using local fallback:', err);
      }
    };
    loadCatalogueMeta();
    return () => { active = false; };
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    const loadQuotes = async () => {
      if (user?.role !== 'ADMIN') {
        setQuotes([]);
        return;
      }
      try {
        const data = await apiFetch('/api/admin/quotes');
        if (!active) return;
        setQuotes((Array.isArray(data) ? data : []).map((quote) => ({
          ...quote,
          name: quote.fullName || 'Applicant',
          requestedDevice: quote.interestedDevice,
          clinic: [quote.clinicName, quote.city].filter(Boolean).join(', '),
          date: quote.createdAt ? new Date(quote.createdAt).toISOString().split('T')[0] : '',
        })));
      } catch (error) {
        console.error('Failed to load quote requests from backend:', error);
        if (active) setQuotes([]);
      }
    };
    loadQuotes();
    return () => { active = false; };
  }, [user?.id, user?.role]);

  useEffect(() => {
    let active = true;
    const loadCustomers = async () => {
      if (user?.role !== 'ADMIN') {
        setCustomers([]);
        return;
      }
      try {
        const data = await apiFetch('/api/admin/customers');
        if (!active) return;
        setCustomers((Array.isArray(data) ? data : []).map((customer) => ({
          ...customer,
          name: customer.fullName || 'Customer',
          status: customer.isActive ? 'Active' : 'Suspended',
          joined: customer.createdAt ? new Date(customer.createdAt).toISOString().split('T')[0] : '',
          totalSpent: Number(customer.totalSpentPaise || 0) / 100,
        })));
      } catch (error) {
        console.error('Failed to load customer accounts from backend:', error);
        if (active) setCustomers([]);
      }
    };
    loadCustomers();
    return () => { active = false; };
  }, [user?.id, user?.role]);

  useEffect(() => {
    const loadTechnologies = async () => {
      try {
        const data = await apiFetch('/api/technologies');
        if (Array.isArray(data) && data.length > 0) {
          setTechnologies(data);
        }
      } catch (err) {
        console.error("Failed to load technologies from backend API, falling back to local data:", err);
      }
    };
    loadTechnologies();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TECHNOLOGIES, JSON.stringify(technologies));
  }, [technologies]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HERO_SLIDES, JSON.stringify(heroSlides));
  }, [heroSlides]);

  useEffect(() => {
    // Orders are database persisted now
  }, [orders]);

  // Product CRUD is persisted through the backend API.
  const resolveCategoryId = async (categoryName, brandId) => {
    const name = String(categoryName || 'Skincare').trim();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const rows = await apiFetch('/api/categories');
    const list = Array.isArray(rows) ? rows : [];
    const existing = list.find((category) =>
      (category.slug === slug || category.name.toLowerCase() === name.toLowerCase())
      && (!brandId || !category.brandId || category.brandId === brandId)
    ) || list.find((category) => category.slug === slug || category.name.toLowerCase() === name.toLowerCase());
    if (existing) return existing.id;
    const created = await apiFetch('/api/categories', {
      method: 'POST',
      body: JSON.stringify({ slug: slug || 'skincare', name, brandId: brandId || null, sortOrder: 0, isActive: true }),
    });
    setCategories((prev) => [...prev.filter((c) => c.id !== created.id), created]);
    return created.id;
  };

  // Brand CRUD (admin). Backend is source of truth.
  const refreshBrands = async () => {
    const rows = await apiFetch('/api/brands?includeInactive=1');
    if (Array.isArray(rows)) setBrands(rows);
    return rows;
  };
  const addBrand = async (data) => {
    const created = await apiFetch('/api/brands', { method: 'POST', body: JSON.stringify(data) });
    setBrands((prev) => [...prev.filter((b) => b.id !== created.id), created]);
    return created;
  };
  const updateBrand = async (id, data) => {
    const saved = await apiFetch('/api/brands/' + id, { method: 'PUT', body: JSON.stringify(data) });
    setBrands((prev) => prev.map((b) => (b.id === saved.id ? saved : b)));
    setProducts((prev) => prev.map((prod) => (prod.brandId === saved.id
      ? { ...prod, brand: saved.name, brandName: saved.name, brandInfo: saved }
      : prod)));
    return saved;
  };
  const deactivateBrand = async (id) => {
    const saved = await apiFetch('/api/brands/' + id, { method: 'DELETE' });
    setBrands((prev) => prev.map((b) => (b.id === saved.id ? saved : b)));
    return saved;
  };

  const addProduct = async (newProd) => {
    const categoryId = newProd.categoryId || await resolveCategoryId(newProd.category, newProd.brandId);
    const price = Number(newProd.price ?? 0);
    const created = await apiFetch('/api/products', {
      method: 'POST',
      body: JSON.stringify({
        slug: newProd.slug || String(newProd.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        name: newProd.name,
        description: newProd.description,
        categoryId,
        pricePaise: Math.round(price * 100),
        stock: Number(newProd.stock ?? (newProd.inStock ? 1 : 0)),
        size: newProd.size || null,
        isFeatured: Boolean(newProd.isFeatured),
        isActive: true,
        audience: newProd.audience === 'PROFESSIONAL' ? 'PROFESSIONAL' : 'PERSONAL',
        brandId: newProd.brandId || null,
        imageUrl: newProd.imageUrl || undefined,
      }),
    });
    const product = mapBackendProduct(created);
    setProducts((prev) => [product, ...prev.filter((item) => item.id !== product.id)]);
    return product;
  };

  const updateProduct = async (updatedProd) => {
    const current = products.find((product) => product.id === updatedProd.id);
    const payload = {};
    if (updatedProd.name !== undefined) payload.name = updatedProd.name;
    if (updatedProd.slug !== undefined) payload.slug = updatedProd.slug;
    if (updatedProd.description !== undefined) payload.description = updatedProd.description;
    if (updatedProd.category !== undefined && updatedProd.category !== current?.category) {
      payload.categoryId = await resolveCategoryId(updatedProd.category, updatedProd.brandId || current?.brandId);
    } else if (updatedProd.categoryId) {
      payload.categoryId = updatedProd.categoryId;
    }
    if (updatedProd.price !== undefined) payload.pricePaise = Math.round(Number(updatedProd.price) * 100);
    if (updatedProd.size !== undefined) payload.size = updatedProd.size;
    const requestedStock = updatedProd.stock !== undefined
      ? Number(updatedProd.stock)
      : updatedProd.inStock !== undefined && updatedProd.inStock !== current?.inStock
        ? (updatedProd.inStock ? 1 : 0)
        : undefined;
    if (requestedStock !== undefined && (!Number.isInteger(requestedStock) || requestedStock < 0)) {
      throw new Error('Stock quantity must be a non-negative whole number.');
    }
    if (updatedProd.audience !== undefined) payload.audience = updatedProd.audience;
    if (updatedProd.brandId !== undefined && updatedProd.brandId !== current?.brandId) payload.brandId = updatedProd.brandId;
    if (updatedProd.isFeatured !== undefined) payload.isFeatured = updatedProd.isFeatured;
    if (updatedProd.isActive !== undefined) payload.isActive = updatedProd.isActive;
    let savedProduct = current;
    if (Object.keys(payload).length > 0) {
      savedProduct = await apiFetch('/api/products/' + updatedProd.id, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    }
    if (requestedStock !== undefined && requestedStock !== Number(current?.stock ?? 0)) {
      await apiFetch('/api/products/' + updatedProd.id + '/stock/adjust', {
        method: 'POST',
        body: JSON.stringify({
          delta: requestedStock - Number(current?.stock ?? 0),
          reason: 'MANUAL_ADJUSTMENT',
          note: 'Inventory updated by administrator from the product management screen.',
        }),
      });
      savedProduct = await apiFetch('/api/products/' + updatedProd.id);
    } else if (!savedProduct) {
      return current;
    }
    const product = mapBackendProduct(savedProduct);
    setProducts((prev) => prev.map((item) => item.id === product.id ? product : item));
    return product;
  };

  const deleteProduct = async (prodId) => {
    const saved = await apiFetch('/api/products/' + prodId, {
      method: 'PUT',
      body: JSON.stringify({ isActive: false }),
    });
    setProducts((prev) => prev.filter((product) => product.id !== prodId));
    return saved;
  };

  const applySavedProduct = (saved) => {
    const product = mapBackendProduct(saved);
    setProducts((prev) => prev.map((item) => item.id === product.id ? product : item));
    return product;
  };

  // Add any number of photos/videos to a product. Existing media is
  // always kept (append). Files upload one by one with progress:
  // onProgress(fileIndex, percent). Returns the updated product.
  const uploadProductImages = async (productId, files, imageUrl = '', onProgress) => {
    const list = Array.from(files || []);
    if (!list.length && !imageUrl) throw new Error('Choose at least one photo or video, or paste a media URL.');
    const current = products.find((item) => item.id === productId);
    const existingCount = current?.images?.length || 0;
    if (existingCount + list.length + (imageUrl ? 1 : 0) > MAX_PRODUCT_MEDIA) {
      throw new Error(`A product can have up to ${MAX_PRODUCT_MEDIA} photos and videos. It already has ${existingCount}; please remove some first.`);
    }
    let saved = null;
    for (let i = 0; i < list.length; i += 1) {
      saved = await uploadOneProductMedia(productId, list[i],
        onProgress ? (pct) => onProgress(i, pct) : undefined);
      if (onProgress) onProgress(i, 100);
    }
    if (imageUrl) {
      saved = await apiFetch('/api/products/' + productId + '/images', {
        method: 'POST',
        body: JSON.stringify({ imageUrl, append: true }),
      });
    }
    if (!saved) saved = await apiFetch('/api/products/' + productId);
    return applySavedProduct(saved);
  };

  const removeProductMedia = async (productId, mediaId) => {
    const saved = await apiFetch(`/api/products/${productId}/images/${mediaId}`, { method: 'DELETE' });
    return applySavedProduct(saved);
  };

  // order = full list of media ids in the new order (first = main).
  const reorderProductMedia = async (productId, order) => {
    const saved = await apiFetch(`/api/products/${productId}/images/order`, {
      method: 'PUT',
      body: JSON.stringify({ order }),
    });
    return applySavedProduct(saved);
  };

  // Hero content methods
  const updateHeroSlide = (updatedSlide) => {
    setHeroSlides((prev) =>
      prev.map((slide) => (slide.id === updatedSlide.id ? { ...slide, ...updatedSlide } : slide))
    );
  };

  // Quote leads methods
  const addQuoteLead = (lead) => {
    setQuotes((prev) => [{ id: 'LEAD-' + Date.now(), date: new Date().toISOString().split('T')[0], status: 'New', ...lead }, ...prev]);
  };

  const updateQuoteStatus = async (leadId, newStatus) => {
    const updated = await apiFetch('/api/admin/quotes/' + leadId + '/status', {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus }),
    });
    setQuotes((prev) => prev.map((quote) => quote.id === leadId ? {
      ...quote,
      ...updated,
      status: updated.status,
    } : quote));
    return updated;
  };

  // Order methods
  const addOrder = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const targetOrder = orders.find(o => o.id === orderId || o.rawId === orderId);
      const dbId = targetOrder ? (targetOrder.rawId || targetOrder.id) : orderId;

      await apiFetch(`/api/orders/${dbId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      await refreshOrders();
    } catch (err) {
      console.error("Failed to update order status on backend:", err);
      throw err;
    }
  };

  // Customer status methods
  const addCustomer = (customer) => {
    setCustomers((prev) => [...prev, { id: 'c_' + Date.now(), joined: new Date().toISOString().split('T')[0], status: 'Active', ...customer }]);
  };

  const updateCustomerStatus = async (custId, newStatus) => {
    const isActive = newStatus === 'Active';
    const saved = await apiFetch('/api/admin/customers/' + custId + '/status', {
      method: 'PUT',
      body: JSON.stringify({ isActive }),
    });
    setCustomers((prev) => prev.map((customer) => (
      customer.id === custId ? { ...customer, isActive: saved.isActive, status: saved.isActive ? 'Active' : 'Suspended' } : customer
    )));
    return saved;
  };

  return (
    <DataContext.Provider
      value={{
        products,
        brands,
        categories,
        addBrand,
        updateBrand,
        deactivateBrand,
        refreshBrands,
        technologies,
        heroSlides,
        orders,
        quotes,
        customers,
        addProduct,
        updateProduct,
        deleteProduct,
        uploadProductImages,
        removeProductMedia,
        reorderProductMedia,
        updateHeroSlide,
        addQuoteLead,
        updateQuoteStatus,
        addOrder,
        updateOrderStatus,
        addCustomer,
        updateCustomerStatus,
        refreshOrders
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
