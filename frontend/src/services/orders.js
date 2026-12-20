
import api from "./api";

export async function placeOrder(orderData) {
  const response = await api.post("orders/checkout/", orderData);
  return response.data;
}

export async function getMyOrders(params = {}) {
  const response = await api.get("orders/my-orders/", { params });
  return response.data;
}

export async function getMyOrder(orderNumber) {
  const response = await api.get(
    `orders/my-orders/${orderNumber}/`
  );
  return response.data;
}
