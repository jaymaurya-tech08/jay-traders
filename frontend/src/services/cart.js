
import api from "./api";

export const getCart = async () => {
  const response = await api.get("cart/");
  return response.data;
};

export const addCartItem = async (productId, variantId, quantity = 1) => {
  const response = await api.post("cart/", {
    product_id: productId,
    variant_id: variantId || null,
    quantity,
  });

  return response.data;
};

export const updateCartItem = async (itemId, quantity) => {
  const response = await api.patch(`cart/items/${itemId}/`, {
    quantity,
  });

  return response.data;
};

export const removeCartItem = async (itemId) => {
  const response = await api.delete(`cart/items/${itemId}/`);
  return response.data;
};

export const clearCart = async () => {
  const response = await api.delete("cart/clear/");
  return response.data;
};
