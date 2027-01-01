import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiFetch } from '../lib/api';

const WishlistContext = createContext(null);
const WISHLIST_STORAGE_KEY = 'fulcrum_wishlist_v1';

// Normalise any product shape (local catalogue, backend, cart snapshot)
// into the small snapshot the wishlist stores and renders.
export const toWishlistItem = (product) => {
  // Professional prices are never shown or stored in the wishlist.
  const isProfessional = (product.audience || 'PERSONAL') === 'PROFESSIONAL';
  const price = isProfessional ? null
    : Number(product.price ?? (product.pricePaise ? product.pricePaise / 100 : 0)) || 0;
  return {
    id: product.productId || product.id,
    slug: product.slug || product.productId || product.id,
    name: product.name || 'Product',
    category: product.category?.name || product.category?.slug || product.category || 'Skincare',
    price,
    formattedPrice: isProfessional ? '' : (product.formattedPrice || '₹ ' + price.toLocaleString('en-IN')),
    imageUrl: product.imageUrl || (product.images || []).find((m) => m.mediaType !== 'video')?.url || product.image || '/images/products/caffeine-hero.jpg',
    size: product.size || '',
    audience: product.audience || 'PERSONAL',
    inStock: product.inStock !== false && Number(product.stock ?? 1) > 0,
    stock: product.stock,
  };
};

const readGuestWishlist = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY) || '[]');
    return Array.isArray(saved)
      ? saved.filter((item) => item && item.id).map((item) => (
        (item.audience || 'PERSONAL') === 'PROFESSIONAL'
          ? { ...item, price: null, formattedPrice: '' } : item))
      : [];
  } catch {
    return [];
  }
};

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState(readGuestWishlist);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const itemsRef = useRef(wishlistItems);
  itemsRef.current = wishlistItems;
  const syncedForUserRef = useRef(null);

  useEffect(() => {
    try { localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems)); } catch { /* storage unavailable */ }
  }, [wishlistItems]);

  const pushToServer = useCallback((items) => {
    apiFetch('/api/wishlist', {
      method: 'PUT',
      body: JSON.stringify({ productIds: items.map((item) => item.id) }),
    }).catch(() => { /* guest/local copy remains the fallback */ });
  }, []);

  // On login: merge guest wishlist with the account wishlist (union), then
  // save the merged list back to the account so it follows the user.
  useEffect(() => {
    if (!user) { syncedForUserRef.current = null; return; }
    if (syncedForUserRef.current === user.id) return;
    syncedForUserRef.current = user.id;
    let active = true;
    (async () => {
      try {
        const serverItems = await apiFetch('/api/wishlist');
        if (!active) return;
        const merged = [...itemsRef.current];
        for (const raw of Array.isArray(serverItems) ? serverItems : []) {
          const item = toWishlistItem(raw);
          if (!merged.some((entry) => entry.id === item.id)) merged.push(item);
        }
        setWishlistItems(merged);
        pushToServer(merged);
      } catch { /* offline/API down: local wishlist still works */ }
    })();
    return () => { active = false; };
  }, [user?.id, pushToServer]);

  const applyChange = useCallback((next) => {
    setWishlistItems(next);
    if (user) pushToServer(next);
  }, [user, pushToServer]);

  const isWishlisted = useCallback(
    (productId) => wishlistItems.some((item) => item.id === productId),
    [wishlistItems]
  );

  const toggleWishlist = useCallback((product) => {
    const item = toWishlistItem(product);
    const exists = itemsRef.current.some((entry) => entry.id === item.id);
    applyChange(exists
      ? itemsRef.current.filter((entry) => entry.id !== item.id)
      : [...itemsRef.current, item]);
    return !exists;
  }, [applyChange]);

  const removeFromWishlist = useCallback((productId) => {
    applyChange(itemsRef.current.filter((item) => item.id !== productId));
  }, [applyChange]);

  return (
    <WishlistContext.Provider value={{
      wishlistItems,
      wishlistCount: wishlistItems.length,
      isWishlisted,
      toggleWishlist,
      removeFromWishlist,
      isWishlistOpen,
      openWishlist: () => setIsWishlistOpen(true),
      closeWishlist: () => setIsWishlistOpen(false),
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider');
  return context;
};
