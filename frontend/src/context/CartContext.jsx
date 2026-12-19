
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
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../services/cart";

const CartContext = createContext(null);
const STORAGE_KEY = "jay_traders_guest_cart";

function readGuestCart() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveGuestCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function normalizeGuestItem(product, variant, quantity) {
  const variantId = variant?.id || null;
  const price =
    variant?.price !== null && variant?.price !== undefined
      ? Number(variant.price)
      : Number(product.price);

  return {
    id: `guest-${product.id}-${variantId || "default"}`,
    product_id: product.id,
    variant_id: variantId,
    product_name: product.name,
    product_slug: product.slug,
    product_sku: variant?.sku || product.sku,
    product_price: product.price,
    product_image: product.images?.[0]?.image_url || "",
    variant_name: variant?.name || null,
    quantity,
    unit_price: price,
    line_total: price * quantity,
    stock_quantity: Number(product.stock_quantity ?? 0),
  };
}

function normalizeServerCart(data) {
  return data.items || [];
}

function calculateGuestSubtotal(items) {
  return items.reduce(
    (total, item) => total + Number(item.unit_price) * item.quantity,
    0
  );
}

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    if (authLoading) return;

    setLoading(true);
    setError("");

    try {
      if (isAuthenticated) {
        const guestItems = readGuestCart();
        let serverCart = await getCart();

        // Merge guest cart into the customer's account after login.
        for (const guestItem of guestItems) {
          try {
            serverCart = await addCartItem(
              guestItem.product_id,
              guestItem.variant_id,
              guestItem.quantity
            );
          } catch (mergeError) {
            console.error("Unable to merge a guest cart item:", mergeError);
          }
        }

        localStorage.removeItem(STORAGE_KEY);
        setItems(normalizeServerCart(serverCart));
      } else {
        setItems(readGuestCart());
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your shopping cart."
      );
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated]);

 useEffect(() => {
  let cancelled = false;

  Promise.resolve().then(() => {
    if (!cancelled) {
      loadCart();
    }
  });

  return () => {
    cancelled = true;
  };
}, [loadCart]);

  const addItem = async (product, variant = null, quantity = 1) => {
    setError("");

    if (!product?.id) {
      throw new Error("Invalid product.");
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be at least 1.");
    }

    if (isAuthenticated) {
      const data = await addCartItem(
        product.id,
        variant?.id || null,
        quantity
      );

      setItems(normalizeServerCart(data));
      return;
    }

    const newItem = normalizeGuestItem(product, variant, quantity);

    const current = readGuestCart();
    const existing = current.find((item) => item.id === newItem.id);

    const next = existing
      ? current.map((item) =>
          item.id === newItem.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                line_total:
                  item.unit_price * (item.quantity + quantity),
              }
            : item
        )
      : [...current, newItem];

    if (
      newItem.stock_quantity > 0 &&
      next.find((item) => item.id === newItem.id).quantity >
        newItem.stock_quantity
    ) {
      throw new Error(
        `Only ${newItem.stock_quantity} unit(s) are available.`
      );
    }

    saveGuestCart(next);
    setItems(next);
  };

  const changeQuantity = async (itemId, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error("Quantity must be at least 1.");
    }

    setError("");

    if (isAuthenticated) {
      const data = await updateCartItem(itemId, quantity);
      setItems(normalizeServerCart(data));
      return;
    }

    const next = readGuestCart().map((item) => {
      if (item.id !== itemId) return item;

      if (item.stock_quantity > 0 && quantity > item.stock_quantity) {
        throw new Error(
          `Only ${item.stock_quantity} unit(s) are available.`
        );
      }

      return {
        ...item,
        quantity,
        line_total: item.unit_price * quantity,
      };
    });

    saveGuestCart(next);
    setItems(next);
  };

  const removeItem = async (itemId) => {
    setError("");

    if (isAuthenticated) {
      const data = await removeCartItem(itemId);
      setItems(normalizeServerCart(data));
      return;
    }

    const next = readGuestCart().filter(
      (item) => item.id !== itemId
    );

    saveGuestCart(next);
    setItems(next);
  };

  const emptyCart = async () => {
    setError("");

    if (isAuthenticated) {
      const data = await clearCart();
      setItems(normalizeServerCart(data));
      return;
    }

    saveGuestCart([]);
    setItems([]);
  };

  const totalItems = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      isAuthenticated
        ? items.reduce(
            (total, item) => total + Number(item.line_total),
            0
          )
        : calculateGuestSubtotal(items),
    [items, isAuthenticated]
  );

  const value = {
    items,
    loading,
    error,
    totalItems,
    subtotal,
    addItem,
    changeQuantity,
    removeItem,
    emptyCart,
    refreshCart: loadCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
