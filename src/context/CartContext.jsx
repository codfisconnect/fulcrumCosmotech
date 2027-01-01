import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiFetch } from '../lib/api';
import { isProfessionalProduct } from '../lib/whatsapp';
import { normalizeSizeMl, sizeLabel, sizePriceRupees, cartTotals, formatRupees } from '../lib/pricing';

// A cart line is one product in one size (15/30/50 mL).
export const cartLineId = (item) =>
  item?.cartLineId || `${item?.productId || item?.id}:${normalizeSizeMl(item?.sizeMl)}`;

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'fulcrum_cosmotech_guest_cart_v2';

const readGuestCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return [];
    // Migrate pre-size carts: lines without sizeMl are 50 mL, and
    // duplicate product+size lines merge into one.
    const merged = new Map();
    for (const raw of JSON.parse(saved)) {
      if (!raw || isProfessionalProduct(raw)) continue;
      const sizeMl = normalizeSizeMl(raw.sizeMl);
      const item = { ...raw, sizeMl, size: sizeLabel(sizeMl) };
      item.cartLineId = cartLineId(item);
      const existing = merged.get(item.cartLineId);
      if (existing) existing.quantity += Number(item.quantity) || 1;
      else merged.set(item.cartLineId, { ...item, quantity: Number(item.quantity) || 1 });
    }
    return [...merged.values()];
  } catch {
    return [];
  }
};

// Unit price in rupees, tolerant of every shape items arrive in
// (guest items carry `price`, server items `unitPricePaise`/`pricePaise`).
export const cartItemUnitPrice = (item) => {
  const price = Number(item?.price);
  if (Number.isFinite(price) && price > 0) return price;
  const paise = Number(item?.unitPricePaise ?? item?.pricePaise ?? item?.product?.pricePaise);
  return Number.isFinite(paise) && paise > 0 ? paise / 100 : 0;
};

const mapServerCart = (cart) => (cart?.items || []).map((item) => {
  const product = item.product || {};
  const variant = item.variant || null;
  const unitPricePaise = Number(item.unitPricePaise ?? product.pricePaise ?? 0);
  const sizeMl = normalizeSizeMl(item.sizeMl);
  return {
    id: product.id,
    cartItemId: item.id,
    cartLineId: `${product.id}:${sizeMl}`,
    productId: product.id,
    variantId: variant?.id || item.variantId || null,
    name: product.name || 'Product',
    category: product.category?.name || product.category?.slug || 'Personal Care',
    price: unitPricePaise / 100,
    formattedPrice: formatRupees(unitPricePaise / 100),
    imageUrl: product.imageUrl || (product.images || []).find((m) => m.mediaType !== 'video')?.url || '/images/products/caffeine-hero.jpg',
    sizeMl,
    size: sizeLabel(sizeMl),
    audience: product.audience || 'PERSONAL',
    quantity: item.quantity,
    availableStock: item.availableStock,
  };
});

