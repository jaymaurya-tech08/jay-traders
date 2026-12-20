import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearWishlist,
} from "../services/wishlist";

const WishlistContext = createContext(null);
const STORAGE_KEY = "jay_traders_guest_wishlist";

function readGuestWishlist() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveGuestWishlist(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function normalizeGuestProduct(product) {
  return {
    id: `guest-${product.id}`,
    product_id: product.id,
    product: {
      id: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      price: product.price,
      compare_at_price: product.compare_at_price,
      stock_quantity: product.stock_quantity,
      is_active: product.is_active,
      category_name: product.category_name,
      brand_name: product.brand_name,
      images: product.images || [],
    },
  };
}

export function WishlistProvider({ children }) {
  const {
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWishlist = useCallback(async () => {
    if (authLoading) return;

    setLoading(true);
    setError("");

    try {
      if (isAuthenticated) {
        const guestItems = readGuestWishlist();

        let data = await getWishlist();

        for (const guestItem of guestItems) {
          try {
            data = await addWishlistItem(
              guestItem.product_id
            );
          } catch (mergeError) {
            console.error(
              "Unable to merge wishlist item:",
              mergeError
            );
          }
        }

        localStorage.removeItem(STORAGE_KEY);
        setItems(data.items || []);
      } else {
        setItems(readGuestWishlist());
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your wishlist."
      );
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    let cancelled = false;

    const scheduleLoad = async () => {
      await Promise.resolve();

      if (!cancelled) {
        await loadWishlist();
      }
    };

    scheduleLoad();

    return () => {
      cancelled = true;
    };
  }, [loadWishlist]);

  const addItem = async (product) => {
    if (!product?.id) {
      throw new Error("Invalid product.");
    }

    setError("");

    if (isAuthenticated) {
      const data = await addWishlistItem(product.id);
      setItems(data.items || []);
      return;
    }

    const current = readGuestWishlist();

    const exists = current.some(
      (item) => item.product_id === product.id
    );

    if (exists) return;

    const next = [
      ...current,
      normalizeGuestProduct(product),
    ];

    saveGuestWishlist(next);
    setItems(next);
  };

  const removeItem = async (productId) => {
    setError("");

    if (isAuthenticated) {
      const data = await removeWishlistItem(productId);
      setItems(data.items || []);
      return;
    }

    const next = readGuestWishlist().filter(
      (item) => item.product_id !== productId
    );

    saveGuestWishlist(next);
    setItems(next);
  };

  const emptyWishlist = async () => {
    setError("");

    if (isAuthenticated) {
      await clearWishlist();
    }

    saveGuestWishlist([]);
    setItems([]);
  };

  const isInWishlist = (productId) =>
    items.some(
      (item) => item.product_id === productId
    );

  const totalItems = useMemo(
    () => items.length,
    [items]
  );

  const value = {
    items,
    loading,
    error,
    totalItems,
    addItem,
    removeItem,
    emptyWishlist,
    isInWishlist,
    refreshWishlist: loadWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}