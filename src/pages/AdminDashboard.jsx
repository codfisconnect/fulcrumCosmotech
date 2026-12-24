import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, Package, ShoppingBag, Users, Plus, Edit2, Trash2, 
  CheckCircle2, Clock, Truck, TrendingUp, AlertTriangle, FileText, 
  Sparkles, Search, Filter, LogOut, ChevronRight, Eye, RefreshCw, 
  Cpu, GraduationCap, Image, Settings, Globe, PlusCircle, Check, X, Menu
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { apiFetch } from '../lib/api';
import './AdminDashboard.css';
import { formatPersonName } from '../lib/formatName';
import { MediaThumb, firstPhotoUrl, isVideoMedia } from '../components/ProductMedia';
import { mediaKindOfFile, MAX_PRODUCT_MEDIA } from '../lib/productMedia';

export const AdminDashboard = ({ setActivePage, openSkincareDetail }) => {
  const { user, signOut } = useAuth();
  const {
    products, brands, categories, technologies, heroSlides, orders, quotes, customers,
    addProduct, updateProduct, deleteProduct, uploadProductImages, removeProductMedia, reorderProductMedia, updateHeroSlide,
    addBrand, updateBrand, deactivateBrand,
    updateQuoteStatus, updateOrderStatus, updateCustomerStatus, refreshOrders
  } = useData();

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [doctorRequests, setDoctorRequests] = useState([]);
  const [partnerApplications, setPartnerApplications] = useState([]);
  const [commissionRecords, setCommissionRecords] = useState([]);
  const [academyApplications, setAcademyApplications] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [leadLoading, setLeadLoading] = useState(false);
  const [accessLoading, setAccessLoading] = useState(false);
  const [partnerPinInputs, setPartnerPinInputs] = useState({});
  const [partnerRateInputs, setPartnerRateInputs] = useState({});
  const [defaultCommissionRate, setDefaultCommissionRate] = useState('0');

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError(null);
        const data = await apiFetch('/api/admin/stats');
        if (active) {
          setStats(data);
        }
      } catch (err) {
        if (active) {
          setStatsError(err.message || 'Failed to load platform analytics.');
        }
      } finally {
        if (active) {
          setStatsLoading(false);
        }
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, [activeTab]);
  useEffect(() => {
    let active = true;
    const loadAccessRequests = async () => {
      if (activeTab !== 'doctors' && activeTab !== 'partners' && activeTab !== 'commissions') return;
      setAccessLoading(true);
      try {
        const endpoint = activeTab === 'doctors' ? '/api/admin/doctor-verifications' : activeTab === 'partners' ? '/api/admin/channel-partners/applications' : '/api/admin/channel-partners/commissions';
        const data = await apiFetch(endpoint);
        if (!active) return;
        if (activeTab === 'doctors') setDoctorRequests(Array.isArray(data) ? data : []);
        else if (activeTab === 'partners') setPartnerApplications(Array.isArray(data) ? data : []);
        else {
          setCommissionRecords(Array.isArray(data) ? data : []);
          const settings = await apiFetch('/api/admin/settings').catch(() => null);
          if (active && settings) setDefaultCommissionRate(String((settings.commissionRateBps || 0) / 100));
        }
      } catch (error) {
        if (active) showNotification(error.message || 'Unable to load applications.');
      } finally {
        if (active) setAccessLoading(false);
      }
    };
    loadAccessRequests();
    return () => { active = false; };
  }, [activeTab]);

  useEffect(() => {
    let active = true;
    const loadLeadRecords = async () => {
      if (activeTab !== 'academy' && activeTab !== 'enquiries') return;
      setLeadLoading(true);
      try {
        const endpoint = activeTab === 'academy' ? '/api/admin/academy-applications' : '/api/admin/enquiries';
        const data = await apiFetch(endpoint);
        if (!active) return;
        if (activeTab === 'academy') setAcademyApplications(Array.isArray(data) ? data : []);
        else setEnquiries(Array.isArray(data) ? data : []);
      } catch (error) {
        if (active) showNotification(error.message || 'Unable to load lead records.');
      } finally {
        if (active) setLeadLoading(false);
      }
    };
    loadLeadRecords();
    return () => { active = false; };
  }, [activeTab]);

  const reviewDoctor = async (id, status) => {
    try {
      await apiFetch('/api/admin/doctor-verifications/' + id + '/review', {
        method: 'POST', body: JSON.stringify({ status }),
      });
      setDoctorRequests((items) => items.map((item) => item.id === id ? { ...item, status } : item));
      showNotification('Doctor verification ' + status.toLowerCase() + '.');
    } catch (error) { showNotification(error.message || 'Review failed.'); }
  };

  const saveDefaultCommissionRate = async () => {
    const ratePercent = Number(defaultCommissionRate);
    if (!Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 100) {
      showNotification('Enter a default commission percentage between 0 and 100.');
      return;
    }
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ commissionRateBps: Math.round(ratePercent * 100) }),
      });
      showNotification('Default commission rate saved.');
    } catch (error) { showNotification(error.message || 'Unable to save commission rate.'); }
  };

  const reviewPartner = async (id, status) => {
    const rateInput = String(partnerRateInputs[id] || '').trim();
    const ratePercent = Number(rateInput);
    if (status === 'APPROVED' && rateInput !== '' && (!Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 100)) {
      showNotification('Enter a commission percentage between 0 and 100, or leave blank to use the default rate.');
      return;
    }
    try {
      await apiFetch('/api/admin/channel-partners/applications/' + id + '/review', {
        method: 'POST',
        body: JSON.stringify({
          status,
          ...(status === 'APPROVED' && rateInput !== '' ? { commissionRateBps: Math.round(ratePercent * 100) } : {}),
        }),
      });
      const data = await apiFetch('/api/admin/channel-partners/applications');
      setPartnerApplications(Array.isArray(data) ? data : []);
      showNotification('Channel partner application ' + status.toLowerCase() + '.');
    } catch (error) { showNotification(error.message || 'Review failed.'); }
  };

  const handleQuoteStatusChange = async (quoteId, status) => {
    try {
      await updateQuoteStatus(quoteId, status);
      showNotification('Quote request status updated to ' + status + '.');
    } catch (error) {
      showNotification(error.message || 'Quote request update failed.');
    }
  };

  const handleAcademyStatusChange = async (applicationId, status) => {
    try {
      const updated = await apiFetch('/api/admin/academy-applications/' + applicationId + '/status', {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setAcademyApplications((items) => items.map((item) => item.id === applicationId ? { ...item, ...updated } : item));
      showNotification('Academy application marked ' + status.toLowerCase() + '.');
    } catch (error) {
      showNotification(error.message || 'Academy application update failed.');
    }
  };

  const handleEnquiryStatusChange = async (enquiryId, status) => {
    try {
      const updated = await apiFetch('/api/admin/enquiries/' + enquiryId + '/status', {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setEnquiries((items) => items.map((item) => item.id === enquiryId ? { ...item, ...updated } : item));
      showNotification('Enquiry marked ' + status.toLowerCase() + '.');
    } catch (error) {
      showNotification(error.message || 'Enquiry update failed.');
    }
  };

  const handleCustomerStatusChange = async (customer, nextStatus) => {
    try {
      await updateCustomerStatus(customer.id, nextStatus);
      showNotification('Account for ' + formatPersonName(customer.name) + ' is now ' + nextStatus.toLowerCase() + '.');
    } catch (error) {
      showNotification(error.message || 'Customer account status update failed.');
    }
  };

  const issueOrderRefund = async (order) => {
    const remainingPaise = Math.max(0, Math.round(Number(order.total || 0) * 100) - Number(order.refundedPaise || 0));
    if (remainingPaise <= 0) {
      showNotification('This order has no remaining refundable balance.');
      return;
    }
    const reason = window.prompt('Reason for the refund:');
    if (!reason?.trim()) return;
    const amountInput = window.prompt(
      'Refund amount in INR. Leave blank to refund the remaining ₹' + (remainingPaise / 100).toLocaleString('en-IN') + '.',
      (remainingPaise / 100).toFixed(2)
    );
    if (amountInput === null) return;
    const amountPaise = amountInput.trim() === '' ? undefined : Math.round(Number(amountInput) * 100);
    if (amountPaise !== undefined && (!Number.isFinite(amountPaise) || amountPaise <= 0 || amountPaise > remainingPaise)) {
      showNotification('Enter a valid refund amount within the remaining balance.');
      return;
    }
    try {
      const result = await apiFetch('/api/payments/refunds', {
        method: 'POST',
        body: JSON.stringify({ orderId: order.rawId, ...(amountPaise ? { amountPaise } : {}), reason: reason.trim() }),
      });
      await refreshOrders?.();
      showNotification('Refund request ' + result.status.toLowerCase() + ' for ' + order.id + '.');
    } catch (error) {
      showNotification(error.message || 'Refund request failed.');
    }
  };

  const handleOrderStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      showNotification('Order status updated to ' + status + '.');
    } catch (error) {
      showNotification(error.message || 'Order status update failed.');
    }
  };

  const savePartnerPins = async (partnerId) => {
    const pinCodes = (partnerPinInputs[partnerId] || '').split(/[,\n]/).map((pin) => pin.trim()).filter(Boolean);
    try {
      const result = await apiFetch('/api/admin/channel-partners/' + partnerId + '/territories', {
        method: 'PUT', body: JSON.stringify({ pinCodes }),
      });
      showNotification(result.count + ' PIN codes assigned.');
    } catch (error) { showNotification(error.message || 'PIN allocation failed.'); }
  };

  const updateCommissionStatus = async (commissionId, status) => {
    let note;
    if (status === 'PAID') {
      note = window.prompt('Enter the bank transfer / payout reference before marking this commission as paid:');
      if (note === null) return;
      if (!note.trim()) {
        showNotification('A payout reference is required before marking a commission paid.');
        return;
      }
    } else if (status === 'REVERSED') {
      if (!window.confirm('Reverse this commission? This action cannot be used to undo a recorded payout.')) return;
      note = window.prompt('Reason for reversing this commission:');
      if (note === null) return;
      if (!note.trim()) {
        showNotification('Enter a reason for the commission reversal.');
        return;
      }
    }
    try {
      const updated = await apiFetch('/api/admin/channel-partners/commissions/' + commissionId + '/status', {
        method: 'POST',
        body: JSON.stringify({ status, ...(note ? { note: note.trim() } : {}) }),
      });
      setCommissionRecords((items) => items.map((item) => item.id === commissionId ? { ...item, ...updated } : item));
      showNotification('Commission marked ' + status.toLowerCase() + '.');
    } catch (error) {
      showNotification(error.message || 'Unable to update commission.');
    }
  };

  const downloadDoctorDocument = async (documentId) => {
    try {
      const result = await apiFetch('/api/admin/doctor-verification-documents/' + documentId + '/download');
      window.open(result.url, '_blank', 'noopener,noreferrer');
    } catch (error) { showNotification(error.message || 'Document download failed.'); }
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Search & Filter State
  const [productSearch, setProductSearch] = useState('');
  const [productAudience, setProductAudience] = useState('ALL');
  const [productBrand, setProductBrand] = useState('ALL');
  const [editingBrand, setEditingBrand] = useState(null);
  const [showAddBrand, setShowAddBrand] = useState(false);
  const [newBrandData, setNewBrandData] = useState({ name: '', tagline: '', audience: 'PROFESSIONAL', primaryColor: '#111111', accentColor: '#D90429', logoText: '', logoUrl: '', wordmarkSubtext: '', sortOrder: 100 });
  const [orderSearch, setOrderSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');

  // Editing Product states
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // New product form state
  const [newProdData, setNewProdData] = useState({
    name: '',
    brandId: 'brand-fulcrum',
    category: 'FACIAL SERUM',
    newCategory: '',
    price: 1500,
    size: '50 ml',
    description: '',
    stock: 0,
    audience: 'PERSONAL',
    imageUrl: '/images/products/caffeine-hero.jpg',
    packagingUrl: '/images/products/caffeine-pack.jpg',
    ingredientsUrl: '/images/products/caffeine-ing.jpg'
  });

  // Editing Hero Slide state
  const [editingSlideId, setEditingSlideId] = useState(null);
  const [editSlideData, setEditSlideData] = useState({
    eyebrow: '',
    title: '',
    description: '',
    primaryBtn: '',
    secondaryBtn: ''
  });

  // Product photos & videos manager state
  const [imgManageProdId, setImgManageProdId] = useState(null);
  const [manageImages, setManageImages] = useState({ files: [], imageUrl: '' });
  const [mediaProgress, setMediaProgress] = useState({});
  const [mediaBusy, setMediaBusy] = useState(false);

  const showNotification = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const brandNameOf = (prod) => prod.brandName || prod.brand
    || (brands || []).find((b) => b.id === prod.brandId)?.name || '—';
  const brandsForAudience = (audience) => (brands || [])
    .filter((b) => b.isActive !== false && (b.audience === audience || b.audience === 'BOTH'))
    .slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  const categoriesForBrand = (brandId) => (categories || [])
    .filter((c) => c.isActive !== false && (!brandId || c.brandId === brandId))
    .slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const handleAddBrand = async (e) => {
    e.preventDefault();
    try {
      await addBrand({ ...newBrandData, logoText: newBrandData.logoText || newBrandData.name });
      setShowAddBrand(false);
      setNewBrandData({ name: '', tagline: '', audience: 'PROFESSIONAL', primaryColor: '#111111', accentColor: '#D90429', logoText: '', logoUrl: '', wordmarkSubtext: '', sortOrder: 100 });
      showNotification('Brand created. Now add products under it from Skincare Products.');
    } catch (error) { showNotification(error.message || 'Unable to create this brand.'); }
  };
  const handleSaveBrandEdit = async (e) => {
    e.preventDefault();
    try {
      await updateBrand(editingBrand.id, {
        name: editingBrand.name,
        tagline: editingBrand.tagline || '',
        audience: editingBrand.audience || 'BOTH',
        primaryColor: editingBrand.theme?.primary || '#111111',
        accentColor: editingBrand.theme?.accent || '#D90429',
        logoText: editingBrand.logoText || editingBrand.name,
        logoUrl: editingBrand.logoUrl || '',
        wordmarkSubtext: editingBrand.wordmark?.subtext || '',
        sortOrder: Number(editingBrand.sortOrder ?? 100),
        isActive: editingBrand.isActive !== false,
      });
      setEditingBrand(null);
      showNotification('Brand updated.');
    } catch (error) { showNotification(error.message || 'Unable to save brand changes.'); }
  };

  // Add Product Submit
  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await addProduct({
        ...newProdData,
        category: newProdData.newCategory?.trim() || newProdData.category,
        slug: newProdData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        stock: Number(newProdData.stock || 0),
      });
      setShowAddModal(false);
      setNewProdData({
        name: '',
        brandId: 'brand-fulcrum',
        category: 'FACIAL SERUM',
        newCategory: '',
        price: 1500,
        size: '50 ml',
        description: '',
        stock: 0,
        audience: 'PERSONAL',
        imageUrl: '/images/products/caffeine-hero.jpg',
        packagingUrl: '/images/products/caffeine-pack.jpg',
        ingredientsUrl: '/images/products/caffeine-ing.jpg'
      });
      showNotification('Product created successfully.');
    } catch (error) {
      showNotification(error.message || 'Unable to create this product.');
    }
  };

  // Edit Product Save
  const handleSaveProductEdit = async (e) => {
    e.preventDefault();
    try {
      await updateProduct({ ...editingProduct, category: editingProduct.newCategory?.trim() || editingProduct.category });
      setEditingProduct(null);
      showNotification('Product details updated successfully.');
    } catch (error) {
      showNotification(error.message || 'Unable to save product changes.');
    }
  };

  // Edit Slide Save
  const handleSaveSlideEdit = (id) => {
    updateHeroSlide({
      id,
      ...editSlideData
    });
    setEditingSlideId(null);
    showNotification('Homepage hero slide content updated!');
  };

  // Product photos & videos manager
  const managedProduct = products.find((prod) => prod.id === imgManageProdId) || null;
  const managedMedia = managedProduct?.images?.length
    ? managedProduct.images
    : (managedProduct?.galleryImages || []).filter((m) => m.url);

  const handleSaveProductImages = async (e) => {
    e.preventDefault();
    if (!imgManageProdId || (!manageImages.files?.length && !manageImages.imageUrl?.trim())) {
      showNotification('Choose at least one photo or video, or paste a media URL.');
      return;
    }
    setMediaBusy(true);
    setMediaProgress({});
    try {
      await uploadProductImages(
        imgManageProdId,
        manageImages.files,
        manageImages.imageUrl?.trim() || '',
        (index, pct) => setMediaProgress((prev) => ({ ...prev, [index]: pct })),
      );
      setManageImages({ files: [], imageUrl: '' });
      setMediaProgress({});
      showNotification('Photos and videos added. Existing media was kept.');
    } catch (error) {
      showNotification(error.message || 'Unable to upload. Please try again.');
    } finally {
      setMediaBusy(false);
    }
  };

  const handleRemoveProductMedia = async (media) => {
    const kind = isVideoMedia(media) ? 'video' : 'photo';
    if (!window.confirm(`Remove this ${kind} from the product?`)) return;
    setMediaBusy(true);
    try {
      await removeProductMedia(imgManageProdId, media.id);
      showNotification(`Removed the ${kind}.`);
    } catch (error) {
      showNotification(error.message || 'Unable to remove. Please try again.');
    } finally {
      setMediaBusy(false);
    }
  };

  const handleMakeMainMedia = async (media) => {
    const order = [media.id, ...managedMedia.filter((m) => m.id !== media.id).map((m) => m.id)];
    setMediaBusy(true);
    try {
      await reorderProductMedia(imgManageProdId, order);
      showNotification('Main photo updated.');
    } catch (error) {
      showNotification(error.message || 'Unable to update. Please try again.');
    } finally {
      setMediaBusy(false);
    }
  };

  // Total metrics calculations
  const totalRevenue = orders.reduce((sum, ord) => sum + ord.total, 0);
  const lowStockCount = products.filter(p => !p.inStock || p.stock < 5).length;

  return (
    <div className="admin-dashboard-wrapper">
      {/* Top Admin Navigation Header */}
      <header className="admin-header">
        <div className="container admin-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button className="admin-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={24} color="#FFFFFF" /> : <Menu size={24} color="#FFFFFF" />}
            </button>
            <div className="admin-logo-box">
              <ShieldCheck size={24} color="#F36F21" />
              <h3>FULCRUM EXECUTIVE COMMAND CENTER</h3>
            </div>
          </div>
          <button onClick={() => { signOut(); setActivePage('home'); }} className="btn btn-outline-white btn-pill" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.825rem' }}>
            <LogOut size={14} /> Exit Admin View
          </button>
        </div>
      </header>

      {/* Dynamic Alert Banner */}
      {successMsg && (
        <div className="admin-notification-toast">
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      <div className="container" style={{ marginTop: '2rem' }}>
        <div className="admin-dashboard-layout">
          
          {/* LEFT SIDEBAR NAVIGATION */}
          {mobileMenuOpen && <div className="sidebar-backdrop" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />}
          <aside className={`admin-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
            <div className="admin-profile-box">
              <div className="admin-avatar-circle">
                <ShieldCheck size={26} color="#F36F21" />
              </div>
              <div className="admin-avatar-text">
                <h4>System Administrator</h4>
                <span className="admin-role-tag">FULL ACCESS</span>
              </div>
            </div>

            <nav className="admin-sidebar-menu">
              <button
                className={`admin-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => { setActiveTab('overview'); setMobileMenuOpen(false); }}
              >
                <TrendingUp size={18} /> Overview & Analytics
              </button>

              <button
                className={`admin-nav-btn ${activeTab === 'products' ? 'active' : ''}`}
                onClick={() => { setActiveTab('products'); setMobileMenuOpen(false); }}
              >
                <Package size={18} /> Skincare Products ({products.length})
              </button>

              <button
                className={`admin-nav-btn ${activeTab === 'brands' ? 'active' : ''}`}
                onClick={() => { setActiveTab('brands'); setMobileMenuOpen(false); }}
              >
                <Sparkles size={18} /> Brands ({(brands || []).filter((b) => b.isActive !== false).length})
              </button>

              <button
                className={`admin-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => { setActiveTab('orders'); setMobileMenuOpen(false); }}
              >
                <ShoppingBag size={18} /> Orders Management ({orders.length})
              </button>

              <button
                className={`admin-nav-btn ${activeTab === 'customers' ? 'active' : ''}`}
                onClick={() => { setActiveTab('customers'); setMobileMenuOpen(false); }}
              >
                <Users size={18} /> Customer Accounts ({customers.length})
              </button>

              <button
                className={`admin-nav-btn ${activeTab === 'quotes' ? 'active' : ''}`}
                onClick={() => { setActiveTab('quotes'); setMobileMenuOpen(false); }}
              >
                <FileText size={18} /> B2B Quote Leads ({quotes.length})
              </button>
              <button
                className={`admin-nav-btn ${activeTab === 'enquiries' ? 'active' : ''}`}
                onClick={() => { setActiveTab('enquiries'); setMobileMenuOpen(false); }}
              >
                <FileText size={18} /> Contact & Consulting Enquiries
              </button>

              <button
                className={`admin-nav-btn ${activeTab === 'tech' ? 'active' : ''}`}
                onClick={() => { setActiveTab('tech'); setMobileMenuOpen(false); }}
              >
                <Cpu size={18} /> Medical Devices ({technologies.length})
              </button>

              <button
                className={`admin-nav-btn ${activeTab === 'hero-content' ? 'active' : ''}`}
                onClick={() => { setActiveTab('hero-content'); setMobileMenuOpen(false); }}
              >
                <Globe size={18} /> Website Hero CMS
              </button>

              <button
                className={`admin-nav-btn ${activeTab === 'academy' ? 'active' : ''}`}
                onClick={() => { setActiveTab('academy'); setMobileMenuOpen(false); }}
              >
                <GraduationCap size={18} /> FAAASt Academy
              </button>

              <button className={`admin-nav-btn ${activeTab === 'doctors' ? 'active' : ''}`} onClick={() => { setActiveTab('doctors'); setMobileMenuOpen(false); }}>
                <ShieldCheck size={18} /> Doctor Verification
              </button>
              <button className={`admin-nav-btn ${activeTab === 'partners' ? 'active' : ''}`} onClick={() => { setActiveTab('partners'); setMobileMenuOpen(false); }}>
                <Users size={18} /> Channel Partners
              </button>
              <button className={`admin-nav-btn ${activeTab === 'commissions' ? 'active' : ''}`} onClick={() => { setActiveTab('commissions'); setMobileMenuOpen(false); }}>
                <TrendingUp size={18} /> Partner Commissions
              </button>

              <div className="admin-sidebar-divider" />

              <button
                className="admin-nav-btn logout-btn"
                onClick={() => {
                  signOut();
                  setActivePage('home');
                }}
              >
                <LogOut size={18} /> Admin Sign Out
              </button>
            </nav>
          </aside>

          {/* MAIN WORKSPACE PANEL */}
          <main className="admin-dashboard-content">
            
            {/* TAB 1: OVERVIEW & ANALYTICS */}
            {activeTab === 'overview' && (
              <div className="tab-pane">
                <div style={{ marginBottom: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0B4DA2', margin: 0 }}>Admin Dashboard Overview</h2>
                  <p style={{ color: '#64748B', fontSize: '0.9rem', marginTop: '0.2rem' }}>Manage your Fulcrum Cosmotech platform, products, customers and website content.</p>
                </div>

                {/* Analytical Card Grid */}
                <div className="admin-kpi-grid">
                  {statsLoading ? (
                    <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', color: '#0B4DA2', gap: '0.75rem', fontWeight: 700 }}>
                      <RefreshCw size={20} style={{ animation: 'spin 1.2s linear infinite' }} /> Loading backend statistics...
                    </div>
                  ) : statsError ? (
                    <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem', backgroundColor: '#FEF2F2', borderRadius: '16px', border: '1px solid #FCA5A5', color: '#DC2626', gap: '0.75rem', fontWeight: 700 }}>
                      <AlertTriangle size={20} /> {statsError}
                      <button onClick={async () => {
                        try {
                          setStatsLoading(true);
                          setStatsError(null);
                          const data = await apiFetch('/api/admin/stats');
                          setStats(data);
                        } catch (err) {
                          setStatsError(err.message || 'Failed to load platform analytics.');
                        } finally {
                          setStatsLoading(false);
                        }
                      }} style={{ background: 'none', border: 'none', color: '#B91C1C', textDecoration: 'underline', fontWeight: 800, cursor: 'pointer', marginLeft: '0.5rem' }}>Retry</button>
                    </div>
                  ) : (
                    <>
                      <div className="admin-kpi-card">
                        <span className="kpi-label">TOTAL REVENUE</span>
                        <span className="kpi-value">₹ {stats?.totalRevenue ? Number(stats.totalRevenue).toLocaleString('en-IN') : '0.00'}</span>
                        <span className="kpi-subtext orange">Backend Database State</span>
                      </div>

                      <div className="admin-kpi-card">
                        <span className="kpi-label">SKINCARE PRODUCTS</span>
                        <span className="kpi-value">{stats?.totalProducts || 0} Products</span>
                        <span className="kpi-subtext blue">Real-time Service Data</span>
                      </div>

                      <div className="admin-kpi-card">
                        <span className="kpi-label">TOTAL CLINIC ORDERS</span>
                        <span className="kpi-value">{stats?.totalOrders || 0} Placed</span>
                        <span className="kpi-subtext orange">{stats?.pendingOrders || 0} Pending Dispatch</span>
                      </div>

                      <div className="admin-kpi-card">
                        <span className="kpi-label">REGISTERED PRACTITIONERS</span>
                        <span className="kpi-value">{stats?.totalCustomers || 0} Clinics</span>
                        <span className="kpi-subtext green">Authenticated B2B Customers</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Revenue Analytical SVG Bar Chart */}
                <div className="admin-section-card" style={{ marginTop: '1.5rem' }}>
                  <h3>Weekly Revenue Analytics</h3>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '180px', padding: '1rem 2rem', backgroundColor: '#F8FAFC', borderRadius: '12px', marginTop: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40px' }}>
                      <div style={{ height: '70px', width: '20px', backgroundColor: '#0B4DA2', borderRadius: '4px 4px 0 0' }}></div>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: '#64748B', fontWeight: 700 }}>Wk 1</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40px' }}>
                      <div style={{ height: '110px', width: '20px', backgroundColor: '#F36F21', borderRadius: '4px 4px 0 0' }}></div>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: '#64748B', fontWeight: 700 }}>Wk 2</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40px' }}>
                      <div style={{ height: '140px', width: '20px', backgroundColor: '#0B4DA2', borderRadius: '4px 4px 0 0' }}></div>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: '#64748B', fontWeight: 700 }}>Wk 3</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40px' }}>
                      <div style={{ height: '90px', width: '20px', backgroundColor: '#0B4DA2', borderRadius: '4px 4px 0 0' }}></div>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: '#64748B', fontWeight: 700 }}>Wk 4</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '40px' }}>
                      <div style={{ height: '160px', width: '20px', backgroundColor: '#F36F21', borderRadius: '4px 4px 0 0' }}></div>
                      <span style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: '#64748B', fontWeight: 700 }}>Current</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: BRANDS (Brand -> Series/Category -> Products) */}
            {activeTab === 'brands' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <div className="card-header-row" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <h3>Brands</h3>
                      <p style={{ fontSize: '0.825rem', color: '#64748B', margin: 0 }}>
                        Catalogue structure: Brand → Series/Category → Products. Add a brand here, then add products under it.
                      </p>
                    </div>
                    <button onClick={() => setShowAddBrand(true)} className="btn btn-orange btn-pill" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <PlusCircle size={16} /> Add Brand
                    </button>
                  </div>

                  <div style={{ display: 'grid', gap: '0.85rem', marginTop: '1.25rem' }}>
                    {(brands || []).slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)).map((brand) => {
                      const count = products.filter((prod) => prod.brandId === brand.id).length;
                      const series = categoriesForBrand(brand.id).map((c) => c.name).join(' · ');
                      return (
                        <div key={brand.id} style={{
                          border: '1px solid #E2E8F0', borderTop: `4px solid ${brand.theme?.accent || '#111111'}`,
                          borderRadius: 12, padding: '1rem', background: brand.isActive === false ? '#F8FAFC' : '#ffffff',
                          opacity: brand.isActive === false ? 0.65 : 1,
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <strong style={{ fontSize: '1.05rem', color: brand.theme?.primary || '#111111' }}>{brand.name}</strong>
                                <span className="cat-badge">{brand.audience === 'PROFESSIONAL' ? 'Professional' : brand.audience === 'PERSONAL' ? 'Personal' : 'Both'}</span>
                                {brand.isActive === false && <span className="cat-badge">Inactive</span>}
                                <span aria-hidden="true" style={{ display: 'inline-flex', gap: 4 }}>
                                  <span style={{ width: 16, height: 16, borderRadius: 4, background: brand.theme?.primary || '#111111', border: '1px solid #E2E8F0' }} />
                                  <span style={{ width: 16, height: 16, borderRadius: 4, background: brand.theme?.accent || '#D90429', border: '1px solid #E2E8F0' }} />
                                </span>
                              </div>
                              {brand.tagline && <div style={{ color: '#475569', fontSize: '0.875rem', marginTop: 4 }}>{brand.tagline}</div>}
                              <div style={{ color: '#64748B', fontSize: '0.8rem', marginTop: 4 }}>
                                {count} product{count === 1 ? '' : 's'}{series ? ` · Series: ${series}` : ' · No series yet'}
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button onClick={() => setEditingBrand(JSON.parse(JSON.stringify(brand)))} className="admin-action-icon-btn edit" title="Edit brand">
                                <Edit2 size={14} />
                              </button>
                              {brand.isActive === false ? (
                                <button
                                  onClick={() => updateBrand(brand.id, { name: brand.name, audience: brand.audience, tagline: brand.tagline || '', primaryColor: brand.theme?.primary, accentColor: brand.theme?.accent, logoText: brand.logoText, logoUrl: brand.logoUrl || '', wordmarkSubtext: brand.wordmark?.subtext || '', sortOrder: brand.sortOrder, isActive: true }).then(() => showNotification('Brand reactivated.')).catch((error) => showNotification(error.message || 'Brand update failed.'))}
                                  className="admin-action-icon-btn" title="Reactivate brand"
                                >
                                  <Check size={14} />
                                </button>
                              ) : (
                                <button
                                  onClick={() => { if (window.confirm('Deactivate this brand? Its products stay in the catalogue.')) deactivateBrand(brand.id).then(() => showNotification('Brand deactivated.')).catch((error) => showNotification(error.message || 'Brand update failed.')); }}
                                  className="admin-action-icon-btn delete" title="Deactivate brand"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SKINCARE PRODUCTS MANAGEMENT */}
            {activeTab === 'products' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <div className="card-header-row" style={{ flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <h3>Skincare Products Management</h3>
                      <p style={{ fontSize: '0.825rem', color: '#64748B', margin: 0 }}>Add, edit details, adjust B2B prices, and configure galleries.</p>
                    </div>
                    <button onClick={() => setShowAddModal(true)} className="btn btn-orange btn-pill" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <PlusCircle size={16} /> Add Skincare Product
                    </button>
                  </div>

                  {/* Search bar */}
                  <div style={{ position: 'relative', marginTop: '1.25rem', marginBottom: '1.25rem' }}>
                    <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                    <input
                      type="text"
                      placeholder="Search skincare items by name or category..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      style={{ width: '100%', padding: '0.7rem 1rem 0.7rem 2.5rem', border: '1px solid #CBD5E1', borderRadius: '10px', fontSize: '0.9rem' }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    {[['ALL', `All (${products.length})`], ['PERSONAL', 'Personal'], ['PROFESSIONAL', 'Professional']].map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setProductAudience(value)}
                        style={{
                          minHeight: 40, padding: '0.45rem 1rem', borderRadius: 999, cursor: 'pointer',
                          fontWeight: 700, fontSize: '0.85rem',
                          border: productAudience === value ? '1px solid #111111' : '1px solid #CBD5E1',
                          background: productAudience === value ? '#111111' : '#ffffff',
                          color: productAudience === value ? '#ffffff' : '#334155',
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div style={{ marginBottom: '1rem', maxWidth: 340 }}>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: 4 }}>Brand</label>
                    <select
                      value={productBrand}
                      onChange={(e) => setProductBrand(e.target.value)}
                      style={{ width: '100%', minHeight: 44, padding: '0.6rem 0.8rem', border: '1px solid #CBD5E1', borderRadius: '10px', fontSize: '0.9rem', background: '#ffffff' }}
                    >
                      <option value="ALL">All Brands</option>
                      {(brands || []).map((brand) => (
                        <option key={brand.id} value={brand.id}>{brand.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="table-responsive">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Thumbnail</th>
                          <th>Product Name</th>
                          <th>Brand</th>
                          <th>Category</th>
                          <th>Price (INR)</th>
                          <th>Audience</th>
                          <th>Size</th>
                          <th>Stock Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products
                          .filter(p => productAudience === 'ALL' || (p.audience || 'PERSONAL') === productAudience)
                          .filter(p => productBrand === 'ALL' || p.brandId === productBrand)
                          .filter(p => (p.name + ' ' + (p.category || '') + ' ' + brandNameOf(p)).toLowerCase().includes(productSearch.toLowerCase()))
                          .map((prod) => (
                            <tr key={prod.id}>
                              <td>
                                <img src={prod.imageUrl} alt={prod.name} style={{ width: '42px', height: '42px', objectFit: 'contain', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px' }} />
                              </td>
                              <td className="font-bold text-blue">{prod.name}</td>
                              <td><span className="cat-badge">{brandNameOf(prod)}</span></td>
                              <td><span className="cat-badge">{prod.category}</span></td>
                              <td className="font-bold">₹ {prod.price ? prod.price.toLocaleString('en-IN') : '1,500'}</td>
                              <td><span className="cat-badge">{prod.audience === 'PROFESSIONAL' ? 'Professional' : 'Personal'}</span></td>
                              <td>{prod.size}</td>
                              <td>
                                <button
                                  onClick={() => updateProduct({ ...prod, stock: prod.inStock ? 0 : 1, inStock: !prod.inStock }).catch((error) => showNotification(error.message || 'Stock update failed.'))}
                                  className={`stock-toggler-btn ${prod.inStock ? 'in-stock' : 'out-stock'}`}
                                >
                                  {prod.inStock ? 'In Stock' : 'Out of Stock'}
                                </button>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button onClick={() => setEditingProduct(prod)} className="admin-action-icon-btn edit" title="Edit details">
                                    <Edit2 size={14} />
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setImgManageProdId(prod.id);
                                      setManageImages({ files: [], imageUrl: '' }); setMediaProgress({});
                                    }} 
                                    className="admin-action-icon-btn img" 
                                    title="Manage photos and videos"
                                  >
                                    <Image size={14} />
                                  </button>
                                  <button onClick={() => { if (window.confirm('Delete this product?')) deleteProduct(prod.id).then(() => showNotification('Product deactivated.')).catch((error) => showNotification(error.message || 'Product update failed.')); }} className="admin-action-icon-btn delete" title="Delete product">
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: ORDERS MANAGEMENT */}
            {activeTab === 'orders' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>Clinic Orders Management</h3>
                  
                  <div style={{ position: 'relative', marginTop: '1rem', marginBottom: '1.25rem' }}>
                    <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                    <input
                      type="text"
                      placeholder="Search orders by customer name or Order ID..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      style={{ width: '100%', padding: '0.7rem 1rem 0.7rem 2.5rem', border: '1px solid #CBD5E1', borderRadius: '10px', fontSize: '0.9rem' }}
                    />
                  </div>

                  <div className="table-responsive">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer Clinic</th>
                          <th>Order Date</th>
                          <th>Order Total</th>
                          <th>Status</th>
                          <th>Payment</th>
                          <th>Modify Status</th>
                          <th>Refund</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders
                          .filter(o => o.customer.toLowerCase().includes(orderSearch.toLowerCase()) || o.id.toLowerCase().includes(orderSearch.toLowerCase()))
                          .map((ord) => (
                            <tr key={ord.id}>
                              <td className="font-bold text-blue">{ord.id}</td>
                              <td>
                                <div><strong>{formatPersonName(ord.customer)}</strong></div>
                                <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{ord.email}</span>
                              </td>
                              <td>{ord.date}</td>
                              <td className="font-bold">₹ {ord.total.toLocaleString('en-IN')}</td>
                              <td>
                                <span className={`status-pill ${ord.status.toLowerCase()}`}>
                                  {ord.status}
                                </span>
                              </td>
                              <td>
                                <span className={`status-pill ${(ord.paymentStatus || 'PENDING').toLowerCase()}`}>
                                  {ord.paymentStatus || 'PENDING'}
                                </span>
                                {ord.refundedPaise > 0 && <div style={{ fontSize: 11, color: '#64748B' }}>Refunded ₹ {(ord.refundedPaise / 100).toLocaleString('en-IN')}</div>}
                              </td>
                              <td>
                                <select
                                  value={ord.status}
                                  onChange={(e) => handleOrderStatusChange(ord.id, e.target.value)}
                                  style={{ padding: '0.35rem 0.5rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.825rem' }}
                                >
                                  <option value="PENDING_PAYMENT">PENDING PAYMENT</option>
                                  <option value="PLACED">PLACED</option>
                                  <option value="CONFIRMED">CONFIRMED</option>
                                  <option value="PROCESSING">PROCESSING</option>
                                  <option value="SHIPPED">SHIPPED</option>
                                  <option value="DELIVERED">DELIVERED</option>
                                  <option value="CANCELLED">CANCELLED</option>
                                </select>
                              </td>
                              <td>
                                {(ord.paymentStatus === 'PAID' || ord.paymentStatus === 'PARTIALLY_REFUNDED') ? (
                                  <button className="btn btn-outline-blue btn-pill" onClick={() => issueOrderRefund(ord)}>Refund</button>
                                ) : ord.paymentStatus === 'REFUNDED' ? 'Fully refunded' : '—'}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: CUSTOMER ACCOUNTS */}
            {activeTab === 'customers' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>Clinic B2B Accounts</h3>
                  
                  <div style={{ position: 'relative', marginTop: '1rem', marginBottom: '1.25rem' }}>
                    <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                    <input
                      type="text"
                      placeholder="Search accounts by practitioner name or clinic..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      style={{ width: '100%', padding: '0.7rem 1rem 0.7rem 2.5rem', border: '1px solid #CBD5E1', borderRadius: '10px', fontSize: '0.9rem' }}
                    />
                  </div>

                  <div className="table-responsive">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Practitioner</th>
                          <th>Clinic name</th>
                          <th>Contact Phone</th>
                          <th>Account Created</th>
                          <th>Status</th>
                          <th>Account Access</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customers
                          .filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()) || (c.clinicName || '').toLowerCase().includes(customerSearch.toLowerCase()) || (c.email || '').toLowerCase().includes(customerSearch.toLowerCase()))
                          .map((cust) => (
                            <tr key={cust.id}>
                              <td className="font-bold text-blue">
                                {formatPersonName(cust.name)}
                                <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 'normal' }}>{cust.email}</div>
                              </td>
                              <td>{cust.clinicName}</td>
                              <td>{cust.phone}</td>
                              <td>{cust.joined}</td>
                              <td>
                                <span className={`status-pill ${cust.status.toLowerCase() === 'active' ? 'delivered' : 'cancelled'}`}>
                                  {cust.status}
                                </span>
                              </td>
                              <td>
                                <button
                                  onClick={() => {
                                    const nextStat = cust.status === 'Active' ? 'Suspended' : 'Active';
                                    handleCustomerStatusChange(cust, nextStat);
                                  }}
                                  className={`stock-toggler-btn ${cust.status === 'Active' ? 'in-stock' : 'out-stock'}`}
                                >
                                  {cust.status === 'Active' ? 'Deactivate Account' : 'Activate Account'}
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: B2B DEVICE LEADS */}
            {activeTab === 'quotes' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>Aesthetic Medical Device Quote Leads</h3>
                  <div className="table-responsive">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Dr. Client</th>
                          <th>Contact Details</th>
                          <th>Requested Device</th>
                          <th>Clinic Details</th>
                          <th>Inquiry Date</th>
                          <th>Action Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {quotes.map((q) => (
                          <tr key={q.id}>
                            <td className="font-bold text-blue">{formatPersonName(q.name)}</td>
                            <td>
                              <div>Email: {q.email}</div>
                              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Phone: {q.phone}</div>
                            </td>
                            <td><strong style={{ color: '#F36F21' }}>{q.requestedDevice}</strong></td>
                            <td>{q.clinic}</td>
                            <td>{q.date}</td>
                            <td>
                              <select
                                value={q.status}
                                onChange={(e) => handleQuoteStatusChange(q.id, e.target.value)}
                                style={{ padding: '0.35rem 0.5rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.825rem' }}
                              >
                                <option value="NEW">New Lead</option>
                                <option value="CONTACTED">Contacted</option>
                                <option value="PROPOSAL_SENT">Proposal Sent</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="CLOSED">Closed</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: MEDICAL DEVICES LIST */}
            {activeTab === 'tech' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>Aesthetic Medical Devices Inventory</h3>
                  <div className="table-responsive">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Device Thumbnail</th>
                          <th>Device Model Name</th>
                          <th>Aesthetic Category</th>
                          <th>Specification Highlight</th>
                        </tr>
                      </thead>
                      <tbody>
                        {technologies.map((t) => (
                          <tr key={t.id}>
                            <td>
                              <img src={t.imageUrl} alt={t.name} style={{ width: '50px', height: '50px', objectFit: 'contain', backgroundColor: '#F8FAFC', borderRadius: '8px' }} />
                            </td>
                            <td className="font-bold text-blue">{t.name}</td>
                            <td><span className="cat-badge" style={{ backgroundColor: '#FFF4EC', color: '#F36F21' }}>{t.category}</span></td>
                            <td>{t.tagline}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: WEBSITE HERO CMS */}
            {activeTab === 'hero-content' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>Homepage Hero CMS Panel</h3>
                  <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.5rem' }}>
                    Edit the texts, eyebrows, headings, and buttons of your homepage hero sliders. Any changes will immediately reflect on the user-facing slider.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {heroSlides.map((slide) => (
                      <div key={slide.id} style={{ border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1.25rem', backgroundColor: '#F8FAFC' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                          <strong style={{ color: '#0B4DA2', fontSize: '1rem' }}>
                            Slide: {slide.id.toUpperCase()}
                          </strong>
                          {editingSlideId === slide.id ? (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button onClick={() => handleSaveSlideEdit(slide.id)} className="btn btn-primary" style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem' }}>
                                Save
                              </button>
                              <button onClick={() => setEditingSlideId(null)} className="btn btn-outline-blue" style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem', backgroundColor: '#FFFFFF' }}>
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => {
                                setEditingSlideId(slide.id);
                                setEditSlideData({
                                  eyebrow: slide.eyebrow,
                                  title: slide.title,
                                  description: slide.description,
                                  primaryBtn: slide.primaryBtn,
                                  secondaryBtn: slide.secondaryBtn
                                });
                              }} 
                              className="btn btn-outline-blue" 
                              style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem', backgroundColor: '#FFFFFF' }}
                            >
                              Edit Slide
                            </button>
                          )}
                        </div>

                        {editingSlideId === slide.id ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div className="form-group">
                              <label>Eyebrow Text</label>
                              <input type="text" value={editSlideData.eyebrow} onChange={(e) => setEditSlideData({ ...editSlideData, eyebrow: e.target.value })} />
                            </div>
                            <div className="form-group">
                              <label>Heading Title</label>
                              <input type="text" value={editSlideData.title} onChange={(e) => setEditSlideData({ ...editSlideData, title: e.target.value })} />
                            </div>
                            <div className="form-group">
                              <label>Description Paragraph</label>
                              <textarea rows={2} value={editSlideData.description} onChange={(e) => setEditSlideData({ ...editSlideData, description: e.target.value })} />
                            </div>
                            <div className="form-row-2">
                              <div className="form-group">
                                <label>Primary Button Text</label>
                                <input type="text" value={editSlideData.primaryBtn} onChange={(e) => setEditSlideData({ ...editSlideData, primaryBtn: e.target.value })} />
                              </div>
                              <div className="form-group">
                                <label>Secondary Button Text</label>
                                <input type="text" value={editSlideData.secondaryBtn} onChange={(e) => setEditSlideData({ ...editSlideData, secondaryBtn: e.target.value })} />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div style={{ fontSize: '0.875rem' }}>
                            <div style={{ marginBottom: '0.4rem' }}><strong>Eyebrow:</strong> {slide.eyebrow}</div>
                            <div style={{ marginBottom: '0.4rem' }}><strong>Heading:</strong> {slide.title}</div>
                            <div style={{ marginBottom: '0.4rem' }}><strong>Description:</strong> {slide.description}</div>
                            <div><strong>Buttons:</strong> "{slide.primaryBtn}" & "{slide.secondaryBtn}"</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 8: FAAAST ACADEMY MANAGEMENT */}
            {activeTab === 'academy' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>FAAASt Academy Applications</h3>
                  <p style={{ fontSize: '0.85rem', color: '#64748B' }}>Review training applications submitted through course registration forms.</p>
                  {leadLoading ? <p>Loading Academy applications...</p> : academyApplications.length === 0 ? <p>No Academy applications found.</p> : (
                    <div className="table-responsive">
                      <table className="admin-table">
                        <thead><tr><th>Applicant</th><th>Course</th><th>Contact</th><th>Qualification</th><th>City</th><th>Submitted</th><th>Status</th></tr></thead>
                        <tbody>
                          {academyApplications.map((item) => (
                            <tr key={item.id}>
                              <td><strong>{formatPersonName(item.fullName)}</strong><div style={{ fontSize: 12, color: '#64748B' }}>{item.email}</div></td>
                              <td>{item.courseTitleSnapshot || item.course?.title || 'Academy course'}</td>
                              <td>{item.phone}</td>
                              <td>{item.qualification}</td>
                              <td>{item.city || '—'}</td>
                              <td>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                              <td>
                                <select value={item.status || 'NEW'} onChange={(event) => handleAcademyStatusChange(item.id, event.target.value)} style={{ padding: '0.35rem 0.5rem', borderRadius: 8, border: '1px solid #CBD5E1' }}>
                                  <option value="NEW">New</option><option value="CONTACTED">Contacted</option><option value="ENROLLED">Enrolled</option><option value="REJECTED">Rejected</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'enquiries' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>Contact & Consulting Enquiries</h3>
                  <p style={{ fontSize: '0.85rem', color: '#64748B' }}>Messages from the Contact and Practice & Clinic Consulting forms.</p>
                  {leadLoading ? <p>Loading enquiries...</p> : enquiries.length === 0 ? <p>No enquiries found.</p> : (
                    <div style={{ display: 'grid', gap: 12 }}>
                      {enquiries.map((item) => (
                        <div key={item.id} style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                            <div>
                              <strong>{formatPersonName(item.fullName)}</strong>
                              <div style={{ fontSize: 12, color: '#64748B' }}>{item.email} · {item.phone}</div>
                              <div style={{ marginTop: 6, color: '#0B4DA2', fontWeight: 700 }}>{item.subject}</div>
                            </div>
                            <div style={{ minWidth: 160 }}>
                              <select value={item.status || 'NEW'} onChange={(event) => handleEnquiryStatusChange(item.id, event.target.value)} style={{ width: '100%', padding: '0.45rem', borderRadius: 8, border: '1px solid #CBD5E1' }}>
                                <option value="NEW">New</option><option value="CONTACTED">Contacted</option><option value="CLOSED">Closed</option>
                              </select>
                              <div style={{ fontSize: 11, color: '#64748B', marginTop: 6 }}>{item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : ''}</div>
                            </div>
                          </div>
                          <p style={{ color: '#475569', whiteSpace: 'pre-wrap', margin: '0.9rem 0 0' }}>{item.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'doctors' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>Medical Professional Verification</h3>
                  <p style={{ color: '#64748B' }}>Review submitted professional details and supporting documents before granting professional product access.</p>
                  {accessLoading ? <p>Loading verification requests...</p> : doctorRequests.length === 0 ? <p>No verification requests found.</p> : doctorRequests.map((request) => (
                    <div key={request.id} style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem', marginTop: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                        <div><strong>{formatPersonName(request.user?.fullName || '') || 'Applicant'}</strong><div>{request.user?.email}</div><div>Licence: {request.licenseNumber}</div><div>Clinic: {request.clinicName}</div></div>
                        <strong>{request.status}</strong>
                      </div>
                      <div style={{ marginTop: 10 }}>
                        {(request.documents || []).map((doc) => (
                          <div key={doc.id} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginTop: 6 }}>
                            <span>{doc.documentType.replaceAll('_', ' ')} · {doc.originalName}</span>
                            <button className="btn btn-outline-blue btn-pill" onClick={() => downloadDoctorDocument(doc.id)}>View document</button>
                          </div>
                        ))}
                        {!request.documents?.length && <p style={{ color: '#B45309' }}>No supporting documents uploaded yet.</p>}
                      </div>
                      {request.status !== 'APPROVED' && (
                        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                          <button className="btn btn-primary btn-pill" disabled={!request.documents?.length} onClick={() => reviewDoctor(request.id, 'APPROVED')}>Approve</button>
                          <button className="btn btn-outline-blue btn-pill" onClick={() => reviewDoctor(request.id, 'REJECTED')}>Reject</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'partners' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>Channel Partner Applications & Territories</h3>
                  <p style={{ color: '#64748B' }}>Review partner applications, approve accounts, and assign multiple six-digit PIN codes.</p>
                  {accessLoading ? <p>Loading partner applications...</p> : partnerApplications.length === 0 ? <p>No partner applications found.</p> : partnerApplications.map((application) => (
                    <div key={application.id} style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem', marginTop: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                        <div><strong>{formatPersonName(application.name || '') || application.businessName}</strong><div>{application.phone}</div>{application.email ? <div>{application.email}</div> : null}<div>{[application.address, application.city, application.state].filter(Boolean).join(', ')}</div></div>
                        <strong>{application.status}</strong>
                      </div>
                      {application.status !== 'APPROVED' && (
                        <div style={{ display: 'grid', gap: 8, marginTop: 12, maxWidth: 360 }}>
                          <label style={{ display: 'grid', gap: 5, color: '#334155', fontWeight: 700 }}>Commission rate (%)
                            <input type="number" min="0" max="100" step="0.01" value={partnerRateInputs[application.id] || ''} onChange={(e) => setPartnerRateInputs((current) => ({ ...current, [application.id]: e.target.value }))} placeholder="Blank = default rate" />
                          </label>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn btn-primary btn-pill" onClick={() => reviewPartner(application.id, 'APPROVED')}>Approve</button>
                            <button className="btn btn-outline-blue btn-pill" onClick={() => reviewPartner(application.id, 'REJECTED')}>Reject</button>
                          </div>
                        </div>
                      )}
                      {application.user?.channelPartner?.id && application.user.channelPartner.status === 'APPROVED' && (
                        <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
                          <label style={{ fontWeight: 700, color: '#334155' }}>Territory PIN codes (comma or new-line separated)</label>
                          <textarea rows={3} value={partnerPinInputs[application.user.channelPartner.id] || ''} onChange={(e) => setPartnerPinInputs((current) => ({ ...current, [application.user.channelPartner.id]: e.target.value }))} placeholder="600001, 600002, 600003" />
                          <button className="btn btn-primary btn-pill" onClick={() => savePartnerPins(application.user.channelPartner.id)}>Save PIN allocations</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'commissions' && (
              <div className="tab-pane">
                <div className="admin-section-card">
                  <h3>Partner Commission Review & Payouts</h3>
                  <p style={{ color: '#64748B' }}>Review pending commissions, approve eligible records, and record a payout reference only after the transfer has been completed.</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end', margin: '1rem 0' }}>
                    <label style={{ display: 'grid', gap: 5, color: '#334155', fontWeight: 700 }}>Default commission rate (%)
                      <input type="number" min="0" max="100" step="0.01" value={defaultCommissionRate} onChange={(e) => setDefaultCommissionRate(e.target.value)} style={{ padding: '0.6rem', borderRadius: 8, border: '1px solid #CBD5E1', width: 160 }} />
                    </label>
                    <button className="btn btn-primary btn-pill" onClick={saveDefaultCommissionRate}>Save default rate</button>
                    <span style={{ color: '#64748B', fontSize: 13 }}>0% = no commission is generated. A partner-specific rate overrides this.</span>
                  </div>
                  {accessLoading ? <p>Loading commissions...</p> : commissionRecords.length === 0 ? <p>No partner commission records found.</p> : (
                    <div className="table-responsive">
                      <table className="admin-table">
                        <thead>
                          <tr><th>Partner</th><th>Order</th><th>Territory PIN</th><th>Rate</th><th>Commission</th><th>Status</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                          {commissionRecords.map((commission) => (
                            <tr key={commission.id}>
                              <td><strong>{formatPersonName(commission.partner?.user?.fullName || '') || 'Partner'}</strong><div style={{ fontSize: 12, color: '#64748B' }}>{commission.partner?.user?.email}</div></td>
                              <td>{commission.order?.orderNumber || commission.orderId}</td>
                              <td>{commission.pinCode}</td>
                              <td>{(commission.rateBps / 100).toFixed(2)}%</td>
                              <td className="font-bold">₹ {(commission.amountPaise / 100).toLocaleString('en-IN')}</td>
                              <td>
                                <span className={`status-pill ${commission.status.toLowerCase()}`}>{commission.status}</span>
                                {commission.status === 'PAID' && (commission.order?.paymentStatus === 'REFUNDED' || commission.order?.paymentStatus === 'PARTIALLY_REFUNDED') && (
                                  <div style={{ color: '#B45309', fontSize: 11, marginTop: 4 }}>Order refunded; payout recovery needs manual handling.</div>
                                )}
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                  {commission.status === 'PENDING' && <button className="btn btn-primary btn-pill" onClick={() => updateCommissionStatus(commission.id, 'APPROVED')}>Approve</button>}
                                  {commission.status === 'APPROVED' && <button className="btn btn-primary btn-pill" onClick={() => updateCommissionStatus(commission.id, 'PAID')}>Mark paid</button>}
                                  {(commission.status === 'PENDING' || commission.status === 'APPROVED') && <button className="btn btn-outline-blue btn-pill" onClick={() => updateCommissionStatus(commission.id, 'REVERSED')}>Reverse</button>}
                                  {commission.status === 'PAID' && <span style={{ color: '#64748B', fontSize: 12 }}>Payout recorded {commission.paidAt ? new Date(commission.paidAt).toLocaleDateString('en-IN') : ''}</span>}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

          </main>

        </div>
      </div>

      {/* MODAL 1: ADD PRODUCT MODAL */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '520px', width: '90%', maxHeight: '92dvh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: '#0B4DA2', fontSize: '1.3rem', fontWeight: 800 }}>Add Skincare Product</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleAddProduct} className="user-form-grid">
              <div className="form-group full-width">
                <label>Product Model Name *</label>
                <input type="text" required value={newProdData.name} onChange={(e) => setNewProdData({ ...newProdData, name: e.target.value })} placeholder="e.g. Fulcrum Radiance Skin Gel" />
              </div>

              <div className="form-group">
                <label>Brand *</label>
                <select
                  value={newProdData.brandId || ''}
                  onChange={(e) => {
                    const brandId = e.target.value;
                    const brand = (brands || []).find((b) => b.id === brandId);
                    const firstCategory = categoriesForBrand(brandId)[0]?.name || newProdData.category;
                    setNewProdData({ ...newProdData, brandId, category: firstCategory, audience: brand && brand.audience !== 'BOTH' ? brand.audience : newProdData.audience });
                  }}
                  style={{ width: '100%', padding: '0.7rem', border: '1px solid #CBD5E1', borderRadius: '8px' }}
                >
                  {brandsForAudience(newProdData.audience || 'PERSONAL').map((brand) => (
                    <option key={brand.id} value={brand.id}>{brand.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Series / Category *</label>
                <select value={newProdData.category} onChange={(e) => setNewProdData({ ...newProdData, category: e.target.value })} style={{ width: '100%', padding: '0.7rem', border: '1px solid #CBD5E1', borderRadius: '8px' }}>
                  {categoriesForBrand(newProdData.brandId).map((cat) => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                  {categoriesForBrand(newProdData.brandId).length === 0 && (
                    <option value={newProdData.category}>{newProdData.category || 'No series yet'}</option>
                  )}
                </select>
              </div>

              <div className="form-group full-width">
                <label>New series / category (optional — creates it under this brand)</label>
                <input type="text" value={newProdData.newCategory || ''} onChange={(e) => setNewProdData({ ...newProdData, newCategory: e.target.value })} placeholder="e.g. PEEL SERIES" />
              </div>

              <div className="form-group">
                <label>Price (INR) *</label>
                <input type="number" required value={newProdData.price} onChange={(e) => setNewProdData({ ...newProdData, price: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Size / Capacity *</label>
                <input type="text" required value={newProdData.size} onChange={(e) => setNewProdData({ ...newProdData, size: e.target.value })} placeholder="e.g. 50ml / 1.69 fl. oz" />
              </div>

              <div className="form-group">
                <label>Available stock quantity *</label>
                <input type="number" min="0" required value={newProdData.stock} onChange={(e) => setNewProdData({ ...newProdData, stock: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Product audience *</label>
                <select value={newProdData.audience} onChange={(e) => { const audience = e.target.value; const brand = brandsForAudience(audience)[0]; setNewProdData({ ...newProdData, audience, brandId: brand?.id || newProdData.brandId, category: categoriesForBrand(brand?.id)[0]?.name || newProdData.category }); }} style={{ width: '100%', padding: '0.7rem', border: '1px solid #CBD5E1', borderRadius: '8px' }}>
                  <option value="PERSONAL">Premium personal skincare</option>
                  <option value="PROFESSIONAL">Professional skincare (doctor-specific)</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>Product Description *</label>
                <textarea rows={3} required value={newProdData.description} onChange={(e) => setNewProdData({ ...newProdData, description: e.target.value })} placeholder="Detail key clinical benefits, pH value, and dermatologist studies..." />
              </div>

              <div className="full-width" style={{ marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary btn-pill" style={{ width: '100%', padding: '0.85rem' }}>
                  Publish Product to Products
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT PRODUCT DETAILS */}
      {editingProduct && (
        <div className="modal-overlay" onClick={() => setEditingProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '520px', width: '90%', maxHeight: '92dvh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, color: '#0B4DA2', fontSize: '1.3rem', fontWeight: 800 }}>Edit Skincare Product</h3>
              <button onClick={() => setEditingProduct(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSaveProductEdit} className="user-form-grid">
              <div className="form-group full-width">
                <label>Product Model Name *</label>
                <input type="text" required value={editingProduct.name} onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Brand *</label>
                <select
                  value={editingProduct.brandId || ''}
                  onChange={(e) => {
                    const brandId = e.target.value;
                    const brand = (brands || []).find((b) => b.id === brandId);
                    const firstCategory = categoriesForBrand(brandId)[0]?.name || editingProduct.category;
                    setEditingProduct({ ...editingProduct, brandId, category: firstCategory, audience: brand && brand.audience !== 'BOTH' ? brand.audience : editingProduct.audience });
                  }}
                  style={{ width: '100%', padding: '0.7rem', border: '1px solid #CBD5E1', borderRadius: '8px' }}
                >
                  {brandsForAudience(editingProduct.audience || 'PERSONAL').map((brand) => (
                    <option key={brand.id} value={brand.id}>{brand.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Series / Category *</label>
                <select value={editingProduct.category} onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })} style={{ width: '100%', padding: '0.7rem', border: '1px solid #CBD5E1', borderRadius: '8px' }}>
                  {categoriesForBrand(editingProduct.brandId).map((cat) => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                  {categoriesForBrand(editingProduct.brandId).length === 0 && (
                    <option value={editingProduct.category}>{editingProduct.category || 'No series yet'}</option>
                  )}
                </select>
              </div>

              <div className="form-group full-width">
                <label>New series / category (optional — creates it under this brand)</label>
                <input type="text" value={editingProduct.newCategory || ''} onChange={(e) => setEditingProduct({ ...editingProduct, newCategory: e.target.value })} placeholder="e.g. PEEL SERIES" />
              </div>

              <div className="form-group">
                <label>B2B Price (INR) *</label>
                <input type="number" required value={editingProduct.price || 1500} onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })} />
              </div>

              <div className="form-group">
                <label>Size / Capacity *</label>
                <input type="text" required value={editingProduct.size} onChange={(e) => setEditingProduct({ ...editingProduct, size: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Available stock quantity *</label>
                <input type="number" min="0" required value={editingProduct.stock ?? 0} onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })} />
              </div>

              <div className="form-group">
                <label>Product audience *</label>
                <select value={editingProduct.audience || 'PERSONAL'} onChange={(e) => { const audience = e.target.value; const brand = brandsForAudience(audience)[0]; setEditingProduct({ ...editingProduct, audience, brandId: brand?.id || editingProduct.brandId, category: categoriesForBrand(brand?.id)[0]?.name || editingProduct.category }); }} style={{ width: '100%', padding: '0.7rem', border: '1px solid #CBD5E1', borderRadius: '8px' }}>
                  <option value="PERSONAL">Premium personal skincare</option>
                  <option value="PROFESSIONAL">Professional skincare (doctor-specific)</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>Product Description *</label>
                <textarea rows={3} required value={editingProduct.description} onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })} />
              </div>

              <div className="full-width" style={{ marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary btn-pill" style={{ width: '100%', padding: '0.85rem' }}>
                  Save Products Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* MODAL: ADD / EDIT BRAND */}
      {(showAddBrand || editingBrand) && (() => {
        const isEdit = Boolean(editingBrand);
        const data = isEdit
          ? {
              name: editingBrand.name || '',
              tagline: editingBrand.tagline || '',
              audience: editingBrand.audience || 'BOTH',
              primaryColor: editingBrand.theme?.primary || '#111111',
              accentColor: editingBrand.theme?.accent || '#D90429',
              logoText: editingBrand.logoText || '',
              logoUrl: editingBrand.logoUrl || '',
              wordmarkSubtext: editingBrand.wordmark?.subtext || '',
              sortOrder: editingBrand.sortOrder ?? 100,
            }
          : newBrandData;
        const setData = (patch) => {
          if (isEdit) {
            setEditingBrand({
              ...editingBrand,
              name: patch.name ?? editingBrand.name,
              tagline: patch.tagline ?? editingBrand.tagline,
              audience: patch.audience ?? editingBrand.audience,
              logoText: patch.logoText ?? editingBrand.logoText,
              logoUrl: patch.logoUrl ?? editingBrand.logoUrl,
              sortOrder: patch.sortOrder ?? editingBrand.sortOrder,
              theme: {
                primary: patch.primaryColor ?? editingBrand.theme?.primary ?? '#111111',
                accent: patch.accentColor ?? editingBrand.theme?.accent ?? '#D90429',
              },
              wordmark: { ...(editingBrand.wordmark || {}), subtext: patch.wordmarkSubtext ?? editingBrand.wordmark?.subtext ?? '' },
            });
          } else {
            setNewBrandData({ ...newBrandData, ...patch });
          }
        };
        const close = () => { setShowAddBrand(false); setEditingBrand(null); };
        return (
          <div className="modal-overlay" onClick={close}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '520px', width: '90%', maxHeight: '92dvh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ margin: 0, color: '#0B4DA2', fontSize: '1.3rem', fontWeight: 800 }}>{isEdit ? 'Edit Brand' : 'Add Brand'}</h3>
                <button onClick={close} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}><X size={20} /></button>
              </div>
              <form onSubmit={isEdit ? handleSaveBrandEdit : handleAddBrand} className="user-form-grid">
                <div className="form-group full-width">
                  <label>Brand Name *</label>
                  <input type="text" required value={data.name} onChange={(e) => setData({ name: e.target.value })} placeholder="e.g. XPRO-DRS" />
                </div>
                <div className="form-group full-width">
                  <label>Tagline</label>
                  <input type="text" value={data.tagline} onChange={(e) => setData({ tagline: e.target.value })} placeholder="e.g. Professional Chemical Formulations" />
                </div>
                <div className="form-group">
                  <label>Audience *</label>
                  <select value={data.audience} onChange={(e) => setData({ audience: e.target.value })} style={{ width: '100%', padding: '0.7rem', border: '1px solid #CBD5E1', borderRadius: '8px' }}>
                    <option value="PROFESSIONAL">Professional</option>
                    <option value="PERSONAL">Personal</option>
                    <option value="BOTH">Both</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Sort Order</label>
                  <input type="number" value={data.sortOrder} onChange={(e) => setData({ sortOrder: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Primary Colour</label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input type="color" value={data.primaryColor} onChange={(e) => setData({ primaryColor: e.target.value })} style={{ width: 48, height: 44, padding: 2, border: '1px solid #CBD5E1', borderRadius: 8 }} />
                    <input type="text" value={data.primaryColor} onChange={(e) => setData({ primaryColor: e.target.value })} style={{ flex: 1, minWidth: 0 }} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Accent Colour</label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input type="color" value={data.accentColor} onChange={(e) => setData({ accentColor: e.target.value })} style={{ width: 48, height: 44, padding: 2, border: '1px solid #CBD5E1', borderRadius: 8 }} />
                    <input type="text" value={data.accentColor} onChange={(e) => setData({ accentColor: e.target.value })} style={{ flex: 1, minWidth: 0 }} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Logo Text</label>
                  <input type="text" value={data.logoText} onChange={(e) => setData({ logoText: e.target.value })} placeholder="Defaults to brand name" />
                </div>
                <div className="form-group full-width">
                  <label>Logo URL (optional)</label>
                  <input type="url" value={data.logoUrl || ''} onChange={(e) => setData({ logoUrl: e.target.value })} placeholder="https://…/brand-logo.png — leave empty to use logo text" />
                  {data.logoUrl && (
                    <img src={data.logoUrl} alt="Brand logo preview" style={{ marginTop: 8, height: 44, maxWidth: '100%', objectFit: 'contain', display: 'block' }} />
                  )}
                </div>
                <div className="form-group">
                  <label>Wordmark Subtext</label>
                  <input type="text" value={data.wordmarkSubtext} onChange={(e) => setData({ wordmarkSubtext: e.target.value })} placeholder="e.g. DERMAL REJUVENATION SYSTEM" />
                </div>
                <div className="full-width" style={{ marginTop: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary btn-pill" style={{ width: '100%', padding: '0.85rem' }}>
                    {isEdit ? 'Save Brand Changes' : 'Create Brand'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* MODAL 3: PRODUCT PHOTOS & VIDEOS MANAGER */}
      {imgManageProdId && managedProduct && (
        <div className="modal-overlay" onClick={() => !mediaBusy && setImgManageProdId(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '1.5rem', maxWidth: '640px', width: '94%', maxHeight: '92dvh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <h3 style={{ margin: 0, color: '#0B4DA2', fontSize: '1.3rem', fontWeight: 800 }}>Product Photos &amp; Videos</h3>
              <button onClick={() => setImgManageProdId(null)} disabled={mediaBusy} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}><X size={20} /></button>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748B', margin: '0 0 1rem' }}>
              {managedProduct.name} — {managedMedia.length} of {MAX_PRODUCT_MEDIA} photos/videos.
              Adding new files keeps the existing ones.
            </p>

            <h4 style={{ margin: '0 0 0.5rem', color: '#0F172A', fontSize: '0.95rem' }}>Current photos &amp; videos</h4>
            {managedMedia.length ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                {managedMedia.map((media, idx) => (
                  <div key={media.id || idx} style={{ border: '1px solid #E2E8F0', borderRadius: 10, padding: 6, backgroundColor: '#F8FAFC' }}>
                    <div style={{ position: 'relative', height: 84, borderRadius: 8, overflow: 'hidden', backgroundColor: '#E2E8F0' }}>
                      <MediaThumb item={media} poster={firstPhotoUrl(managedMedia)} alt={managedProduct.name} fill />
                      {idx === 0 && (
                        <span style={{ position: 'absolute', top: 4, left: 4, backgroundColor: '#0B4DA2', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 999 }}>Main</span>
                      )}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748B', margin: '5px 0' }}>
                      {isVideoMedia(media) ? 'Video' : 'Photo'}{idx === 0 ? ' · shown first' : ''}
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {idx !== 0 && (
                        <button type="button" disabled={mediaBusy} onClick={() => handleMakeMainMedia(media)}
                          style={{ flex: 1, fontSize: 11, padding: '5px 2px', borderRadius: 6, border: '1px solid #0B4DA2', background: '#fff', color: '#0B4DA2', cursor: 'pointer', fontWeight: 600 }}>
                          Make main
                        </button>
                      )}
                      <button type="button" disabled={mediaBusy} onClick={() => handleRemoveProductMedia(media)}
                        style={{ flex: 1, fontSize: 11, padding: '5px 2px', borderRadius: 6, border: '1px solid #DC2626', background: '#fff', color: '#DC2626', cursor: 'pointer', fontWeight: 600 }}>
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '0.85rem', color: '#64748B', margin: '0 0 1.25rem' }}>
                No photos or videos yet. Add some below.
              </p>
            )}

            <form onSubmit={handleSaveProductImages} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label>Add photos or videos (choose as many as you like)</label>
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm,video/quicktime,.mov"
                  multiple
                  disabled={mediaBusy}
                  onChange={(e) => setManageImages((c) => ({
                    ...c,
                    files: [...(c.files || []), ...Array.from(e.target.files || [])],
                  }))}
                />
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
                  Photos stay clear and are compressed for fast loading. Videos up to 100 MB (MP4, WebM, MOV).
                </div>
              </div>
              {manageImages.files?.length ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: '0.75rem' }}>
                  {manageImages.files.map((file, idx) => (
                    <div key={file.name + file.size + idx} style={{ border: '1px solid #E2E8F0', borderRadius: 10, padding: 6 }}>
                      <div style={{ height: 84, borderRadius: 8, overflow: 'hidden', backgroundColor: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {mediaKindOfFile(file) === 'video' ? (
                          <video src={URL.createObjectURL(file)} muted playsInline preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <img src={URL.createObjectURL(file)} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        )}
                      </div>
                      <div style={{ fontSize: 11, wordBreak: 'break-all', margin: '5px 0' }}>{file.name}</div>
                      {mediaProgress[idx] !== undefined ? (
                        <div style={{ height: 6, backgroundColor: '#E2E8F0', borderRadius: 999, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${mediaProgress[idx]}%`, backgroundColor: '#0B4DA2', transition: 'width 0.2s' }} />
                        </div>
                      ) : (
                        <button type="button" disabled={mediaBusy}
                          onClick={() => setManageImages((c) => ({ ...c, files: c.files.filter((_, i) => i !== idx) }))}
                          style={{ width: '100%', fontSize: 11, padding: '5px 2px', borderRadius: 6, border: '1px solid #DC2626', background: '#fff', color: '#DC2626', cursor: 'pointer', fontWeight: 600 }}>
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="form-group">
                <label>Or paste a photo/video URL</label>
                <input type="url" placeholder="https://example.com/product.jpg or .mp4" value={manageImages.imageUrl || ''} disabled={mediaBusy} onChange={(e) => setManageImages((c) => ({ ...c, imageUrl: e.target.value }))} />
              </div>
              <button type="submit" disabled={mediaBusy} className="btn btn-primary btn-pill" style={{ width: '100%', padding: '0.85rem', opacity: mediaBusy ? 0.6 : 1 }}>
                {mediaBusy ? 'Uploading… please wait' : 'Add to Product'}
              </button>
              <button type="button" disabled={mediaBusy} onClick={() => setImgManageProdId(null)}
                style={{ width: '100%', padding: '0.7rem', borderRadius: 999, border: '1px solid #CBD5E1', background: '#fff', color: '#334155', cursor: 'pointer', fontWeight: 600 }}>
                Done
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