export const CartProvider = ({ children }) => {
  const { user, setAuthModalOpen, setOnLoginSuccessCallback } = useAuth();
  const [guestItems, setGuestItems] = useState(readGuestCart);
  const [cartItems, setCartItems] = useState(readGuestCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [cartError, setCartError] = useState('');
  const [cartLoading, setCartLoading] = useState(false);
  const syncPromiseRef = useRef(null);
  // Bumped on every local cart mutation so a slow cart load that started
  // before the mutation cannot overwrite the newer cart with stale data
  // (that race left checkout showing an empty cart / ₹0 total).
  const cartGenerationRef = useRef(0);
  const checkoutAfterSyncRef = useRef(false);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(guestItems));
  }, [guestItems]);

  const loadServerCart = useCallback(async () => {
    const generation = cartGenerationRef.current;
    const data = await apiFetch('/api/cart');
    if (generation !== cartGenerationRef.current) {
      // Cart changed while loading; this snapshot may predate the change.
      // Reload once so the visible cart always matches the server.
      const fresh = await apiFetch('/api/cart');
      const mappedFresh = mapServerCart(fresh);
      setCartItems(mappedFresh);
      return mappedFresh;
    }
    const mapped = mapServerCart(data);
    setCartItems(mapped);
    return mapped;
  }, []);

  const syncGuestCart = useCallback(async () => {
    if (syncPromiseRef.current) return syncPromiseRef.current;
    const promise = (async () => {
      setCartLoading(true);
      setCartError('');
      try {
        for (const item of guestItems) {
          await apiFetch('/api/cart/items', {
            method: 'POST',
            body: JSON.stringify({
              productId: item.productId || item.id,
              ...(item.variantId ? { variantId: item.variantId } : {}),
              sizeMl: normalizeSizeMl(item.sizeMl),
              quantity: item.quantity,
            }),
          });
        }
        setGuestItems([]);
        return await loadServerCart();
      } catch (error) {
        setCartError(error.message || 'Unable to sync your cart.');
        return null;
      } finally {
        setCartLoading(false);
        syncPromiseRef.current = null;
      }
    })();
    syncPromiseRef.current = promise;
    return promise;
  }, [guestItems, loadServerCart]);

  useEffect(() => {
    let active = true;
    if (!user) {
      setCartItems(readGuestCart());
      return () => { active = false; };
    }
    const hydrate = async () => {
      setCartLoading(true);
      setCartError('');
      try {
        if (guestItems.length) {
          const synced = await syncGuestCart();
          if (active && synced !== null && checkoutAfterSyncRef.current) {
            checkoutAfterSyncRef.current = false;
            setIsCheckoutOpen(true);
          }
        } else {
          await loadServerCart();
          if (active && checkoutAfterSyncRef.current) {
            checkoutAfterSyncRef.current = false;
            setIsCheckoutOpen(true);
          }
        }
      } catch (error) {
        if (active) setCartError(error.message || 'Unable to load your cart.');
      } finally {
        if (active) setCartLoading(false);
      }
    };
    hydrate();
    return () => { active = false; };
  }, [user?.id]);

  const addToCart = async (product, qty = 1, sizeMlOption) => {
    const sizeMl = normalizeSizeMl(sizeMlOption ?? product?.sizeMl);
    cartGenerationRef.current += 1;
    setCartError('');
    if (isProfessionalProduct(product)) {
      setCartError('Professional products are available to order directly from our team.');
      return false;
    }
    if (user) {
      try {
        setCartLoading(true);
        const data = await apiFetch('/api/cart/items', {
          method: 'POST',
          body: JSON.stringify({
            productId: product.productId || product.id,
            ...(product.variantId ? { variantId: product.variantId } : {}),
            sizeMl,
            quantity: qty,
          }),
        });
        setCartItems(mapServerCart(data));
        return true;
      } catch (error) {
        setCartError(error.message || 'Unable to add this product to your cart.');
        return false;
      } finally {
        setCartLoading(false);
      }
    }
    setGuestItems((prev) => {
      const key = product.productId || product.id;
      const lineId = `${key}:${sizeMl}`;
      const existing = prev.find((item) => cartLineId(item) === lineId);
      if (existing) {
        return prev.map((item) => item === existing ? { ...item, quantity: item.quantity + qty } : item);
      }
      // Guest unit price derives from the 50 mL base price; the server
      // recomputes authoritatively at sync/order time.
      const unitPrice = sizePriceRupees(cartItemUnitPrice(product), sizeMl);
      return [...prev, {
        id: key,
        productId: key,
        cartLineId: lineId,
        variantId: product.variantId || null,
        name: product.name,
        category: product.category,
        price: unitPrice,
        formattedPrice: formatRupees(unitPrice),
        imageUrl: product.imageUrl || product.image,
        sizeMl,
        size: sizeLabel(sizeMl),
        audience: product.audience || 'PERSONAL',
        quantity: qty,
      }];
    });
    return true;
  };

  const removeFromCart = async (productId) => {
    cartGenerationRef.current += 1;
    setCartError('');
    if (user) {
      const item = cartItems.find((entry) => cartLineId(entry) === productId || entry.cartItemId === productId)
        || cartItems.find((entry) => entry.id === productId);
      if (!item?.cartItemId) return;
      try {
        const data = await apiFetch('/api/cart/items/' + item.cartItemId, { method: 'DELETE' });
        setCartItems(mapServerCart(data));
      } catch (error) {
        setCartError(error.message || 'Unable to remove this cart item.');
      }
      return;
    }
    setGuestItems((prev) => {
      const target = prev.find((item) => cartLineId(item) === productId)
        || prev.find((item) => item.id === productId);
      return target ? prev.filter((item) => item !== target) : prev;
    });
  };

  const updateQuantity = async (productId, delta) => {
    cartGenerationRef.current += 1;
    setCartError('');
    const pool = user ? cartItems : guestItems;
    const current = pool.find((item) => cartLineId(item) === productId || item.cartItemId === productId)
      || pool.find((item) => item.id === productId);
    if (!current) return;
    const quantity = current.quantity + delta;
    if (user) {
      if (quantity <= 0) return removeFromCart(productId);
      try {
        const data = await apiFetch('/api/cart/items/' + current.cartItemId, {
          method: 'PUT',
          body: JSON.stringify({ quantity }),
        });
        setCartItems(mapServerCart(data));
      } catch (error) {
        setCartError(error.message || 'Unable to update cart quantity.');
      }
      return;
    }
    setGuestItems((prev) => prev
      .map((item) => item === current || cartLineId(item) === cartLineId(current)
        ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0));
  };

  const clearCart = async () => {
    cartGenerationRef.current += 1;
    setCartError('');
    if (user) {
      try {
        await apiFetch('/api/cart', { method: 'DELETE' });
      } catch (error) {
        setCartError(error.message || 'Unable to clear your cart.');
      }
      setCartItems([]);
    } else {
      setGuestItems([]);
    }
  };

  const triggerCheckoutFlow = () => {
    if (!user) {
      checkoutAfterSyncRef.current = true;
      setIsCartOpen(false);
      setOnLoginSuccessCallback(() => (role) => {
        if (role?.toLowerCase() === 'admin') {
          checkoutAfterSyncRef.current = false;
        }
      });
      setAuthModalOpen(true);
    } else {
      setIsCartOpen(false);
      // Re-sync from the server before showing checkout so the order
      // total always reflects the real cart (never a stale ₹0).
      loadServerCart().catch(() => {}).finally(() => setIsCheckoutOpen(true));
    }
  };

  const buyNow = async (product, sizeMl) => {
    const added = await addToCart(product, 1, sizeMl);
    if (added) triggerCheckoutFlow();
  };

  // Guest cart lives in guestItems; server cart in cartItems. Expose whichever
  // is active so add/quantity/remove reflect immediately for guests too.
  const visibleCartItems = user ? cartItems : guestItems;
  const cartCount = useMemo(() => visibleCartItems.reduce((sum, item) => sum + item.quantity, 0), [visibleCartItems]);
  const totals = useMemo(() => cartTotals(visibleCartItems.map((item) => ({
    price: cartItemUnitPrice(item), quantity: item.quantity, audience: item.audience,
  }))), [visibleCartItems]);
  const cartSubtotal = totals.subtotal;

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen((prev) => !prev);
  const openCheckout = triggerCheckoutFlow;
  const closeCheckout = () => setIsCheckoutOpen(false);

  return (
    <CartContext.Provider value={{
      cartItems: visibleCartItems, cartCount, cartSubtotal, cartTotals: totals, isCartOpen, isCheckoutOpen,
      cartError, cartLoading, addToCart, removeFromCart, updateQuantity,
      clearCart, buyNow, openCart, closeCart, toggleCart, openCheckout,
      closeCheckout, refreshCart: loadServerCart,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
