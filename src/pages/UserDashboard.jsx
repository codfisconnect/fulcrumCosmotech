import React, { useState, useEffect } from 'react';
import { 
  Package, ShoppingBag, User, HelpCircle, LogOut, ArrowRight, 
  ChevronRight, Download, Truck, Clock, ShieldCheck, CheckCircle2, 
  MapPin, Heart, ShoppingCart, Settings, Menu, X, PhoneCall 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useData } from '../context/DataContext';
import './UserDashboard.css';
import { WhatsAppQuoteButton } from '../components/WhatsAppQuoteButton';
import { isProfessionalProduct } from '../lib/whatsapp';
import { apiFetch } from '../lib/api';
import { formatPersonName } from '../lib/formatName';

export const UserDashboard = ({ setActivePage, openSkincareDetail }) => {
  const { user, signOut, role, refreshProfile } = useAuth();
  const { cartItems, cartCount, cartSubtotal, cartTotals, addToCart, buyNow } = useCart();
  const { orders, products } = useData();

  // Tab state: matches requested tabs
  const [activeTab, setActiveTab] = useState('overview');
  // Mobile sidebar menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  // User Profile state synced with user metadata
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: '',
    clinicName: '',
    address: ''
  });

  // Addresses list state
  // No pre-filled addresses: only what the user adds themselves.
  const [addresses, setAddresses] = useState([]);
  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrText, setNewAddrText] = useState('');

  // Real wishlist (shared with header drawer, persisted + account-synced)
  const { wishlistItems: wishlist, removeFromWishlist, toggleWishlist } = useWishlist();

  // Sync profile with user context
  useEffect(() => {
    if (user) {
      // Only values the user actually provided; anything not given
      // stays empty (no default name/clinic/phone).
      setProfile((previous) => ({
        fullName: formatPersonName(user.fullName || user.user_metadata?.full_name || ''),
        email: user.email || '',
        phone: user.phone || user.user_metadata?.phone || '',
        clinicName: user.clinicName || user.user_metadata?.clinic_name || '',
        address: previous.address || ''
      }));
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: formatPersonName(profile.fullName),
          clinicName: profile.clinicName.trim() || null,
          phone: profile.phone.trim() || null,
        }),
      });
      await refreshProfile?.().catch(() => {});
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
    } catch (err) {
      alert(err?.message || 'Could not save your profile. Please try again.');
    }
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!newAddrLabel || !newAddrText) return;
    setAddresses([...addresses, { id: 'addr-' + Date.now(), label: newAddrLabel, address: newAddrText }]);
    setNewAddrLabel('');
    setNewAddrText('');
  };

  const handleRemoveAddress = (id) => {
    setAddresses(addresses.filter(addr => addr.id !== id));
  };

  const handleRemoveFromWishlist = (id) => removeFromWishlist(id);

  const handleAddToWishlist = (prod) => {
    if (!wishlist.some(item => item.id === prod.id)) toggleWishlist(prod);
  };

  // Filter orders for current logged in user
  const userOrders = orders.filter(ord => ord.email === user?.email);

  return (
    <div className="user-dashboard-wrapper">
      {/* Demo Account Indicator Banner */}
      <div className="demo-role-banner">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span>Logged in as: <strong>{formatPersonName(profile.fullName)}</strong>{profile.clinicName ? <> ({profile.clinicName})</> : null}</span>
          {role?.toLowerCase() === 'admin' && (
            <button onClick={() => setActivePage('admin-dashboard')} className="btn-switch-admin">
              <ShieldCheck size={14} /> Go to Admin Executive Center
            </button>
          )}
        </div>
      </div>

      {/* Mobile Top Header (Hamburger Trigger) */}
      <div className="mobile-dashboard-header">
        <button className="hamburger-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={24} color="#0B4DA2" /> : <Menu size={24} color="#0B4DA2" />}
        </button>
        <span className="dashboard-title-text">Customer Portal</span>
      </div>

      <div className="container">
        <div className="user-dashboard-layout">
          
          {/* LEFT SIDEBAR NAVIGATION */}
          {mobileMenuOpen && <div className="sidebar-backdrop" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />}
          <aside className={`user-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
            <div className="user-profile-summary-box">
              <div className="user-avatar-circle">
                <User size={28} color="#0B4DA2" />
              </div>
              <div className="user-avatar-info">
                <h4>{formatPersonName(profile.fullName)}</h4>
                <span className="user-role-badge">
                  {role?.toLowerCase() === 'admin' ? 'ADMINISTRATOR' : 'CUSTOMER ACCOUNT'}
                </span>
              </div>
            </div>

            <nav className="user-sidebar-menu">
              <button
                className={`sidebar-nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => { setActiveTab('overview'); setMobileMenuOpen(false); }}
              >
                <Package size={18} /> Dashboard
              </button>

              <button
                className={`sidebar-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => { setActiveTab('profile'); setMobileMenuOpen(false); }}
              >
                <User size={18} /> My Profile
              </button>

              <button
                className={`sidebar-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => { setActiveTab('orders'); setMobileMenuOpen(false); }}
              >
                <ShoppingBag size={18} /> My Orders
              </button>

              <button
                className={`sidebar-nav-btn ${activeTab === 'order-history' ? 'active' : ''}`}
                onClick={() => { setActiveTab('order-history'); setMobileMenuOpen(false); }}
              >
                <Truck size={18} /> Order History
              </button>

              <button
                className={`sidebar-nav-btn ${activeTab === 'cart' ? 'active' : ''}`}
                onClick={() => { setActiveTab('cart'); setMobileMenuOpen(false); }}
              >
                <ShoppingCart size={18} /> Cart ({cartCount})
              </button>

              <button
                className={`sidebar-nav-btn ${activeTab === 'wishlist' ? 'active' : ''}`}
                onClick={() => { setActiveTab('wishlist'); setMobileMenuOpen(false); }}
              >
                <Heart size={18} /> Wishlist ({wishlist.length})
              </button>

              <button
                className={`sidebar-nav-btn ${activeTab === 'invoices' ? 'active' : ''}`}
                onClick={() => { setActiveTab('invoices'); setMobileMenuOpen(false); }}
              >
                <Download size={18} /> Invoices
              </button>

              <button
                className={`sidebar-nav-btn ${activeTab === 'addresses' ? 'active' : ''}`}
                onClick={() => { setActiveTab('addresses'); setMobileMenuOpen(false); }}
              >
                <MapPin size={18} /> Saved Addresses
              </button>

              <button
                className={`sidebar-nav-btn ${activeTab === 'support' ? 'active' : ''}`}
                onClick={() => { setActiveTab('support'); setMobileMenuOpen(false); }}
              >
                <HelpCircle size={18} /> Support
              </button>

              <button
                className={`sidebar-nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
                onClick={() => { setActiveTab('settings'); setMobileMenuOpen(false); }}
              >
                <Settings size={18} /> Settings
              </button>

              <div className="sidebar-divider" />

              <button
                className="sidebar-nav-btn logout-btn"
                onClick={() => {
                  signOut();
                  setActivePage('home');
                }}
              >
                <LogOut size={18} /> Logout
              </button>
            </nav>
          </aside>

          {/* MAIN CONTENT AREA */}
          <main className="user-dashboard-content">
            
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="tab-pane">
                {/* Welcome Card */}
                <div className="user-welcome-card">
                  <div>
                    <span className="welcome-sub">WELCOME BACK</span>
                    <h2>Welcome back, {formatPersonName(profile.fullName)}</h2>
                    <p>Manage your Fulcrum Cosmotech account, orders and clinical products.</p>
                  </div>
                  <button onClick={() => setActivePage('products')} className="btn btn-orange btn-pill">
                    Browse Skincare <ArrowRight size={16} />
                  </button>
                </div>

                {/* KPI Summary Cards Grid */}
                <div className="user-kpi-grid">
                  <div className="user-kpi-card" onClick={() => setActiveTab('orders')} style={{ cursor: 'pointer' }}>
                    <div className="kpi-icon-box blue">
                      <ShoppingBag size={22} color="#0B4DA2" />
                    </div>
                    <div>
                      <span className="kpi-val">{userOrders.length}</span>
                      <span className="kpi-lbl">Total Orders</span>
                    </div>
                  </div>

                  <div className="user-kpi-card" onClick={() => setActiveTab('orders')} style={{ cursor: 'pointer' }}>
                    <div className="kpi-icon-box orange">
                      <Truck size={22} color="#F36F21" />
                    </div>
                    <div>
                      <span className="kpi-val">
                        {userOrders.filter(o => ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED'].includes(o.status?.toUpperCase())).length}
                      </span>
                      <span className="kpi-lbl">Active Orders</span>
                    </div>
                  </div>

                  <div className="user-kpi-card" onClick={() => setActiveTab('wishlist')} style={{ cursor: 'pointer' }}>
                    <div className="kpi-icon-box green">
                      <Heart size={22} color="#16A34A" />
                    </div>
                    <div>
                      <span className="kpi-val">{wishlist.length}</span>
                      <span className="kpi-lbl">Wishlist Items</span>
                    </div>
                  </div>

                  <div className="user-kpi-card" onClick={() => setActiveTab('cart')} style={{ cursor: 'pointer' }}>
                    <div className="kpi-icon-box blue">
                      <ShoppingCart size={22} color="#0B4DA2" />
                    </div>
                    <div>
                      <span className="kpi-val">{cartCount}</span>
                      <span className="kpi-lbl">Cart Items</span>
                    </div>
                  </div>
                </div>

                {/* Recent Orders Table */}
                <div className="user-section-card">
                  <div className="card-header-row">
                    <h3>Recent Orders</h3>
                    <button onClick={() => setActiveTab('orders')} className="view-all-link">
                      View All Orders <ChevronRight size={16} />
                    </button>
                  </div>

                  <div className="table-responsive">
                    <table className="user-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Product</th>
                          <th>Date</th>
                          <th>Amount</th>
                          <th>Order Status</th>
                          <th>View Order</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userOrders.slice(0, 3).map((ord) => (
                          <tr key={ord.id}>
                            <td className="font-bold text-blue">{ord.id}</td>
                            <td>{ord.items.map(i => i.name).join(', ')}</td>
                            <td>{ord.date}</td>
                            <td className="font-bold">₹ {ord.total.toLocaleString('en-IN')}</td>
                            <td>
                              <span className={`status-pill ${ord.status.toLowerCase()}`}>
                                {ord.status}
                              </span>
                            </td>
                            <td>
                              <button
                                className="btn-table-action"
                                onClick={() => { setActiveTab('orders'); }}
                              >
                                View Order
                              </button>
                            </td>
                          </tr>
                        ))}
                        {userOrders.length === 0 && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', color: '#64748b', padding: '1.5rem' }}>
                              No orders found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Quick Actions Panel */}
                <div className="user-section-card">
                  <h3>Quick Actions</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                    <button onClick={() => setActivePage('products')} className="quick-action-btn">
                      Browse Skincare Products
                    </button>
                    <button onClick={() => setActiveTab('orders')} className="quick-action-btn">
                      Track Active Shipments
                    </button>
                    <button onClick={() => setActiveTab('support')} className="quick-action-btn">
                      Get Clinical Support
                    </button>
                    <button onClick={() => setActiveTab('profile')} className="quick-action-btn">
                      Edit Account Details
                    </button>
                  </div>
                </div>

                {/* Recommended Formulations */}
                <div className="user-section-card">
                  <h3>Recommended Skincare Products</h3>
                  <div className="user-products-grid">
                    {products.slice(0, 3).map((prod) => (
                      <div key={prod.id} className="user-prod-mini-card">
                        <div
                          className="mini-img-box"
                          onClick={() => openSkincareDetail && openSkincareDetail(prod.slug || prod.id)}
                        >
                          <img src={prod.imageUrl} alt={prod.name} />
                        </div>
                        <div className="mini-info">
                          <span className="mini-cat">{prod.category}</span>
                          <h4
                            onClick={() => openSkincareDetail && openSkincareDetail(prod.slug || prod.id)}
                            className="clickable"
                          >
                            {prod.name}
                          </h4>
                          <div className="mini-price">{prod.formattedPrice}</div>
                          {isProfessionalProduct(prod) ? (
                            <WhatsAppQuoteButton product={prod} style={{ width: '100%' }} />
                          ) : (
                          <div className="mini-actions">
                            <button onClick={() => addToCart(prod)} className="btn-mini-cart">
                              Add to Cart
                            </button>
                            <button onClick={() => buyNow(prod)} className="btn-mini-buy">
                              Buy Now
                            </button>
                          </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MY PROFILE */}
            {activeTab === 'profile' && (
              <div className="tab-pane">
                <div className="user-section-card">
                  <h3>My Account Profile</h3>

                  {savedMsg && (
                    <div className="save-alert-success">
                      <CheckCircle2 size={16} /> Profile details saved successfully!
                    </div>
                  )}

                  <form onSubmit={handleProfileSave} className="user-form-grid">
                    <div className="form-group">
                      <label>Full Name *</label>
                      <input
                        type="text"
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                        onBlur={(e) => setProfile((p) => ({ ...p, fullName: formatPersonName(e.target.value) }))}
                        placeholder="Your full name"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Email Address (Cannot change)</label>
                      <input
                        type="email"
                        value={profile.email}
                        placeholder="you@example.com"
                        disabled
                        style={{ backgroundColor: '#F1F5F9', cursor: 'not-allowed', color: '#64748B' }}
                      />
                    </div>

                    <div className="form-group">
                      <label>Phone Number</label>
                      <input
                        type="text"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        placeholder="Your phone number"
                      />
                    </div>

                    <div className="form-group">
                      <label>Clinic / Business Name (Optional)</label>
                      <input
                        type="text"
                        value={profile.clinicName}
                        onChange={(e) => setProfile({ ...profile, clinicName: e.target.value })}
                        placeholder="Clinic / business name (optional)"
                      />
                    </div>

                    <div className="form-group full-width">
                      <label>Mailing Address</label>
                      <textarea
                        rows={3}
                        value={profile.address}
                        onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                        placeholder="Your address"
                      />
                    </div>

                    <div className="full-width">
                      <button type="submit" className="btn btn-primary btn-pill">
                        Save Profile Changes
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 3: MY ORDERS */}
            {activeTab === 'orders' && (
              <div className="tab-pane">
                <div className="user-section-card">
                  <h3>Active Shipments & Orders</h3>
                  
                  <div className="orders-detailed-list">
                    {userOrders.map((ord) => (
                      <div key={ord.id} className="order-item-card">
                        <div className="order-header-row">
                          <div>
                            <span className="order-id-txt">{ord.id}</span>
                            <span className="order-date-txt">• Placed on {ord.date}</span>
                          </div>
                          <span className={`status-pill ${ord.status.toLowerCase()}`}>
                            {ord.status}
                          </span>
                        </div>

                        <div className="order-body-row">
                          <div className="order-items-column">
                            {ord.items.map((item, idx) => (
                              <div key={idx} className="order-sub-item">
                                <img src={item.img} alt={item.name} className="order-thumb" />
                                <div>
                                  <h4 className="order-item-name">{item.name}</h4>
                                  <div className="order-item-price">
                                    {item.size ? `${item.size} · ` : ''}Quantity: {item.qty} × ₹ {item.price.toLocaleString('en-IN')}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="order-tracking-column">
                            <div className="tracking-info-box">
                              <Truck size={18} color="#0B4DA2" />
                              <div>
                                <span className="track-lbl">Tracking No:</span>
                                <strong>{ord.trackingNo || 'Pending Shipment'}</strong>
                              </div>
                            </div>

                            <div className="tracking-info-box">
                              <Clock size={18} color="#F36F21" />
                              <div>
                                <span className="track-lbl">Est. Delivery:</span>
                                <strong>{ord.estDelivery || 'To be calculated'}</strong>
                              </div>
                            </div>

                            <button
                              onClick={() => alert(`Downloading Tax Invoice PDF for ${ord.id}`)}
                              className="btn-download-inv"
                            >
                              <Download size={14} /> Download Tax Invoice
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {userOrders.length === 0 && (
                      <div style={{ textAlign: 'center', padding: '3rem 0', color: '#64748B' }}>
                        <p>No orders placed yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: ORDER HISTORY */}
            {activeTab === 'order-history' && (
              <div className="tab-pane">
                <div className="user-section-card">
                  <h3>Completed Order Archives</h3>
                  <div className="table-responsive">
                    <table className="user-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Placed Date</th>
                          <th>Clinic Details</th>
                          <th>Total Paid</th>
                          <th>Tracking</th>
                          <th>Archive Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userOrders.map((ord) => (
                          <tr key={ord.id}>
                            <td className="font-bold text-blue">{ord.id}</td>
                            <td>{ord.date}</td>
                            <td>{ord.clinicName || '—'}</td>
                            <td className="font-bold">₹ {ord.total.toLocaleString('en-IN')}</td>
                            <td>{ord.trackingNo || 'N/A'}</td>
                            <td>
                               <span className={`status-pill ${ord.status.toLowerCase()}`}>
                                 {ord.status?.toUpperCase() === 'DELIVERED' ? 'Archived' : ord.status}
                               </span>
                            </td>
                          </tr>
                        ))}
                        {userOrders.length === 0 && (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '2rem 0', color: '#64748b' }}>
                              No historical orders.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: CART */}
            {activeTab === 'cart' && (
              <div className="tab-pane">
                <div className="user-section-card">
                  <h3>Active Shopping Cart</h3>
                  {cartItems.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 0', color: '#64748B' }}>
                      <p>Your shopping cart is currently empty.</p>
                      <button onClick={() => setActivePage('products')} className="btn btn-primary btn-pill" style={{ marginTop: '0.75rem' }}>
                        Browse Skincare Products
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="table-responsive">
                        <table className="user-table">
                          <thead>
                            <tr>
                              <th>Product Preview</th>
                              <th>Price</th>
                              <th>Quantity</th>
                              <th>Subtotal</th>
                            </tr>
                          </thead>
                          <tbody>
                            {cartItems.map((item) => (
                              <tr key={item.cartLineId || item.id}>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <img src={item.imageUrl} alt={item.name} style={{ width: '45px', height: '45px', objectFit: 'contain', backgroundColor: '#F8FAFC', padding: '2px', borderRadius: '6px' }} />
                                    <span style={{ fontWeight: 700, color: '#0B4DA2' }}>{item.name}{item.size ? ` (${item.size})` : ''}</span>
                                  </div>
                                </td>
                                <td>₹ {item.price.toLocaleString('en-IN')}</td>
                                <td>{item.quantity}</td>
                                <td style={{ fontWeight: 800 }}>₹ {(item.price * item.quantity).toLocaleString('en-IN')}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                          <span style={{ fontSize: '1rem', color: '#64748B' }}>Subtotal: </span>
                          <strong style={{ fontSize: '1.4rem', color: '#0B4DA2' }}>₹ {cartSubtotal.toLocaleString('en-IN')}</strong>
                          {cartTotals?.bundleDiscount > 0 && (
                            <div style={{ color: '#166534', fontWeight: 700, marginTop: 4 }}>
                              Bundle discount ({Math.round(cartTotals.bundleRate * 100)}%): − ₹ {cartTotals.bundleDiscount.toLocaleString('en-IN')}
                              {' · '}Total: ₹ {cartTotals.total.toLocaleString('en-IN')}
                            </div>
                          )}
                        </div>
                        <button onClick={() => setActivePage('products')} className="btn btn-orange btn-pill">
                          Proceed to Checkout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 6: WISHLIST */}
            {activeTab === 'wishlist' && (
              <div className="tab-pane">
                <div className="user-section-card">
                  <h3>My Skincare Wishlist</h3>
                  {wishlist.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 0', color: '#64748B' }}>
                      <p>No products in your wishlist.</p>
                    </div>
                  ) : (
                    <div className="user-products-grid">
                      {wishlist.map((prod) => (
                        <div key={prod.id} className="user-prod-mini-card">
                          <div className="mini-img-box" onClick={() => openSkincareDetail(prod.slug || prod.id)}>
                            <img src={prod.imageUrl} alt={prod.name} />
                          </div>
                          <div className="mini-info">
                            <span className="mini-cat">{prod.category}</span>
                            <h4>{prod.name}</h4>
                            <div className="mini-price">{prod.formattedPrice}</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                              {isProfessionalProduct(prod) ? (
                                <WhatsAppQuoteButton product={prod} style={{ width: '100%' }} />
                              ) : (
                              <button onClick={() => addToCart(prod)} className="btn-mini-cart" style={{ width: '100%' }}>
                                Move to Cart
                              </button>
                              )}
                              <button 
                                onClick={() => handleRemoveFromWishlist(prod.id)} 
                                style={{ background: 'none', border: 'none', color: '#EF4444', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 700 }}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 7: INVOICES */}
            {activeTab === 'invoices' && (
              <div className="tab-pane">
                <div className="user-section-card">
                  <h3>Clinical B2B Tax Invoices</h3>
                  <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.25rem' }}>
                    Download official GST-compliant tax receipts and clinical logistics invoices for accounting.
                  </p>
                  
                  <div className="table-responsive">
                    <table className="user-table">
                      <thead>
                        <tr>
                          <th>Invoice Ref</th>
                          <th>Order Ref</th>
                          <th>Issue Date</th>
                          <th>Paid Total</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {userOrders.map((ord) => (
                          <tr key={ord.id}>
                            <td className="font-bold text-blue">INV-{ord.id.replace('FC-SKIN-', '')}</td>
                            <td>{ord.id}</td>
                            <td>{ord.date}</td>
                            <td className="font-bold">₹ {ord.total.toLocaleString('en-IN')}</td>
                            <td>
                              <button 
                                onClick={() => alert(`Downloading tax invoice INV-${ord.id.replace('FC-SKIN-', '')}`)}
                                className="btn-download-inv"
                                style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', marginTop: 0 }}
                              >
                                <Download size={12} /> Download PDF
                              </button>
                            </td>
                          </tr>
                        ))}
                        {userOrders.length === 0 && (
                          <tr>
                            <td colSpan="5" style={{ textAlign: 'center', padding: '2rem 0', color: '#64748B' }}>
                              No invoices generated.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 8: SAVED ADDRESSES */}
            {activeTab === 'addresses' && (
              <div className="tab-pane">
                <div className="user-section-card">
                  <h3>Saved Shipping Addresses</h3>

                  {addresses.length === 0 && (
                    <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>No saved addresses yet. Add one below.</p>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                    {addresses.map((addr) => (
                      <div key={addr.id} style={{ border: '1px solid #E2E8F0', padding: '1rem', borderRadius: '12px', position: 'relative' }}>
                        <strong style={{ display: 'block', color: '#0B4DA2', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                          {addr.label}
                        </strong>
                        <p style={{ fontSize: '0.825rem', color: '#475569', margin: 0, lineHeight: 1.5 }}>
                          {addr.address}
                        </p>
                        <button 
                          onClick={() => handleRemoveAddress(addr.id)}
                          style={{
                            position: 'absolute',
                            top: '0.75rem',
                            right: '0.75rem',
                            background: 'none',
                            border: 'none',
                            color: '#EF4444',
                            fontSize: '0.725rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>

                  <h4>Add New Address</h4>
                  <form onSubmit={handleAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1rem' }}>
                    <div className="form-group">
                      <label>Address Label</label>
                      <input 
                        type="text" 
                        value={newAddrLabel} 
                        onChange={(e) => setNewAddrLabel(e.target.value)} 
                        placeholder="e.g. Home, Office"
                      />
                    </div>
                    <div className="form-group">
                      <label>Address Details</label>
                      <textarea 
                        rows={2} 
                        value={newAddrText} 
                        onChange={(e) => setNewAddrText(e.target.value)} 
                        placeholder="Complete address, city, state, PIN code"
                      />
                    </div>
                    <button type="submit" className="btn btn-primary btn-pill" style={{ alignSelf: 'flex-start' }}>
                      Add Address
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 9: CUSTOMER SUPPORT */}
            {activeTab === 'support' && (
              <div className="tab-pane">
                <div className="user-section-card">
                  <h3>Customer Support & Clinical Helpdesk</h3>
                  <p style={{ fontSize: '0.925rem', color: '#475569', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    Have any questions regarding clinical protocols, machine setups, shipping statuses, or general issues? Get in touch immediately.
                  </p>

                  <div className="support-boxes-grid" style={{ marginBottom: '2rem' }}>
                    <div className="support-box">
                      <ShieldCheck size={28} color="#0B4DA2" />
                      <h4>B2B Logistics Hotline</h4>
                      <p>Contact for order processing and delivery status.</p>
                      <strong>Email: <a href="mailto:info@fulcrumcosmotech.com" style={{ color: '#0B4DA2' }}>info@fulcrumcosmotech.com</a></strong>
                      <strong>Phone: <a href="tel:+919444301936" style={{ color: '#0B4DA2' }}>+91 94443 01936</a></strong>
                    </div>

                    <div className="support-box">
                      <PhoneCall size={28} color="#F36F21" />
                      <h4>Doctor Consultation</h4>
                      <p>Professional skincare consultation and product questions.</p>
                      <strong>Support: <a href="tel:+919444301936" style={{ color: '#0B4DA2' }}>+91 94443 01936</a></strong>
                      <strong>Working Hours: 10:00 AM - 6:00 PM</strong>
                    </div>
                  </div>

                  <h4>Send a Support Request</h4>
                  <form onSubmit={(e) => { e.preventDefault(); alert('Support query submitted successfully! A support agent will contact you shortly.'); }} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div className="form-group">
                      <label>Subject</label>
                      <input type="text" placeholder="e.g. Device training request / Serum delivery delay" required />
                    </div>
                    <div className="form-group">
                      <label>Message details</label>
                      <textarea rows={3} placeholder="Please explain your issue in detail..." required />
                    </div>
                    <button type="submit" className="btn btn-orange btn-pill" style={{ alignSelf: 'flex-start' }}>
                      Submit Query
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 10: SETTINGS */}
            {activeTab === 'settings' && (
              <div className="tab-pane">
                <div className="user-section-card">
                  <h3>Account Settings</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                      <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Security Password</strong>
                      <p style={{ fontSize: '0.825rem', color: '#64748B', margin: '0 0 0.5rem 0' }}>Update your account login security password.</p>
                      <button onClick={() => alert('Password update email sent.')} className="btn btn-outline-blue btn-pill" style={{ fontSize: '0.8rem', padding: '0.4rem 1rem' }}>
                        Change Password
                      </button>
                    </div>

                    <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '1.25rem' }}>
                      <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Notification Preferences</strong>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#475569', cursor: 'pointer', marginTop: '0.5rem' }}>
                        <input type="checkbox" defaultChecked />
                        Receive shipment tracking notifications via SMS and message.
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#475569', cursor: 'pointer', marginTop: '0.5rem' }}>
                        <input type="checkbox" defaultChecked />
                        Receive newsletters on clinical skincare studies.
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </main>

        </div>
      </div>
    </div>
  );
};
